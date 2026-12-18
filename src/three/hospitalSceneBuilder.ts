import * as THREE from 'three';
import type { ReceptionHotspot } from '../types/hospital';
import {
  createAsphaltTexture,
  createBarkTexture,
  createContactShadowTexture,
  createDiagnosticMonitorTexture,
  createDirectoryDisplayTexture,
  createEmrImagingTexture,
  createFoliageClusterTexture,
  createLawnTexture,
  createOakWoodMaps,
  createPlazaPaverMaps,
  createSignageTexture,
  createSkyDomeTexture,
  createTerrazzoMaps,
  createTravertineMaps,
} from './proceduralTextures';

export interface SceneHotspotAnchor {
  id: string;
  kind: 'reception' | 'department';
  label: string;
  subtitle?: string;
  departmentId?: string;
  worldPosition: THREE.Vector3;
  visibleProgressRange: [number, number];
}

export interface ArticulatedWalker {
  group: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  baseZ: number;
  range: number;
  speed: number;
  phase: number;
  x: number;
}

export interface HospitalSceneRig {
  scene: THREE.Scene;
  cameraSpline: THREE.CatmullRomCurve3;
  lookAtSpline: THREE.CatmullRomCurve3;
  leftEntranceDoor: THREE.Group;
  rightEntranceDoor: THREE.Group;
  consultDoor: THREE.Group;
  walkingStaff: ArticulatedWalker[];
  waterMesh: THREE.Mesh;
  hotspotAnchors: SceneHotspotAnchor[];
  dispose: () => void;
}

export const RECEPTION_HOTSPOTS: ReceptionHotspot[] = [
  {
    id: 'hs-emergency',
    title: 'Emergency Services',
    subtitle: '24/7 Acute Triage & Trauma Care',
    hours: 'Open 24 Hours / 7 Days',
    location: 'North Ambulance Bay · Ground Level',
    details:
      'Immediate cardiac, stroke, and trauma stabilization with direct ambulance access and on-site rapid CT.',
    actionLabel: 'View Emergency Dept',
    position: [-6.4, 2.1, 14.5],
    departmentId: 'dept-emergency',
  },
  {
    id: 'hs-outpatient',
    title: 'Outpatient Department',
    subtitle: 'Scheduled Specialist Consultations',
    hours: 'Mon – Sat · 7:30 AM – 7:00 PM',
    location: 'Main Atrium Corridor · Suites 102–401',
    details:
      'Coordinated visits across Cardiology, Neurology, Orthopedics, Pediatrics, Gynecology, Oncology, and Internal Medicine.',
    actionLabel: 'Book Consultation',
    position: [0.4, 2.2, 6.2],
  },
  {
    id: 'hs-diagnostics',
    title: 'Diagnostic Services',
    subtitle: '3T Silent MRI · Low-Dose CT · Lab',
    hours: 'Mon – Sat · 7:00 AM – 6:30 PM',
    location: 'Diagnostic Core · Garden Level',
    details:
      'Same-day imaging and clinical laboratory blood panels directly coordinated with your attending specialist.',
    actionLabel: 'Explore Radiology',
    position: [-4.6, 2.1, 9.2],
    departmentId: 'dept-radiology',
  },
  {
    id: 'hs-pharmacy',
    title: 'Outpatient Pharmacy',
    subtitle: 'Prescriptions & Clinical Guidance',
    hours: 'Daily · 8:00 AM – 9:00 PM',
    location: 'East Atrium Alcove · Level 1',
    details:
      'Direct e-prescription fulfillment right off the reception lobby with private pharmacist consultation booths.',
    actionLabel: 'Book Consultation',
    position: [6.4, 2.0, 10.5],
  },
  {
    id: 'hs-support',
    title: 'Patient Support & Insurance',
    subtitle: 'Concierge · Accessibility · Coverage',
    hours: 'Daily · 7:30 AM – 8:00 PM',
    location: 'Lobby Concierge Desk',
    details:
      'Insurance verification, mobility valet, interpreter coordination, and family care navigation.',
    actionLabel: 'Contact Concierge',
    position: [3.4, 1.9, 5.2],
  },
];

export const CORRIDOR_DEPARTMENT_ANCHORS: Array<{
  departmentId: string;
  name: string;
  wing: string;
  position: [number, number, number];
  range: [number, number];
}> = [
  {
    departmentId: 'dept-cardiology',
    name: 'Cardiology',
    wing: 'East Wing · Suite 201',
    position: [3.2, 2.0, -10.5],
    range: [0.41, 0.56],
  },
  {
    departmentId: 'dept-neurology',
    name: 'Neurology',
    wing: 'East Wing · Suite 204',
    position: [-3.2, 2.0, -14.5],
    range: [0.43, 0.58],
  },
  {
    departmentId: 'dept-orthopedics',
    name: 'Orthopedics',
    wing: 'West Wing · Suite 212',
    position: [3.2, 2.0, -18.5],
    range: [0.45, 0.60],
  },
  {
    departmentId: 'dept-pediatrics',
    name: 'Pediatrics',
    wing: 'Garden Atrium · Suite 108',
    position: [-3.2, 2.0, -22.5],
    range: [0.47, 0.62],
  },
  {
    departmentId: 'dept-gynecology',
    name: 'Gynecology',
    wing: 'South Pavilion · Suite 302',
    position: [3.2, 2.0, -26.5],
    range: [0.49, 0.64],
  },
  {
    departmentId: 'dept-dermatology',
    name: 'Dermatology',
    wing: 'North Wing · Suite 115',
    position: [-3.2, 2.0, -30.5],
    range: [0.51, 0.66],
  },
  {
    departmentId: 'dept-oncology',
    name: 'Oncology',
    wing: 'Horizon Wing · Suite 401',
    position: [3.2, 2.0, -34.5],
    range: [0.53, 0.68],
  },
  {
    departmentId: 'dept-general-medicine',
    name: 'General Medicine',
    wing: 'Main Lobby · Suite 102',
    position: [-3.2, 2.0, -38.5],
    range: [0.55, 0.69],
  },
  {
    departmentId: 'dept-radiology',
    name: 'Radiology',
    wing: 'Diagnostic Core · Suite B1',
    position: [3.2, 2.0, -42.5],
    range: [0.57, 0.71],
  },
  {
    departmentId: 'dept-emergency',
    name: 'Emergency Medicine',
    wing: 'North Ambulance Bay',
    position: [-3.2, 2.0, -46.5],
    range: [0.58, 0.72],
  },
];

interface PersonOptions {
  role: 'doctor' | 'nurse' | 'reception' | 'patient' | 'visitor';
  skinColor?: number;
  hairColor?: number;
  coatColor?: number;
  accentColor?: number;
  seated?: boolean;
  hasStethoscope?: boolean;
}

