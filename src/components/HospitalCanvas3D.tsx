import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildHospitalScene, type HospitalSceneRig } from '../three/hospitalSceneBuilder';

export interface ProjectedHotspot {
  id: string;
  kind: 'reception' | 'department';
  label: string;
  subtitle?: string;
  departmentId?: string;
  x: number;
  y: number;
  visible: boolean;
}

interface HospitalCanvas3DProps {
  scrollProgressRef: React.MutableRefObject<number>;
  pauseMovement: boolean;
  reducedMotion: boolean;
  onHotspotsUpdate: (hotspots: ProjectedHotspot[]) => void;
}

// Pre-allocated math helpers (zero GC inside animation loop)
const _camTargetPos = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _smoothLook = new THREE.Vector3(0, 5.5, 22);
const _projVec = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function hotspotsChanged(prev: ProjectedHotspot[], next: ProjectedHotspot[]): boolean {
  if (prev.length !== next.length) return true;
  for (let i = 0; i < next.length; i++) {
    const a = prev[i];
    const b = next[i];
    if (a.visible !== b.visible) return true;
    if (b.visible && (Math.abs(a.x - b.x) > 1.5 || Math.abs(a.y - b.y) > 1.5)) {
      return true;
    }
  }
  return false;
}

export function HospitalCanvas3D({
  scrollProgressRef,
  pauseMovement,
  reducedMotion,
  onHotspotsUpdate,
}: HospitalCanvas3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pauseRef = useRef(pauseMovement);
  const reducedRef = useRef(reducedMotion);
  const hotspotCbRef = useRef(onHotspotsUpdate);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  pauseRef.current = pauseMovement;
  reducedRef.current = reducedMotion;
  hotspotCbRef.current = onHotspotsUpdate;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    const isSoftwareGl = detectSoftwareGl();

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(
      container.clientWidth || window.innerWidth,
      container.clientHeight || window.innerHeight,
    );

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    const handleContextRestored = () => {
      setWebglUnavailable(false);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const rig: HospitalSceneRig = buildHospitalScene(renderer, isSoftwareGl);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    rig.scene.environment = envTex;
    pmremGenerator.dispose();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(52, width / height, 0.15, 240);

    // Initialize camera directly at current scroll progress (supports mid-page reload cleanly)
    let currentProgress = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);
    rig.cameraSpline.getPointAt(currentProgress, camera.position);
    rig.lookAtSpline.getPointAt(currentProgress, _smoothLook);
    camera.lookAt(_smoothLook);

    if (!isSoftwareGl) {
      renderer.compile(rig.scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();
    let lastHotspotPush = -1;
    let lastProjected: ProjectedHotspot[] = [];

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const updateFrame = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      const targetProgress = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);
      if (!pauseRef.current) {
        if (reducedRef.current) {
          currentProgress = targetProgress;
        } else {
          currentProgress = THREE.MathUtils.damp(currentProgress, targetProgress, 6.0, delta);
        }
      }

      // Position and orient camera along splines
      rig.cameraSpline.getPointAt(currentProgress, _camTargetPos);
      rig.lookAtSpline.getPointAt(currentProgress, _lookTarget);

      if (reducedRef.current) {
        camera.position.copy(_camTargetPos);
        _smoothLook.copy(_lookTarget);
      } else {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 8.0, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 8.0, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 8.0, delta);
        _smoothLook.x = THREE.MathUtils.damp(_smoothLook.x, _lookTarget.x, 8.0, delta);
        _smoothLook.y = THREE.MathUtils.damp(_smoothLook.y, _lookTarget.y, 8.0, delta);
        _smoothLook.z = THREE.MathUtils.damp(_smoothLook.z, _lookTarget.z, 8.0, delta);
      }
      camera.lookAt(_smoothLook);

      // Animate automatic glass entrance doors (open smoothly between progress 0.10 and 0.36)
      const entranceOpen =
        THREE.MathUtils.smoothstep(currentProgress, 0.10, 0.19) *
        (1 - THREE.MathUtils.smoothstep(currentProgress, 0.28, 0.36));
      rig.leftEntranceDoor.position.x = -1.15 - entranceOpen * 1.95;
      rig.rightEntranceDoor.position.x = 1.15 + entranceOpen * 1.95;

      // Animate Doctor Consultation Room sliding door (opens between 0.61 and 0.71)
      const consultOpen = THREE.MathUtils.smoothstep(currentProgress, 0.61, 0.71);
      rig.consultDoor.position.x = consultOpen * 2.35;

      // Realistic articulated walking gait & reflecting pool water shimmer
      if (!reducedRef.current) {
        for (const walker of rig.walkingStaff) {
          const travelPhase = elapsed * walker.speed + walker.phase;
          const offset = Math.sin(travelPhase) * walker.range;
          const velocityCos = Math.cos(travelPhase);
          const dir = velocityCos >= 0 ? 0 : Math.PI;
          const gaitSpeed = Math.abs(velocityCos);
          const stride = Math.sin(elapsed * 4.2 + walker.phase) * 0.34 * Math.min(1, gaitSpeed * 1.6);

          walker.group.position.z = walker.baseZ + offset;
          walker.group.position.y = 0.02 + Math.abs(Math.sin(elapsed * 4.2 + walker.phase)) * 0.022 * gaitSpeed;
          walker.group.rotation.y = dir;

          walker.leftLeg.rotation.x = stride;
          walker.rightLeg.rotation.x = -stride;
          walker.leftArm.rotation.x = -stride * 0.65;
          walker.rightArm.rotation.x = stride * 0.65;
        }
        rig.waterMesh.position.y = 0.16 + Math.sin(elapsed * 1.4) * 0.008;
      }

      renderer.render(rig.scene, camera);

      // Push projected DOM hotspots ONLY when visibility or positions meaningfully change
      if (elapsed - lastHotspotPush > 0.045) {
        lastHotspotPush = elapsed;
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        const projected: ProjectedHotspot[] = [];

        for (const anchor of rig.hotspotAnchors) {
          const [minP, maxP] = anchor.visibleProgressRange;
          const inRange = currentProgress >= minP && currentProgress <= maxP;
          if (!inRange) {
            projected.push({
              id: anchor.id,
              kind: anchor.kind,
              label: anchor.label,
              subtitle: anchor.subtitle,
              departmentId: anchor.departmentId,
              x: -999,
              y: -999,
              visible: false,
            });
            continue;
          }

          _projVec.copy(anchor.worldPosition).project(camera);
          const inFront = _projVec.z > -1 && _projVec.z < 1;
          const sx = ((_projVec.x + 1) / 2) * w;
          const sy = ((-_projVec.y + 1) / 2) * h;
          const onScreen = inFront && sx > 40 && sx < w - 40 && sy > 70 && sy < h - 90;

          projected.push({
            id: anchor.id,
            kind: anchor.kind,
            label: anchor.label,
            subtitle: anchor.subtitle,
            departmentId: anchor.departmentId,
            x: sx,
            y: sy,
            visible: onScreen,
          });
        }

        if (hotspotsChanged(lastProjected, projected)) {
          lastProjected = projected;
          hotspotCbRef.current(projected);
        }
      }

      if (isSoftwareGl) {
        afterDraw(updateFrame);
      } else {
        frameId = requestAnimationFrame(updateFrame);
      }
    };

    if (isSoftwareGl) {
      afterDraw(updateFrame);
    } else {
      frameId = requestAnimationFrame(updateFrame);
    }

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      envTex.dispose();
      rig.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, [scrollProgressRef]);

  if (webglUnavailable) {
    return (
      <div className="relative h-full w-full overflow-hidden bg-[#EAF4FB]">
        <img
          src="/src/assets/images/hospital_architectural_hero_1797586470374.jpg"
          alt="Medora Medical Center architectural exterior"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#123B60]/70 via-[#123B60]/20 to-transparent" />
      </div>
    );
  }

  return <div ref={mountRef} className="h-full w-full" aria-hidden="true" />;
}