function createRealisticPerson(
  options: PersonOptions,
  shadowMat: THREE.Material,
): {
  group: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
} {
  const {
    role,
    skinColor = 0xd8ad8e,
    hairColor = 0x262220,
    coatColor,
    accentColor,
    seated = false,
    hasStethoscope = role === 'doctor',
  } = options;

  const group = new THREE.Group();

  const resolvedCoat =
    coatColor ??
    (role === 'doctor'
      ? 0xf7f9fc
      : role === 'nurse'
        ? 0x1e6aa8
        : role === 'reception'
          ? 0x123b60
          : role === 'patient'
            ? 0x5c768d
            : 0x3f4e5e);

  const resolvedTrouser =
    accentColor ??
    (role === 'doctor'
      ? 0x213245
      : role === 'nurse'
        ? 0x154b7a
        : role === 'reception'
          ? 0x182a3c
          : 0x2b3642);

  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.56, metalness: 0.02 });
  const outerMat = new THREE.MeshStandardMaterial({ color: resolvedCoat, roughness: 0.62, metalness: 0.04 });
  const innerMat = new THREE.MeshStandardMaterial({ color: resolvedTrouser, roughness: 0.68, metalness: 0.03 });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: role === 'doctor' ? 0xd9e8f5 : 0xf2f5f8,
    roughness: 0.6,
  });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.72 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x1f262e, roughness: 0.42, metalness: 0.12 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0xb9c5d1, roughness: 0.25, metalness: 0.85 });

  const hipY = seated ? 0.54 : 0.88;

  // Ground contact shadow under standing figures
  if (!seated) {
    const ao = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.85), shadowMat);
    ao.rotation.x = -Math.PI / 2;
    ao.position.y = 0.015;
    group.add(ao);
  }

  // Upper body assembly (pelvis + waist + chest + shoulders)
  const upperBody = new THREE.Group();
  upperBody.position.y = hipY;
  group.add(upperBody);

  // Pelvis / Skirt or Coat hem
  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.16, 0.18, 16), innerMat);
  pelvis.position.y = 0.06;
  pelvis.scale.set(1.12, 1, 0.76);
  pelvis.castShadow = true;
  upperBody.add(pelvis);

  // Sculpted torso jacket / coat / top
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.15, 0.44, 18), outerMat);
  torso.position.y = 0.34;
  torso.scale.set(1.15, 1, 0.74);
  torso.castShadow = true;
  upperBody.add(torso);

  // Shoulder mantle for smooth shoulder silhouette
  const shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 12), outerMat);
  shoulders.position.y = 0.52;
  shoulders.scale.set(1.18, 0.42, 0.7);
  upperBody.add(shoulders);

  // Lab coat lower tail skirt for clinicians
  if (role === 'doctor') {
    const coatTail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.165, 0.195, seated ? 0.22 : 0.36, 16, 1, true, -0.35, Math.PI * 1.78),
      outerMat,
    );
    coatTail.position.y = seated ? 0.04 : -0.04;
    coatTail.scale.set(1.14, 1, 0.78);
    coatTail.rotation.y = Math.PI * 0.6;
    upperBody.add(coatTail);

    // Shirt V-insert & collar lapel
    const shirtFront = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.34, 0.04), shirtMat);
    shirtFront.position.set(0, 0.38, 0.125);
    upperBody.add(shirtFront);
  } else {
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.1, 14), shirtMat);
    collar.position.set(0, 0.54, 0.02);
    upperBody.add(collar);
  }

  // Hospital ID badge / lanyard for staff
  if (role === 'doctor' || role === 'nurse' || role === 'reception') {
    const badge = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.075, 0.012),
      new THREE.MeshStandardMaterial({ color: 0x1769aa, roughness: 0.35 }),
    );
    badge.position.set(0.1, 0.38, 0.145);
    upperBody.add(badge);
  }

  // Sculpted Stethoscope draped around doctor's shoulders
  if (hasStethoscope) {
    const tubeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.085, 0.36, 0.145),
      new THREE.Vector3(-0.105, 0.54, 0.07),
      new THREE.Vector3(-0.06, 0.59, -0.075),
      new THREE.Vector3(0.06, 0.59, -0.075),
      new THREE.Vector3(0.105, 0.54, 0.07),
      new THREE.Vector3(0.09, 0.34, 0.145),
    ]);
    const stethTube = new THREE.Mesh(
      new THREE.TubeGeometry(tubeCurve, 22, 0.011, 8, false),
      new THREE.MeshStandardMaterial({ color: 0x1e2b38, roughness: 0.4 }),
    );
    const chestPiece = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.015, 12), metalMat);
    chestPiece.rotation.x = Math.PI / 2;
    chestPiece.position.set(0.09, 0.33, 0.15);
    upperBody.add(stethTube, chestPiece);
  }

  // Anatomical Neck & Head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.056, 0.11, 14), skinMat);
  neck.position.y = 0.61;
  upperBody.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.y = 0.74;
  upperBody.add(headGroup);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.105, 18, 16), skinMat);
  cranium.scale.set(0.88, 1.08, 0.96);
  cranium.castShadow = true;
  headGroup.add(cranium);

  // Sculpted hair cap + back hair volume
  const hairCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.111, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat,
  );
  hairCrown.scale.set(0.9, 1.06, 0.99);
  hairCrown.position.set(0, 0.012, -0.008);
  hairCrown.rotation.x = -0.22;
  headGroup.add(hairCrown);

  // Subtle facial nose bridge & brow proportion so faces never look blank or alien
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.036, 0.024), skinMat);
  nose.position.set(0, -0.005, 0.098);
  headGroup.add(nose);

  // Articulated Arms (Pivot at shoulders)
  const buildArm = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.225, 0.51, 0);

    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.04, 0.27, 12), outerMat);
    upperArm.position.y = -0.135;
    upperArm.castShadow = true;
    pivot.add(upperArm);

    const forearmGroup = new THREE.Group();
    forearmGroup.position.y = -0.27;
    if (seated) {
      forearmGroup.rotation.x = -0.78;
    } else {
      forearmGroup.rotation.x = -0.14;
    }
    pivot.add(forearmGroup);

    const forearm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.031, 0.24, 12),
      role === 'nurse' ? skinMat : outerMat,
    );
    forearm.position.y = -0.12;
    forearmGroup.add(forearm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 10), skinMat);
    hand.scale.set(0.82, 1.25, 0.6);
    hand.position.y = -0.26;
    forearmGroup.add(hand);

    if (seated) {
      pivot.rotation.x = -0.45;
      pivot.rotation.z = side * 0.08;
    } else {
      pivot.rotation.z = side * -0.05;
    }
    return pivot;
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);
  upperBody.add(leftArm, rightArm);

  // Articulated Legs (Pivot at hip)
  const buildLeg = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.095, hipY, 0);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.056, 0.43, 12), innerMat);
    thigh.position.y = -0.21;
    thigh.castShadow = true;
    pivot.add(thigh);

    const calfGroup = new THREE.Group();
    calfGroup.position.y = -0.42;
    pivot.add(calfGroup);

    const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.042, 0.4, 12), innerMat);
    calf.position.y = -0.2;
    calf.castShadow = true;
    calfGroup.add(calf);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.06, 0.21), shoeMat);
    shoe.position.set(0, -0.42, 0.045);
    calfGroup.add(shoe);

    if (seated) {
      pivot.rotation.x = -Math.PI / 2.15;
      calfGroup.rotation.x = Math.PI / 2.15;
    }
    return pivot;
  };

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);
  group.add(leftLeg, rightLeg);

  return { group, leftArm, rightArm, leftLeg, rightLeg };
}

function createRealisticTree(
  barkMat: THREE.Material,
  foliagePrimaryMat: THREE.Material,
  foliageSecondaryMat: THREE.Material,
  shadowMat: THREE.Material,
  heightScale = 1,
  variantIndex = 0,
): THREE.Group {
  const tree = new THREE.Group();

  // Soft ground contact shadow
  const aoDisc = new THREE.Mesh(new THREE.PlaneGeometry(5.8 * heightScale, 5.8 * heightScale), shadowMat);
  aoDisc.rotation.x = -Math.PI / 2;
  aoDisc.position.y = 0.02;
  tree.add(aoDisc);

  // Main tapered trunk
  const trunkH = 3.2 * heightScale;
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11 * heightScale, 0.22 * heightScale, trunkH, 10),
    barkMat,
  );
  trunk.position.y = trunkH * 0.5;
  trunk.rotation.z = (variantIndex % 2 === 0 ? 1 : -1) * 0.03;
  trunk.castShadow = true;
  tree.add(trunk);

  // Natural branching limbs extending upward into canopy
  const branchConfigs: Array<[number, number, number, number]> = [
    [0.52, 0.15, 2.2, 0.08],
    [-0.48, 1.85, 2.0, 0.075],
    [0.44, 3.6, 1.9, 0.07],
    [-0.36, 5.1, 1.75, 0.065],
    [0.14, 2.5, 1.8, 0.06],
  ];

  const cardGeo = new THREE.PlaneGeometry(1.75 * heightScale, 1.75 * heightScale);

  branchConfigs.forEach(([tilt, yaw, len, rad], bIdx) => {
    const branchPivot = new THREE.Group();
    branchPivot.position.y = trunkH * (0.68 + (bIdx % 3) * 0.1);
    branchPivot.rotation.y = yaw + variantIndex * 0.8;

    const limb = new THREE.Mesh(
      new THREE.CylinderGeometry(rad * 0.55 * heightScale, rad * heightScale, len * heightScale, 7),
      barkMat,
    );
    limb.position.y = len * 0.5 * heightScale;
    limb.rotation.z = tilt;
    limb.position.x = -Math.sin(tilt) * len * 0.48 * heightScale;
    limb.castShadow = true;
    branchPivot.add(limb);

    // Tip coordinates for botanical leaf-cluster cards (crossed planes for full 3D silhouette from all angles)
    const tipX = -Math.sin(tilt) * len * 0.92 * heightScale;
    const tipY = Math.cos(tilt) * len * 0.92 * heightScale;

    for (let c = 0; c < 4; c++) {
      const mat = (bIdx + c) % 2 === 0 ? foliagePrimaryMat : foliageSecondaryMat;
      const cluster = new THREE.Group();
      cluster.position.set(
        tipX + ((c % 2) - 0.5) * 0.55 * heightScale,
        tipY + (c - 1.5) * 0.28 * heightScale,
        ((c % 3) - 1) * 0.45 * heightScale,
      );
      const scale = (0.85 + (c % 3) * 0.18) * heightScale;
      cluster.scale.setScalar(scale);

      const p1 = new THREE.Mesh(cardGeo, mat);
      p1.rotation.set(0.25 * (c % 2), c * 0.95, 0.15);
      p1.castShadow = true;
      const p2 = new THREE.Mesh(cardGeo, mat);
      p2.rotation.set(-0.2, c * 0.95 + Math.PI / 2, -0.15);
      p2.castShadow = true;
      const p3 = new THREE.Mesh(cardGeo, mat);
      p3.rotation.set(Math.PI / 2.4, c * 0.7, 0.3);

      cluster.add(p1, p2, p3);
      branchPivot.add(cluster);
    }

    tree.add(branchPivot);
  });

  // Top crown leaf cards
  for (let t = 0; t < 4; t++) {
    const topCard = new THREE.Mesh(cardGeo, t % 2 === 0 ? foliagePrimaryMat : foliageSecondaryMat);
    topCard.position.set((t - 1.5) * 0.28 * heightScale, trunkH + 1.55 * heightScale, ((t % 2) - 0.5) * 0.35);
    topCard.rotation.set(0.35, t * 1.1, 0.2);
    topCard.scale.setScalar(1.05 * heightScale);
    topCard.castShadow = true;
    tree.add(topCard);
  }

  return tree;
}

function createOrnamentalShrub(
  foliageMat: THREE.Material,
  shadowMat: THREE.Material,
  scale = 1,
): THREE.Group {
  const shrub = new THREE.Group();
  const ao = new THREE.Mesh(new THREE.PlaneGeometry(1.7 * scale, 1.7 * scale), shadowMat);
  ao.rotation.x = -Math.PI / 2;
  ao.position.y = 0.015;
  shrub.add(ao);

  const cardGeo = new THREE.PlaneGeometry(1.15 * scale, 0.95 * scale);
  for (let i = 0; i < 6; i++) {
    const plane = new THREE.Mesh(cardGeo, foliageMat);
    const angle = (i / 6) * Math.PI;
    plane.position.set(Math.cos(angle * 2) * 0.14 * scale, 0.42 * scale, Math.sin(angle * 2) * 0.14 * scale);
    plane.rotation.set((i % 2 === 0 ? 0.22 : -0.18), angle, 0.1);
    shrub.add(plane);
  }
  return shrub;
}

function createRealisticIndoorPlanter(
  potMat: THREE.Material,
  barkMat: THREE.Material,
  indoorLeafMat: THREE.Material,
  shadowMat: THREE.Material,
  height = 1.6,
): THREE.Group {
  const g = new THREE.Group();
  const ao = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.25), shadowMat);
  ao.rotation.x = -Math.PI / 2;
  ao.position.y = 0.01;
  g.add(ao);

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.31, 0.58, 22), potMat);
  pot.position.y = 0.29;
  pot.castShadow = true;

  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.39, 0.39, 0.04, 18),
    new THREE.MeshStandardMaterial({ color: 0x3b3127, roughness: 0.95 }),
  );
  soil.position.y = 0.57;

  // Multi-stem natural indoor Ficus
  for (let s = 0; s < 3; s++) {
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.04, height * 0.65, 8),
      barkMat,
    );
    stem.position.set((s - 1) * 0.08, 0.56 + height * 0.3, (s % 2) * 0.06);
    stem.rotation.z = (s - 1) * 0.14;
    g.add(stem);
  }

  const leafPlaneGeo = new THREE.PlaneGeometry(0.95, 0.95);
  for (let l = 0; l < 8; l++) {
    const leaf = new THREE.Mesh(leafPlaneGeo, indoorLeafMat);
    const yaw = (l / 8) * Math.PI * 2;
    leaf.position.set(Math.cos(yaw) * 0.18, 0.62 + height * (0.48 + (l % 3) * 0.14), Math.sin(yaw) * 0.18);
    leaf.rotation.set(0.35 - (l % 2) * 0.45, yaw, 0.15);
    g.add(leaf);
  }

  g.add(pot, soil);
  return g;
}

function createArchitecturalLoungeChair(
  fabricMat: THREE.Material,
  frameMat: THREE.Material,
  shadowMat: THREE.Material,
): THREE.Group {
  const chair = new THREE.Group();
  const ao = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), shadowMat);
  ao.rotation.x = -Math.PI / 2;
  ao.position.y = 0.01;
  chair.add(ao);

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.08, 0.74), frameMat);
  base.position.y = 0.24;
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.15, 0.7), fabricMat);
  seat.position.y = 0.36;
  seat.castShadow = true;
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.54, 0.13), fabricMat);
  back.position.set(0, 0.64, -0.28);
  back.rotation.x = -0.12;
  back.castShadow = true;

  // Tailored oak/steel armrests
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.68), fabricMat);
  armL.position.set(-0.37, 0.46, -0.02);
  const armR = armL.clone();
  armR.position.x = 0.37;

  const legGeo = new THREE.CylinderGeometry(0.022, 0.016, 0.24, 10);
  const offsets: Array<[number, number]> = [
    [-0.33, -0.29],
    [0.33, -0.29],
    [-0.33, 0.29],
    [0.33, 0.29],
  ];
  for (const [lx, lz] of offsets) {
    const leg = new THREE.Mesh(legGeo, frameMat);
    leg.position.set(lx, 0.12, lz);
    chair.add(leg);
  }
  chair.add(base, seat, back, armL, armR);
  return chair;
}

function createOutdoorBench(oakMat: THREE.Material, darkMetalMat: THREE.Material, shadowMat: THREE.Material): THREE.Group {
  const bench = new THREE.Group();
  const ao = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.15), shadowMat);
  ao.rotation.x = -Math.PI / 2;
  ao.position.y = 0.015;
  bench.add(ao);

  for (const sx of [-0.95, 0.95]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.58), darkMetalMat);
    leg.position.set(sx, 0.22, 0);
    leg.castShadow = true;
    bench.add(leg);
  }
  for (let slat = 0; slat < 4; slat++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.055, 0.11), oakMat);
    plank.position.set(0, 0.46, -0.21 + slat * 0.14);
    plank.castShadow = true;
    bench.add(plank);
  }
  const backRest = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.24, 0.06), oakMat);
  backRest.position.set(0, 0.72, -0.27);
  backRest.rotation.x = -0.14;
  bench.add(backRest);
  return bench;
}

function createHospitalWheelchair(
  darkMetalMat: THREE.Material,
  chromeMat: THREE.Material,
  seatMat: THREE.Material,
  shadowMat: THREE.Material,
): THREE.Group {
  const wc = new THREE.Group();
  const ao = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), shadowMat);
  ao.rotation.x = -Math.PI / 2;
  ao.position.y = 0.015;
  wc.add(ao);

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.46), seatMat);
  seat.position.set(0, 0.5, 0);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.48, 0.05), seatMat);
  back.position.set(0, 0.76, -0.22);

  // Rear large wheels + push rims
  for (const side of [-0.29, 0.29]) {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.028, 10, 28), darkMetalMat);
    wheel.rotation.y = Math.PI / 2;
    wheel.position.set(side, 0.31, -0.1);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.012, 8, 24), chromeMat);
    rim.rotation.y = Math.PI / 2;
    rim.position.set(side * 1.04, 0.31, -0.1);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.42), darkMetalMat);
    arm.position.set(side * 0.9, 0.68, -0.02);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.24, 8), chromeMat);
    handle.position.set(side * 0.88, 0.95, -0.26);
    handle.rotation.x = -0.35;
    const caster = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.02, 8, 18), darkMetalMat);
    caster.rotation.y = Math.PI / 2;
    caster.position.set(side * 0.82, 0.1, 0.22);
    wc.add(wheel, rim, arm, handle, caster);
  }
  wc.add(seat, back);
  return wc;
}

function createVitalsCart(
  whiteMat: THREE.Material,
  chromeMat: THREE.Material,
  screenTex: THREE.Texture,
  shadowMat: THREE.Material,
): THREE.Group {
  const cart = new THREE.Group();
  const ao = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.85), shadowMat);
  ao.rotation.x = -Math.PI / 2;
  ao.position.y = 0.015;
  cart.add(ao);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.08, 16), whiteMat);
  base.position.y = 0.08;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 1.15, 12), chromeMat);
  pole.position.y = 0.66;
  const monitorHousing = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.3, 0.14), whiteMat);
  monitorHousing.position.set(0, 1.28, 0);
  const monitorScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.36, 0.24),
    new THREE.MeshStandardMaterial({ map: screenTex, roughness: 0.2 }),
  );
  monitorScreen.position.set(0, 1.28, 0.072);
  cart.add(base, pole, monitorHousing, monitorScreen);
  return cart;
}

export function buildHospitalScene(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean,
): HospitalSceneRig {
  const scene = new THREE.Scene();
  const skyColor = new THREE.Color('#DCEAF5');
  scene.background = skyColor;
  scene.fog = new THREE.FogExp2('#DCEAF5', 0.0055);

  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  // --- Shared PBR Material & Texture Suite ---
  const travertineMaps = createTravertineMaps(maxAniso);
  const terrazzoMaps = createTerrazzoMaps(maxAniso);
  const oakMaps = createOakWoodMaps(maxAniso);
  const plazaMaps = createPlazaPaverMaps(maxAniso);
  const asphaltTex = createAsphaltTexture(maxAniso);
  const lawnTex = createLawnTexture(maxAniso);
  const barkTex = createBarkTexture(maxAniso);
  const contactShadowTex = createContactShadowTexture();
  const skyDomeTex = createSkyDomeTexture();
  const birchFoliageTexA = createFoliageClusterTexture('birch');
  const shrubFoliageTex = createFoliageClusterTexture('shrub');
  const indoorFoliageTex = createFoliageClusterTexture('indoor');
  const diagMonitorTex = createDiagnosticMonitorTexture();
  const emrImagingTex = createEmrImagingTexture();
  const directoryTex = createDirectoryDisplayTexture();

  // Atmospheric photographic daylight sky dome
  const skyDomeMat = new THREE.MeshBasicMaterial({
    map: skyDomeTex,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(185, 32, 20), skyDomeMat);
  scene.add(skyDome);

  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: contactShadowTex,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });

  const travertineMat = new THREE.MeshStandardMaterial({
    map: travertineMaps.map,
    bumpMap: travertineMaps.bumpMap,
    bumpScale: 0.035,
    roughness: 0.74,
    metalness: 0.04,
  });

  const terrazzoMat = new THREE.MeshStandardMaterial({
    map: terrazzoMaps.map,
    roughnessMap: terrazzoMaps.roughnessMap,
    roughness: 0.28,
    metalness: 0.08,
    envMapIntensity: 0.9,
  });

  const oakMat = new THREE.MeshStandardMaterial({
    map: oakMaps.map,
    bumpMap: oakMaps.bumpMap,
    bumpScale: 0.04,
    roughness: 0.52,
    metalness: 0.04,
  });

  const plazaStoneMat = new THREE.MeshStandardMaterial({
    map: plazaMaps.map,
    bumpMap: plazaMaps.bumpMap,
    bumpScale: 0.03,
    roughness: 0.76,
    metalness: 0.03,
  });

  const asphaltMat = new THREE.MeshStandardMaterial({
    map: asphaltTex,
    roughness: 0.88,
    metalness: 0.04,
  });

  const lawnMat = new THREE.MeshStandardMaterial({
    map: lawnTex,
    roughness: 0.94,
    metalness: 0.01,
  });

  const barkMat = new THREE.MeshStandardMaterial({
    map: barkTex,
    roughness: 0.86,
  });

  const birchFoliageMat = new THREE.MeshStandardMaterial({
    map: birchFoliageTexA,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    roughness: 0.72,
  });

  const shrubFoliageMat = new THREE.MeshStandardMaterial({
    map: shrubFoliageTex,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    roughness: 0.75,
  });

  const indoorFoliageMat = new THREE.MeshStandardMaterial({
    map: indoorFoliageTex,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    roughness: 0.65,
  });

  const aluminumMat = new THREE.MeshStandardMaterial({
    color: 0xb7c4d0,
    roughness: 0.26,
    metalness: 0.85,
  });

  const darkBronzeMat = new THREE.MeshStandardMaterial({
    color: 0x2a3542,
    roughness: 0.35,
    metalness: 0.72,
  });

  const deepNavyMat = new THREE.MeshStandardMaterial({
    color: 0x123b60,
    roughness: 0.42,
    metalness: 0.14,
  });

  const clinicalBlueMat = new THREE.MeshStandardMaterial({
    color: 0x1769aa,
    roughness: 0.38,
    metalness: 0.14,
  });

  const crispWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.5,
    metalness: 0.04,
  });

  const architecturalGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdaf0fc,
    roughness: 0.05,
    metalness: 0.08,
    transmission: isSoftwareGl ? 0 : 0.78,
    transparent: true,
    opacity: isSoftwareGl ? 0.36 : 1,
    ior: 1.52,
    thickness: 0.22,
    envMapIntensity: 1.65,
    reflectivity: 0.95,
    depthWrite: false,
  });

  const exteriorLowEGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x8db8d8,
    roughness: 0.04,
    metalness: 0.28,
    transparent: true,
    opacity: 0.78,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.9,
  });

  const frostedGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xeaf4fb,
    roughness: 0.32,
    metalness: 0.04,
    transparent: true,
    opacity: 0.68,
    depthWrite: false,
  });

  const coveGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xc2e6ff,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });

  const warmCoveMat = new THREE.MeshStandardMaterial({
    color: 0xfff8ed,
    emissive: 0xffe4b8,
    emissiveIntensity: 0.95,
    roughness: 0.28,
  });

  // --- Daylight & Interior Architectural Lighting Rig ---
  const hemiLight = new THREE.HemisphereLight(0xf1f7ff, 0x7d92a4, 0.98);
  hemiLight.position.set(0, 48, 0);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff3de, 2.05);
  sunLight.position.set(32, 42, 46);
  if (!isSoftwareGl) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 6;
    sunLight.shadow.camera.far = 140;
    sunLight.shadow.camera.left = -40;
    sunLight.shadow.camera.right = 40;
    sunLight.shadow.camera.top = 40;
    sunLight.shadow.camera.bottom = -40;
    sunLight.shadow.bias = -0.0004;
    sunLight.shadow.normalBias = 0.025;
  }
  scene.add(sunLight);

  const atriumFill = new THREE.PointLight(0xf4f9ff, 26, 36, 1.5);
  atriumFill.position.set(0, 7.0, 12);
  scene.add(atriumFill);

  const deskWarmFill = new THREE.PointLight(0xfff4e2, 14, 18, 1.6);
  deskWarmFill.position.set(0.8, 3.6, 5.8);
  scene.add(deskWarmFill);

  const corridorFillA = new THREE.PointLight(0xeaf5ff, 18, 30, 1.55);
  corridorFillA.position.set(0, 3.7, -18);
  scene.add(corridorFillA);

  const corridorFillB = new THREE.PointLight(0xeaf5ff, 18, 30, 1.55);
  corridorFillB.position.set(0, 3.7, -38);
  scene.add(corridorFillB);

  const consultFill = new THREE.PointLight(0xfff5e8, 20, 24, 1.5);
  consultFill.position.set(0, 3.5, -58);
  scene.add(consultFill);

  const mriFill = new THREE.PointLight(0xbbe0ff, 22, 26, 1.5);
  mriFill.position.set(0, 3.7, -80);
  scene.add(mriFill);

  const dummy = new THREE.Object3D();

  // =========================================================================
  // SCENE 1: REALISTIC CONTEMPORARY HOSPITAL EXTERIOR & LANDSCAPING
  // =========================================================================
  const exteriorGroup = new THREE.Group();

  // Expansive campus grounds
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(280, 280), lawnMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.06;
  ground.receiveShadow = true;
  exteriorGroup.add(ground);

  // Granite paved arrival plaza + walkway extending from drop-off lane to entrance
  const plaza = new THREE.Mesh(new THREE.BoxGeometry(28, 0.1, 22), plazaStoneMat);
  plaza.position.set(0, -0.01, 31.5);
  plaza.receiveShadow = true;

  const frontApproach = new THREE.Mesh(new THREE.BoxGeometry(11, 0.1, 18), plazaStoneMat);
  frontApproach.position.set(0, -0.01, 52);
  frontApproach.receiveShadow = true;

  // Curved / straight hospital drop-off driveway lane + granite curbs + crosswalk
  const dropOffRoad = new THREE.Mesh(new THREE.BoxGeometry(96, 0.08, 7.2), asphaltMat);
  dropOffRoad.position.set(0, -0.03, 45.2);
  dropOffRoad.receiveShadow = true;

  const curbNear = new THREE.Mesh(new THREE.BoxGeometry(96, 0.14, 0.35), plazaStoneMat);
  curbNear.position.set(0, 0.01, 41.55);
  const curbFar = curbNear.clone();
  curbFar.position.z = 48.85;

  // Raised pedestrian crosswalk stripes across drop-off lane
  for (let cw = -3.6; cw <= 3.6; cw += 1.2) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.015, 5.4), crispWhiteMat);
    stripe.position.set(cw, 0.015, 45.2);
    exteriorGroup.add(stripe);
  }

  exteriorGroup.add(plaza, frontApproach, dropOffRoad, curbNear, curbFar);

  // Architectural basalt reflecting pool with crisp edge coping
  const poolBasin = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.22, 13.6), darkBronzeMat);
  poolBasin.position.set(-9.0, 0.04, 33.0);
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x2f7cb4,
    roughness: 0.06,
    metalness: 0.2,
    clearcoat: 1.0,
    envMapIntensity: 1.8,
    transparent: true,
    opacity: 0.88,
  });
  const waterMesh = new THREE.Mesh(new THREE.PlaneGeometry(9.8, 12.8, 24, 24), waterMat);
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.position.set(-9.0, 0.16, 33.0);
  exteriorGroup.add(poolBasin, waterMesh);

  // Detailed 4-Story Hospital Wings (Left & Right) with Recessed Window Bays & Slab Spandrels
  const buildArchitecturalWing = (side: -1 | 1) => {
    const wing = new THREE.Group();
    const xCenter = side * 18.2;

    // Main travertine masonry core
    const masonryCore = new THREE.Mesh(new THREE.BoxGeometry(15.2, 17.5, 19.0), travertineMat);
    masonryCore.position.set(xCenter, 8.75, 12.5);
    masonryCore.castShadow = true;
    masonryCore.receiveShadow = true;
    wing.add(masonryCore);

    // Three upper floor horizontal curtain window strips with dark bronze mullions & granite spandrels
    const floorHeights = [3.0, 7.2, 11.4, 15.2];
    for (let f = 0; f < floorHeights.length; f++) {
      const fy = floorHeights[f];
      // Horizontal architectural slab band
      const spandrel = new THREE.Mesh(new THREE.BoxGeometry(15.55, 0.65, 19.35), aluminumMat);
      spandrel.position.set(xCenter, fy + 1.85, 12.5);
      wing.add(spandrel);

      // Recessed glazed window bays on front face (z = 22.05)
      for (let b = -2; b <= 2; b++) {
        const bx = xCenter + b * 2.8;
        const recessBack = new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.5, 0.18), exteriorLowEGlassMat);
        recessBack.position.set(bx, fy, 22.05);
        const mullionFrame = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.6, 0.36), darkBronzeMat);
        mullionFrame.position.set(bx - 1.22, fy, 22.14);
        wing.add(recessBack, mullionFrame);
      }

      // Vertical architectural fins between bays
      for (let b = -2; b <= 3; b++) {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.2, 0.55), travertineMat);
        fin.position.set(xCenter - 1.4 + b * 2.8, fy, 22.24);
        fin.castShadow = true;
        wing.add(fin);
      }
    }

    // Rooftop mechanical louvered screen parapet
    const roofScreen = new THREE.Mesh(new THREE.BoxGeometry(12.8, 1.8, 13.0), darkBronzeMat);
    roofScreen.position.set(xCenter, 18.4, 11.0);
    wing.add(roofScreen);

    return wing;
  };

  exteriorGroup.add(buildArchitecturalWing(-1), buildArchitecturalWing(1));

  // Central 4-Story Atrium Curtain Wall + Visible Interior Mezzanine Slab
  const upperGlassFacade = new THREE.Mesh(new THREE.BoxGeometry(21.4, 11.8, 0.35), architecturalGlassMat);
  upperGlassFacade.position.set(0, 11.4, 22.0);
  upperGlassFacade.renderOrder = 2;

  // Interior upper floor mezzanine slab visible behind the glass atrium!
  const mezzanineSlab = new THREE.Mesh(new THREE.BoxGeometry(21.0, 0.45, 7.5), travertineMat);
  mezzanineSlab.position.set(0, 8.2, 16.5);
  const mezzGlassRail = new THREE.Mesh(new THREE.BoxGeometry(20.6, 1.1, 0.08), architecturalGlassMat);
  mezzGlassRail.position.set(0, 8.95, 20.1);
  exteriorGroup.add(mezzanineSlab, mezzGlassRail);

  const roofParapet = new THREE.Mesh(new THREE.BoxGeometry(52.0, 1.1, 20.0), aluminumMat);
  roofParapet.position.set(0, 17.85, 12.8);
  const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(52.2, 0.35, 20.2), darkBronzeMat);
  roofTrim.position.set(0, 18.5, 12.8);

  // Curtain Wall Vertical & Horizontal Dark-Bronze Mullions
  const mullionGeo = new THREE.BoxGeometry(0.14, 17.2, 0.38);
  const mullionCount = 19;
  const mullions = new THREE.InstancedMesh(mullionGeo, darkBronzeMat, mullionCount);
  for (let i = 0; i < mullionCount; i++) {
    const xPos = -10.4 + i * 1.15;
    dummy.position.set(xPos, 8.6, 22.12);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    mullions.setMatrixAt(i, dummy.matrix);
  }
  mullions.computeBoundingSphere();

  const transomGeo = new THREE.BoxGeometry(21.4, 0.16, 0.34);
  const atriumTransoms = new THREE.InstancedMesh(transomGeo, darkBronzeMat, 4);
  for (let t = 0; t < 4; t++) {
    dummy.position.set(0, 5.4 + t * 3.8, 22.12);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    atriumTransoms.setMatrixAt(t, dummy.matrix);
  }
  atriumTransoms.computeBoundingSphere();

  // Cantilevered Architectural Entrance Canopy (Travertine + Warm Oak Soffit + Recessed Downlights)
  const porticoRoof = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.72, 7.6), travertineMat);
  porticoRoof.position.set(0, 5.45, 25.4);
  porticoRoof.castShadow = true;

  const porticoOakSoffit = new THREE.Mesh(new THREE.BoxGeometry(14.6, 0.08, 7.0), oakMat);
  porticoOakSoffit.position.set(0, 5.06, 25.4);

  const porticoFasciaTrim = new THREE.Mesh(new THREE.BoxGeometry(15.35, 0.16, 7.75), darkBronzeMat);
  porticoFasciaTrim.position.set(0, 5.82, 25.4);

  for (let dl = -4.5; dl <= 4.5; dl += 3.0) {
    const downlight = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.04, 16), warmCoveMat);
    downlight.position.set(dl, 5.01, 26.2);
    exteriorGroup.add(downlight);
  }

  // Twin Clad Steel/Travertine Canopy Columns + Contact Shadows
  for (const cx of [-6.4, 6.4]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.68, 5.1, 0.68), travertineMat);
    col.position.set(cx, 2.55, 28.2);
    col.castShadow = true;
    const colBase = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.2, 0.82), darkBronzeMat);
    colBase.position.set(cx, 0.1, 28.2);
    const colAO = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8), contactShadowMat);
    colAO.rotation.x = -Math.PI / 2;
    colAO.position.set(cx, 0.05, 28.2);
    exteriorGroup.add(col, colBase, colAO);
  }

  // Architectural MEDORA Backlit Entrance Signage
  const heroSignTex = createSignageTexture('MEDORA', 'MULTI-SPECIALTY MEDICAL CENTER', '#123B60', '#BFE4FF');
  const heroSignMesh = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 1.35, 0.22),
    new THREE.MeshStandardMaterial({ map: heroSignTex, roughness: 0.28, metalness: 0.15 }),
  );
  heroSignMesh.position.set(0, 6.65, 28.75);

  // Entrance Glass Side Panels + Automatic Sliding Vestibule Doors (z = 22.0)
  const leftSideGlass = new THREE.Mesh(new THREE.BoxGeometry(4.0, 4.9, 0.12), architecturalGlassMat);
  leftSideGlass.position.set(-4.4, 2.45, 22.0);
  const rightSideGlass = new THREE.Mesh(new THREE.BoxGeometry(4.0, 4.9, 0.12), architecturalGlassMat);
  rightSideGlass.position.set(4.4, 2.45, 22.0);
  const doorHeader = new THREE.Mesh(new THREE.BoxGeometry(12.8, 0.52, 0.55), darkBronzeMat);
  doorHeader.position.set(0, 5.0, 22.0);

  const sensorBox = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.12, 0.16), darkBronzeMat);
  sensorBox.position.set(0, 4.82, 22.32);
  exteriorGroup.add(sensorBox);

  const leftEntranceDoor = new THREE.Group();
  leftEntranceDoor.position.set(-1.15, 0, 22.0);
  const leftDoorPane = new THREE.Mesh(new THREE.BoxGeometry(2.25, 4.65, 0.08), architecturalGlassMat);
  leftDoorPane.position.y = 2.32;
  const leftDoorFrameInner = new THREE.Mesh(new THREE.BoxGeometry(0.09, 4.68, 0.13), darkBronzeMat);
  leftDoorFrameInner.position.set(1.12, 2.34, 0);
  const leftDoorFrameBottom = new THREE.Mesh(new THREE.BoxGeometry(2.28, 0.14, 0.12), darkBronzeMat);
  leftDoorFrameBottom.position.set(0, 0.08, 0);
  leftEntranceDoor.add(leftDoorPane, leftDoorFrameInner, leftDoorFrameBottom);

  const rightEntranceDoor = new THREE.Group();
  rightEntranceDoor.position.set(1.15, 0, 22.0);
  const rightDoorPane = new THREE.Mesh(new THREE.BoxGeometry(2.25, 4.65, 0.08), architecturalGlassMat);
  rightDoorPane.position.y = 2.32;
  const rightDoorFrameInner = new THREE.Mesh(new THREE.BoxGeometry(0.09, 4.68, 0.13), darkBronzeMat);
  rightDoorFrameInner.position.set(-1.12, 2.34, 0);
  const rightDoorFrameBottom = new THREE.Mesh(new THREE.BoxGeometry(2.28, 0.14, 0.12), darkBronzeMat);
  rightDoorFrameBottom.position.set(0, 0.08, 0);
  rightEntranceDoor.add(rightDoorPane, rightDoorFrameInner, rightDoorFrameBottom);

  // Exterior Architectural Wayfinding Totem + Plaza Benches + Bollards
  const extWayfinding = new THREE.Group();
  extWayfinding.position.set(6.2, 0.04, 37.5);
  extWayfinding.rotation.y = -0.35;
  const extTotemBody = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.45, 0.28), deepNavyMat);
  extTotemBody.position.y = 1.22;
  extTotemBody.castShadow = true;
  const extTotemTex = createSignageTexture('MAIN ENTRANCE', 'DROP-OFF · EMERGENCY NORTH', '#123B60', '#BFE4FF');
  const extTotemFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.02, 0.36),
    new THREE.MeshStandardMaterial({ map: extTotemTex, roughness: 0.3 }),
  );
  extTotemFace.position.set(0, 1.95, 0.15);
  extWayfinding.add(extTotemBody, extTotemFace);
  exteriorGroup.add(extWayfinding);

  for (const bx of [-4.6, 4.6]) {
    const bench = createOutdoorBench(oakMat, darkBronzeMat, contactShadowMat);
    bench.position.set(bx, 0.04, 34.5);
    bench.rotation.y = bx < 0 ? Math.PI / 2 : -Math.PI / 2;
    exteriorGroup.add(bench);
  }

  for (let b = -3.8; b <= 3.8; b += 1.9) {
    if (Math.abs(b) < 1.2) continue;
    const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.92, 14), darkBronzeMat);
    bollard.position.set(b, 0.46, 40.6);
    bollard.castShadow = true;
    const bollardCap = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.06, 14), warmCoveMat);
    bollardCap.position.set(b, 0.86, 40.6);
    exteriorGroup.add(bollard, bollardCap);
  }

  // Realistic Multi-Branch Landscaped Trees & Ornamental Shrub Beds (Zero Geometric Spheres!)
  const treePositions: Array<[number, number, number, number]> = [
    [-14.5, 0, 29, 1.08],
    [-15.2, 0, 39, 0.96],
    [13.2, 0, 29, 1.04],
    [14.4, 0, 37, 1.12],
    [11.8, 0, 52, 0.98],
    [-12.6, 0, 52, 1.05],
    [18.5, 0, 49, 1.16],
    [-18.0, 0, 49, 1.12],
  ];
  treePositions.forEach(([tx, ty, tz, sc], idx) => {
    const tree = createRealisticTree(barkMat, birchFoliageMat, shrubFoliageMat, contactShadowMat, sc, idx);
    tree.position.set(tx, ty, tz);
    exteriorGroup.add(tree);
  });

  // Ornamental shrubs flanking plaza & reflecting pool
  const shrubSpots: Array<[number, number, number, number]> = [
    [-4.8, 0.04, 24.4, 0.95],
    [4.8, 0.04, 24.4, 0.95],
    [-10.2, 0.04, 25.0, 1.1],
    [10.2, 0.04, 25.0, 1.1],
    [-11.8, 0.04, 34.0, 1.0],
    [9.4, 0.04, 32.0, 1.05],
    [9.4, 0.04, 36.2, 0.9],
  ];
  for (const [sx, sy, sz, sc] of shrubSpots) {
    const shrub = createOrnamentalShrub(shrubFoliageMat, contactShadowMat, sc);
    shrub.position.set(sx, sy, sz);
    exteriorGroup.add(shrub);
  }

  // Realistic People at Exterior Plaza (Concierge + Arriving Visitor)
  const exteriorConcierge = createRealisticPerson(
    { role: 'reception', skinColor: 0xc99674, hairColor: 0x1d1a18 },
    contactShadowMat,
  );
  exteriorConcierge.group.position.set(3.2, 0.04, 25.4);
  exteriorConcierge.group.rotation.y = -0.3;
  exteriorGroup.add(exteriorConcierge.group);

  const exteriorVisitor = createRealisticPerson(
    { role: 'visitor', skinColor: 0xe3baa0, hairColor: 0x423026, coatColor: 0x3b4d5e },
    contactShadowMat,
  );
  exteriorVisitor.group.position.set(-2.4, 0.04, 34.0);
  exteriorVisitor.group.rotation.y = Math.PI * 0.92;
  exteriorGroup.add(exteriorVisitor.group);

  exteriorGroup.add(
    upperGlassFacade,
    roofParapet,
    roofTrim,
    porticoRoof,
    porticoOakSoffit,
    porticoFasciaTrim,
    heroSignMesh,
    mullions,
    atriumTransoms,
    leftSideGlass,
    rightSideGlass,
    doorHeader,
    leftEntranceDoor,
    rightEntranceDoor,
  );
  scene.add(exteriorGroup);

  // =========================================================================
  // SCENE 2 & 3: RECEPTION ATRIUM & APPOINTMENT DESK (z = +22 to -4)
  // =========================================================================
  const lobbyGroup = new THREE.Group();

  const lobbyFloor = new THREE.Mesh(new THREE.PlaneGeometry(24, 28), terrazzoMat);
  lobbyFloor.rotation.x = -Math.PI / 2;
  lobbyFloor.position.set(0, 0.02, 8.5);
  lobbyFloor.receiveShadow = true;

  const lobbyCeiling = new THREE.Mesh(new THREE.PlaneGeometry(24, 28), crispWhiteMat);
  lobbyCeiling.rotation.x = Math.PI / 2;
  lobbyCeiling.position.set(0, 7.6, 8.5);

  // Suspended Architectural Acoustic Ring Pendants in Double-Height Atrium
  for (const [rx, ry, rz, rad] of [
    [-2.8, 6.2, 13.5, 1.35],
    [2.8, 6.4, 11.2, 1.15],
    [0.5, 6.1, 6.2, 1.65],
  ] as Array<[number, number, number, number]>) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.075, 12, 40), coveGlowMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(rx, ry, rz);
    lobbyGroup.add(ring);
  }

  const lobbyWallLeft = new THREE.Mesh(new THREE.BoxGeometry(0.4, 7.6, 28), crispWhiteMat);
  lobbyWallLeft.position.set(-11.5, 3.8, 8.5);
  const lobbyWallRight = new THREE.Mesh(new THREE.BoxGeometry(0.4, 7.6, 28), crispWhiteMat);
  lobbyWallRight.position.set(11.5, 3.8, 8.5);

  // Fluted-Oak & Travertine Reception Desk (z = 5.4)
  const receptionDesk = new THREE.Group();
  receptionDesk.position.set(0.8, 0, 5.4);

  const deskShadow = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 3.1), contactShadowMat);
  deskShadow.rotation.x = -Math.PI / 2;
  deskShadow.position.set(0, 0.025, 0);
  receptionDesk.add(deskShadow);

  const deskBase = new THREE.Mesh(new THREE.BoxGeometry(7.0, 1.04, 1.35), travertineMat);
  deskBase.position.y = 0.52;
  deskBase.castShadow = true;
  deskBase.receiveShadow = true;

  const deskCounterTop = new THREE.Mesh(new THREE.BoxGeometry(7.25, 0.1, 1.56), crispWhiteMat);
  deskCounterTop.position.y = 1.08;
  deskCounterTop.castShadow = true;

  const deskCove = new THREE.Mesh(new THREE.BoxGeometry(7.04, 0.07, 1.39), coveGlowMat);
  deskCove.position.y = 0.12;

  const deskFrontAccent = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.72, 0.09), oakMat);
  deskFrontAccent.position.set(0, 0.56, 0.69);

  const checkInMonitor = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.46, 0.05),
    new THREE.MeshStandardMaterial({ map: diagMonitorTex, roughness: 0.2 }),
  );
  checkInMonitor.position.set(-1.35, 1.42, -0.1);
  checkInMonitor.rotation.y = 0.2;

  const checkInMonitor2 = checkInMonitor.clone();
  checkInMonitor2.position.set(1.35, 1.42, -0.1);
  checkInMonitor2.rotation.y = -0.2;

  const backFeatureWall = new THREE.Mesh(new THREE.BoxGeometry(7.8, 5.4, 0.35), oakMat);
  backFeatureWall.position.set(0, 2.7, -1.85);

  const recSignTex = createSignageTexture('RECEPTION & APPOINTMENTS', 'PATIENT CHECK-IN · CONCIERGE');
  const recSign = new THREE.Mesh(
    new THREE.BoxGeometry(4.9, 0.95, 0.1),
    new THREE.MeshStandardMaterial({ map: recSignTex, roughness: 0.28 }),
  );
  recSign.position.set(0, 3.65, -1.62);

  // Two Realistic Reception Coordinators Behind Desk
  const staff1 = createRealisticPerson(
    { role: 'reception', skinColor: 0xdab092, hairColor: 0x261d19 },
    contactShadowMat,
  );
  staff1.group.position.set(-1.25, 0.02, -0.92);
  const staff2 = createRealisticPerson(
    { role: 'nurse', skinColor: 0xb68160, hairColor: 0x161414, coatColor: 0xf7fafc, accentColor: 0x1769aa },
    contactShadowMat,
  );
  staff2.group.position.set(1.4, 0.02, -0.92);

  receptionDesk.add(
    deskBase,
    deskCounterTop,
    deskCove,
    deskFrontAccent,
    checkInMonitor,
    checkInMonitor2,
    backFeatureWall,
    recSign,
    staff1.group,
    staff2.group,
  );

  // Digital Directory Totem
  const totemGroup = new THREE.Group();
  totemGroup.position.set(-4.6, 0.02, 11.2);
  totemGroup.rotation.y = 0.45;
  const totemBody = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.4, 0.25), deepNavyMat);
  totemBody.position.y = 1.2;
  totemBody.castShadow = true;
  const totemScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.96, 1.56),
    new THREE.MeshStandardMaterial({ map: directoryTex, roughness: 0.18 }),
  );
  totemScreen.position.set(0, 1.34, 0.13);
  totemGroup.add(totemBody, totemScreen);

  // Modern Waiting Lounge Seating Clusters + Seated Visitor/Patient
  for (let i = 0; i < 3; i++) {
    const chairLeft = createArchitecturalLoungeChair(clinicalBlueMat, aluminumMat, contactShadowMat);
    chairLeft.position.set(-6.5, 0.02, 14.0 - i * 1.5);
    chairLeft.rotation.y = Math.PI / 2;
    lobbyGroup.add(chairLeft);

    const chairRight = createArchitecturalLoungeChair(crispWhiteMat, aluminumMat, contactShadowMat);
    chairRight.position.set(6.5, 0.02, 14.0 - i * 1.5);
    chairRight.rotation.y = -Math.PI / 2;
    lobbyGroup.add(chairRight);
  }

  // Natural seated visitors waiting calmly in lounge chairs
  const loungeVisitorA = createRealisticPerson(
    { role: 'visitor', skinColor: 0xe3b89c, hairColor: 0x4f3a2c, coatColor: 0x5d7285, seated: true },
    contactShadowMat,
  );
  loungeVisitorA.group.position.set(-6.45, 0.02, 12.5);
  loungeVisitorA.group.rotation.y = Math.PI / 2;
  lobbyGroup.add(loungeVisitorA.group);

  const loungeVisitorB = createRealisticPerson(
    { role: 'patient', skinColor: 0xc28f6e, hairColor: 0x1e1a18, coatColor: 0x355876, seated: true },
    contactShadowMat,
  );
  loungeVisitorB.group.position.set(6.45, 0.02, 14.0);
  loungeVisitorB.group.rotation.y = -Math.PI / 2;
  lobbyGroup.add(loungeVisitorB.group);

  // Architectural Oak Lounge Coffee Tables
  for (const tx of [-5.1, 5.1]) {
    const table = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.06, 20), oakMat);
    table.position.set(tx, 0.44, 12.5);
    const tableBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.25, 0.42, 14), darkBronzeMat);
    tableBase.position.set(tx, 0.21, 12.5);
    lobbyGroup.add(table, tableBase);
  }

  // Realistic Indoor Ficus Planters
  const planterA = createRealisticIndoorPlanter(travertineMat, barkMat, indoorFoliageMat, contactShadowMat, 1.85);
  planterA.position.set(-7.6, 0.02, 18.2);
  const planterB = createRealisticIndoorPlanter(travertineMat, barkMat, indoorFoliageMat, contactShadowMat, 1.85);
  planterB.position.set(7.6, 0.02, 18.2);
  const planterC = createRealisticIndoorPlanter(travertineMat, barkMat, indoorFoliageMat, contactShadowMat, 1.55);
  planterC.position.set(5.4, 0.02, 6.2);

  // Pharmacy Counter Alcove & Emergency Directional Blade
  const pharmacySignTex = createSignageTexture('OUTPATIENT PHARMACY', 'PRESCRIPTIONS · PICKUP');
  const pharmacySign = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.72, 0.1),
    new THREE.MeshStandardMaterial({ map: pharmacySignTex }),
  );
  pharmacySign.position.set(8.6, 3.3, 10.5);
  pharmacySign.rotation.y = -Math.PI / 2;

  const emergSignTex = createSignageTexture('EMERGENCY MEDICINE', '24/7 ACUTE TRIAGE · GROUND', '#8B1E24', '#FFE4E6');
  const emergSign = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 0.75, 0.1),
    new THREE.MeshStandardMaterial({ map: emergSignTex }),
  );
  emergSign.position.set(-8.6, 3.3, 14.5);
  emergSign.rotation.y = Math.PI / 2;

  lobbyGroup.add(
    lobbyFloor,
    lobbyCeiling,
    lobbyWallLeft,
    lobbyWallRight,
    receptionDesk,
    totemGroup,
    planterA,
    planterB,
    planterC,
    pharmacySign,
    emergSign,
  );
  scene.add(lobbyGroup);

  // =========================================================================
  // SCENE 4: HOSPITAL CORRIDOR (z = -4 to -51)
  // =========================================================================
  const corridorGroup = new THREE.Group();

  const corrFloor = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 50), terrazzoMat);
  corrFloor.rotation.x = -Math.PI / 2;
  corrFloor.position.set(0, 0.02, -28);
  corrFloor.receiveShadow = true;

  const corrCeiling = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 50), crispWhiteMat);
  corrCeiling.rotation.x = Math.PI / 2;
  corrCeiling.position.set(0, 4.35, -28);

  const corrWallLeft = new THREE.Mesh(new THREE.BoxGeometry(0.35, 4.35, 50), crispWhiteMat);
  corrWallLeft.position.set(-4.15, 2.18, -28);
  const corrWallRight = new THREE.Mesh(new THREE.BoxGeometry(0.35, 4.35, 50), crispWhiteMat);
  corrWallRight.position.set(4.15, 2.18, -28);

  // Protective oak wainscoting band + brushed stainless crash/handrails
  const wainscotLeft = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.98, 48), oakMat);
  wainscotLeft.position.set(-3.95, 0.5, -28);
  const wainscotRight = wainscotLeft.clone();
  wainscotRight.position.x = 3.95;

  const handrailLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 48, 12), aluminumMat);
  handrailLeft.rotation.x = Math.PI / 2;
  handrailLeft.position.set(-3.82, 0.98, -28);
  const handrailRight = handrailLeft.clone();
  handrailRight.position.x = 3.82;

  // Instanced Oak Ceiling Acoustic Baffles & Linear Lighting Strips
  const baffleCount = 24;
  const baffles = new THREE.InstancedMesh(new THREE.BoxGeometry(7.2, 0.18, 0.16), oakMat, baffleCount);
  const lightStrips = new THREE.InstancedMesh(new THREE.BoxGeometry(5.6, 0.06, 0.2), coveGlowMat, baffleCount);
  for (let i = 0; i < baffleCount; i++) {
    const zPos = -5 - i * 1.9;
    dummy.position.set(0, 4.15, zPos);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    baffles.setMatrixAt(i, dummy.matrix);

    dummy.position.set(0, 4.28, zPos - 0.9);
    dummy.updateMatrix();
    lightStrips.setMatrixAt(i, dummy.matrix);
  }
  baffles.computeBoundingSphere();
  lightStrips.computeBoundingSphere();

  // Detailed Glass & Oak Suite Doors + Stainless Handles + Kickplates + Wing Signage
  CORRIDOR_DEPARTMENT_ANCHORS.forEach((dept) => {
    const side = dept.position[0] > 0 ? 1 : -1;
    const xWall = side * 3.88;

    // Glazed partition bay
    const glassBay = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.1, 2.15), architecturalGlassMat);
    glassBay.position.set(xWall, 1.56, dept.position[2] - 0.55);

    // Framed hospital suite door with vision panel & stainless kickplate
    const suiteDoor = new THREE.Mesh(new THREE.BoxGeometry(0.09, 2.55, 1.15), oakMat);
    suiteDoor.position.set(xWall - side * 0.02, 1.28, dept.position[2] + 1.12);
    const visionGlass = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.15, 0.34), frostedGlassMat);
    visionGlass.position.set(xWall - side * 0.02, 1.65, dept.position[2] + 1.28);
    const kickplate = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.28, 1.14), aluminumMat);
    kickplate.position.set(xWall - side * 0.02, 0.15, dept.position[2] + 1.12);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.18), aluminumMat);
    handle.position.set(xWall - side * 0.05, 1.05, dept.position[2] + 0.72);

    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.18, 0.12), darkBronzeMat);
    frame.position.set(xWall, 1.59, dept.position[2] - 1.65);

    const deptTex = createSignageTexture(dept.name.toUpperCase(), dept.wing, '#123B60', '#BFE4FF');
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 0.44, 0.08),
      new THREE.MeshStandardMaterial({ map: deptTex, roughness: 0.28 }),
    );
    blade.position.set(side * 2.9, 3.35, dept.position[2]);
    corridorGroup.add(glassBay, suiteDoor, visionGlass, kickplate, handle, frame, blade);
  });

  // Realistic Parked Clinical Equipment along Corridor Wall Bays
  const wheelchair = createHospitalWheelchair(darkBronzeMat, aluminumMat, deepNavyMat, contactShadowMat);
  wheelchair.position.set(-3.25, 0.02, -20.5);
  wheelchair.rotation.y = Math.PI / 2.2;
  corridorGroup.add(wheelchair);

  const vitalsCart = createVitalsCart(crispWhiteMat, aluminumMat, diagMonitorTex, contactShadowMat);
  vitalsCart.position.set(3.25, 0.02, -32.5);
  vitalsCart.rotation.y = -Math.PI / 2.1;
  corridorGroup.add(vitalsCart);

  // Articulated Walking Clinical Staff with Realistic Proportions & Gait Animation
  const walkingStaff: ArticulatedWalker[] = [];
  const staffConfigs = [
    { x: -1.4, baseZ: -16, range: 6.5, speed: 0.65, phase: 0.2, role: 'doctor' as const, skin: 0xe0b79a, hair: 0x261f1b },
    { x: 1.35, baseZ: -29, range: 7.5, speed: 0.58, phase: 2.1, role: 'nurse' as const, skin: 0xc28f6e, hair: 0x171413 },
    { x: -1.15, baseZ: -41, range: 5.5, speed: 0.62, phase: 4.0, role: 'doctor' as const, skin: 0xd19f7d, hair: 0x3b2c22 },
  ];
  for (const cfg of staffConfigs) {
    const person = createRealisticPerson(
      { role: cfg.role, skinColor: cfg.skin, hairColor: cfg.hair },
      contactShadowMat,
    );
    person.group.position.set(cfg.x, 0.02, cfg.baseZ);
    corridorGroup.add(person.group);
    walkingStaff.push({
      group: person.group,
      leftArm: person.leftArm,
      rightArm: person.rightArm,
      leftLeg: person.leftLeg,
      rightLeg: person.rightLeg,
      baseZ: cfg.baseZ,
      range: cfg.range,
      speed: cfg.speed,
      phase: cfg.phase,
      x: cfg.x,
    });
  }

  corridorGroup.add(
    corrFloor,
    corrCeiling,
    corrWallLeft,
    corrWallRight,
    wainscotLeft,
    wainscotRight,
    handrailLeft,
    handrailRight,
    baffles,
    lightStrips,
  );
  scene.add(corridorGroup);

  // =========================================================================
  // SCENE 5: DOCTOR'S CONSULTATION ROOM (z = -51 to -66)
  // =========================================================================
  const consultGroup = new THREE.Group();

  const partitionLeft = new THREE.Mesh(new THREE.BoxGeometry(2.8, 4.35, 0.28), crispWhiteMat);
  partitionLeft.position.set(-2.7, 2.18, -51.0);
  const partitionRight = new THREE.Mesh(new THREE.BoxGeometry(2.8, 4.35, 0.28), crispWhiteMat);
  partitionRight.position.set(2.7, 2.18, -51.0);
  const transom = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.15, 0.28), crispWhiteMat);
  transom.position.set(0, 3.78, -51.0);

  const consultDoor = new THREE.Group();
  consultDoor.position.set(0, 0, -51.0);
  const consultDoorGlass = new THREE.Mesh(new THREE.BoxGeometry(2.55, 3.15, 0.08), frostedGlassMat);
  consultDoorGlass.position.y = 1.58;
  const consultDoorFrame = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.08, 0.14), darkBronzeMat);
  consultDoorFrame.position.y = 3.16;
  const consultDoorBar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.1, 0.18), aluminumMat);
  consultDoorBar.position.set(-0.95, 1.4, 0.05);
  consultDoor.add(consultDoorGlass, consultDoorFrame, consultDoorBar);

  const roomFloor = new THREE.Mesh(new THREE.PlaneGeometry(11, 16), terrazzoMat);
  roomFloor.rotation.x = -Math.PI / 2;
  roomFloor.position.set(0, 0.02, -59);
  roomFloor.receiveShadow = true;

  const roomCeiling = new THREE.Mesh(new THREE.PlaneGeometry(11, 16), crispWhiteMat);
  roomCeiling.rotation.x = Math.PI / 2;
  roomCeiling.position.set(0, 4.35, -59);

  const roomOakBack = new THREE.Mesh(new THREE.BoxGeometry(11, 4.35, 0.3), oakMat);
  roomOakBack.position.set(0, 2.18, -66.5);

  // Full-height garden window on right wall with dark bronze mullions
  const roomWindowRight = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.25, 11.2), architecturalGlassMat);
  roomWindowRight.position.set(5.2, 2.0, -59);
  for (let wz = -64; wz <= -54; wz += 2.5) {
    const wMullion = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.3, 0.12), darkBronzeMat);
    wMullion.position.set(5.2, 2.0, wz);
    consultGroup.add(wMullion);
  }
  // Courtyard foliage visible right outside the consultation window!
  const courtyardTree = createRealisticTree(barkMat, birchFoliageMat, shrubFoliageMat, contactShadowMat, 0.95, 3);
  courtyardTree.position.set(8.2, -0.05, -59.5);
  consultGroup.add(courtyardTree);

  const roomWallLeft = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.35, 16), crispWhiteMat);
  roomWallLeft.position.set(-5.2, 2.18, -59);

  // Dual-Monitor EMR Consultation Desk
  const consultDesk = new THREE.Group();
  consultDesk.position.set(0.8, 0, -61.2);
  const cDeskShadow = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.8), contactShadowMat);
  cDeskShadow.rotation.x = -Math.PI / 2;
  cDeskShadow.position.y = 0.025;
  const cDeskTop = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.08, 1.18), oakMat);
  cDeskTop.position.y = 0.76;
  cDeskTop.castShadow = true;
  const cModesty = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.48, 0.06), darkBronzeMat);
  cModesty.position.set(0, 0.48, 0.42);
  const cLegL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.74, 0.96), aluminumMat);
  cLegL.position.set(-1.22, 0.37, 0);
  const cLegR = cLegL.clone();
  cLegR.position.x = 1.22;

  const cMonitorLeft = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.44, 0.04),
    new THREE.MeshStandardMaterial({ map: emrImagingTex, roughness: 0.2 }),
  );
  cMonitorLeft.position.set(-0.52, 1.08, -0.16);
  cMonitorLeft.rotation.y = 0.24;

  const cMonitorRight = new THREE.Mesh(
    new THREE.BoxGeometry(0.66, 0.42, 0.04),
    new THREE.MeshStandardMaterial({ map: diagMonitorTex, roughness: 0.2 }),
  );
  cMonitorRight.position.set(0.28, 1.06, -0.22);
  cMonitorRight.rotation.y = -0.18;

  consultDesk.add(cDeskShadow, cDeskTop, cModesty, cLegL, cLegR, cMonitorLeft, cMonitorRight);

  // Ergonomic Physician Chair + Seated Doctor & Patient
  const docChair = createArchitecturalLoungeChair(darkBronzeMat, aluminumMat, contactShadowMat);
  docChair.position.set(0.8, 0.02, -62.2);
  consultGroup.add(docChair);

  const doctorSeated = createRealisticPerson(
    { role: 'doctor', skinColor: 0xd9ad8f, hairColor: 0x26211e, seated: true, hasStethoscope: true },
    contactShadowMat,
  );
  doctorSeated.group.position.set(0.8, 0.04, -62.15);

  const patientChairA = createArchitecturalLoungeChair(clinicalBlueMat, aluminumMat, contactShadowMat);
  patientChairA.position.set(0.1, 0.02, -59.5);
  patientChairA.rotation.y = Math.PI - 0.15;

  const patientSeated = createRealisticPerson(
    { role: 'patient', skinColor: 0xe3baa0, hairColor: 0x52392b, coatColor: 0x45637d, seated: true },
    contactShadowMat,
  );
  patientSeated.group.position.set(0.1, 0.04, -59.5);
  patientSeated.group.rotation.y = Math.PI - 0.15;

  const patientChairB = createArchitecturalLoungeChair(clinicalBlueMat, aluminumMat, contactShadowMat);
  patientChairB.position.set(1.45, 0.02, -59.5);
  patientChairB.rotation.y = Math.PI + 0.15;

  // Clinical Examination Couch + Draped Paper Sheet + Rolling Step Stool + Wall Diagnostic Panel
  const examCouch = new THREE.Group();
  examCouch.position.set(-3.2, 0.02, -60.5);
  const couchShadow = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.7), contactShadowMat);
  couchShadow.rotation.x = -Math.PI / 2;
  couchShadow.position.y = 0.015;
  const couchBase = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.44, 2.18), crispWhiteMat);
  couchBase.position.y = 0.25;
  const couchPad = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.15, 2.15), deepNavyMat);
  couchPad.position.y = 0.54;
  const couchSheet = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.015, 1.55), crispWhiteMat);
  couchSheet.position.set(0, 0.625, 0.18);
  const couchPillow = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.13, 0.4), crispWhiteMat);
  couchPillow.position.set(0, 0.66, -0.78);
  const stepStool = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.18, 0.34), aluminumMat);
  stepStool.position.set(0.78, 0.1, 0.1);
  examCouch.add(couchShadow, couchBase, couchPad, couchSheet, couchPillow, stepStool);

  const wallDiagPanel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.85, 1.15), darkBronzeMat);
  wallDiagPanel.position.set(-5.02, 1.65, -60.5);
  consultGroup.add(wallDiagPanel);

  // Glazed Medical Supply Cabinet on Left Wall
  const medCabinet = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.25, 1.6), crispWhiteMat);
  medCabinet.position.set(-4.75, 1.14, -63.4);
  const medCabGlass = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.85, 1.45), architecturalGlassMat);
  medCabGlass.position.set(-4.46, 1.18, -63.4);
  consultGroup.add(medCabinet, medCabGlass);

  const consultPlanter = createRealisticIndoorPlanter(
    travertineMat,
    barkMat,
    indoorFoliageMat,
    contactShadowMat,
    1.55,
  );
  consultPlanter.position.set(3.8, 0.02, -64.2);

  const imagingPortalGlass = new THREE.Mesh(new THREE.BoxGeometry(10.4, 4.2, 0.12), architecturalGlassMat);
  imagingPortalGlass.position.set(0, 2.1, -66.8);

  consultGroup.add(
    partitionLeft,
    partitionRight,
    transom,
    consultDoor,
    roomFloor,
    roomCeiling,
    roomOakBack,
    roomWindowRight,
    roomWallLeft,
    consultDesk,
    doctorSeated.group,
    patientChairA,
    patientSeated.group,
    patientChairB,
    examCouch,
    consultPlanter,
    imagingPortalGlass,
  );
  scene.add(consultGroup);

  // =========================================================================
  // SCENE 6 & 7: DIAGNOSTIC IMAGING SUITE & COURTYARD SANCTUARY (-68 to -110)
  // =========================================================================
  const techGroup = new THREE.Group();

  const techFloor = new THREE.Mesh(new THREE.PlaneGeometry(14, 44), terrazzoMat);
  techFloor.rotation.x = -Math.PI / 2;
  techFloor.position.set(0, 0.02, -88);
  techFloor.receiveShadow = true;

  const techCeiling = new THREE.Mesh(new THREE.PlaneGeometry(14, 44), crispWhiteMat);
  techCeiling.rotation.x = Math.PI / 2;
  techCeiling.position.set(0, 4.6, -88);

  const techWallLeft = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.6, 44), crispWhiteMat);
  techWallLeft.position.set(-7.0, 2.3, -88);
  const techWallRight = techWallLeft.clone();
  techWallRight.position.x = 7.0;

  // Sculpted 3T Wide-Bore MRI Gantry Assembly (z = -82)
  const mriGroup = new THREE.Group();
  mriGroup.position.set(0, 0.02, -82);
  const mriShadow = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 5.2), contactShadowMat);
  mriShadow.rotation.x = -Math.PI / 2;
  mriShadow.position.set(0, 0.015, 0.6);
  const mriRing = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.48, 24, 48), crispWhiteMat);
  mriRing.position.y = 1.65;
  const mriInnerGlow = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.055, 14, 42), coveGlowMat);
  mriInnerGlow.position.y = 1.65;
  const mriPedestal = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.72, 1.45), crispWhiteMat);
  mriPedestal.position.y = 0.36;
  const mriBed = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.14, 3.25), deepNavyMat);
  mriBed.position.set(0, 0.92, 1.3);
  const mriBedBase = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.78, 1.65), aluminumMat);
  mriBedBase.position.set(0, 0.42, 1.8);
  mriGroup.add(mriShadow, mriRing, mriInnerGlow, mriPedestal, mriBed, mriBedBase);

  const coveRing = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.12, 0.32), coveGlowMat);
  coveRing.position.set(0, 4.45, -78);

  const warmSanctuaryWall = new THREE.Mesh(new THREE.BoxGeometry(14, 4.6, 0.35), oakMat);
  warmSanctuaryWall.position.set(0, 2.3, -108);
  const warmStrip = new THREE.Mesh(new THREE.BoxGeometry(12, 0.1, 0.18), warmCoveMat);
  warmStrip.position.set(0, 4.1, -107.7);

  const sanctuaryPlanterA = createRealisticIndoorPlanter(
    travertineMat,
    barkMat,
    indoorFoliageMat,
    contactShadowMat,
    1.8,
  );
  sanctuaryPlanterA.position.set(-4.2, 0.02, -99);
  const sanctuaryPlanterB = createRealisticIndoorPlanter(
    travertineMat,
    barkMat,
    indoorFoliageMat,
    contactShadowMat,
    1.8,
  );
  sanctuaryPlanterB.position.set(4.2, 0.02, -99);

  techGroup.add(
    techFloor,
    techCeiling,
    techWallLeft,
    techWallRight,
    mriGroup,
    coveRing,
    warmSanctuaryWall,
    warmStrip,
    sanctuaryPlanterA,
    sanctuaryPlanterB,
  );
  scene.add(techGroup);

  // =========================================================================
  // CONTINUOUS CAMERA SPLINE & LOOKAT SPLINE
  // =========================================================================
  const cameraSpline = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(9.5, 8.2, 58), // 0.00: Aerial architectural establishing view
      new THREE.Vector3(2.2, 3.2, 38), // 0.10: Descending toward landscaped plaza
      new THREE.Vector3(0.0, 1.8, 25), // 0.18: Approaching automatic glass entrance doors
      new THREE.Vector3(0.0, 1.72, 16), // 0.25: Entering Reception Atrium Lobby
      new THREE.Vector3(0.6, 1.65, 9.2), // 0.33: Approaching Reception & Appointment Desk
      new THREE.Vector3(0.0, 1.68, -4.0), // 0.42: Entering Medical Corridor
      new THREE.Vector3(0.0, 1.68, -24.0), // 0.54: Moving down specialist corridor
      new THREE.Vector3(0.0, 1.65, -45.5), // 0.65: Approaching Consultation Suite door
      new THREE.Vector3(0.5, 1.55, -56.2), // 0.75: Inside Doctor's Consultation Room
      new THREE.Vector3(0.0, 1.8, -74.0), // 0.87: Diagnostic & Imaging Technology Bay
      new THREE.Vector3(0.0, 1.9, -95.0), // 1.00: Patient Care Sanctuary
    ],
    false,
    'catmullrom',
    0.35,
  );

  const lookAtSpline = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0.0, 5.5, 22),
      new THREE.Vector3(0.0, 3.0, 22),
      new THREE.Vector3(0.2, 1.9, 12),
      new THREE.Vector3(0.6, 1.7, 5.4),
      new THREE.Vector3(0.8, 1.5, 3.8),
      new THREE.Vector3(0.0, 1.7, -22),
      new THREE.Vector3(0.0, 1.7, -46),
      new THREE.Vector3(0.3, 1.55, -58),
      new THREE.Vector3(0.8, 1.35, -62.2),
      new THREE.Vector3(0.0, 1.55, -83),
      new THREE.Vector3(0.0, 1.8, -108),
    ],
    false,
    'catmullrom',
    0.35,
  );

  const hotspotAnchors: SceneHotspotAnchor[] = [
    ...RECEPTION_HOTSPOTS.map((hs) => ({
      id: hs.id,
      kind: 'reception' as const,
      label: hs.title,
      subtitle: hs.subtitle,
      departmentId: hs.departmentId,
      worldPosition: new THREE.Vector3(...hs.position),
      visibleProgressRange: [0.21, 0.36] as [number, number],
    })),
    ...CORRIDOR_DEPARTMENT_ANCHORS.map((dept) => ({
      id: dept.departmentId,
      kind: 'department' as const,
      label: dept.name,
      subtitle: dept.wing,
      departmentId: dept.departmentId,
      worldPosition: new THREE.Vector3(...dept.position),
      visibleProgressRange: dept.range,
    })),
  ];

  const dispose = () => {
    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });
    travertineMaps.map.dispose();
    travertineMaps.bumpMap.dispose();
    terrazzoMaps.map.dispose();
    terrazzoMaps.roughnessMap.dispose();
    oakMaps.map.dispose();
    oakMaps.bumpMap.dispose();
    plazaMaps.map.dispose();
    plazaMaps.bumpMap.dispose();
    asphaltTex.dispose();
    lawnTex.dispose();
    barkTex.dispose();
    contactShadowTex.dispose();
    skyDomeTex.dispose();
    birchFoliageTexA.dispose();
    shrubFoliageTex.dispose();
    indoorFoliageTex.dispose();
    diagMonitorTex.dispose();
    emrImagingTex.dispose();
    directoryTex.dispose();
    heroSignTex.dispose();
    recSignTex.dispose();
    pharmacySignTex.dispose();
    emergSignTex.dispose();
    extTotemTex.dispose();
  };

  return {
    scene,
    cameraSpline,
    lookAtSpline,
    leftEntranceDoor,
    rightEntranceDoor,
    consultDoor,
    walkingStaff,
    waterMesh,
    hotspotAnchors,
    dispose,
  };
}
