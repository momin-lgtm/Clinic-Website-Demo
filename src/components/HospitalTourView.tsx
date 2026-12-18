import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowDown,
  Calendar,
  ChevronDown,
  ChevronUp,
  MapPin,
  Stethoscope,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RECEPTION_HOTSPOTS } from '../three/hospitalSceneBuilder';
import type {
  Appointment,
  Department,
  Doctor,
  PublicBootstrapData,
  ReceptionHotspot,
} from '../types/hospital';
import { AppointmentBookingPanel } from './AppointmentBookingPanel';
import { DepartmentDetailModal } from './DepartmentDetailModal';
import { DoctorPortrait } from './DoctorPortrait';
import { HospitalCanvas3D, type ProjectedHotspot } from './HospitalCanvas3D';
import { PatientCareSection } from './PatientCareSection';

gsap.registerPlugin(ScrollTrigger);

interface HospitalTourViewProps {
  data: PublicBootstrapData;
  bookingModalState: {
    open: boolean;
    departmentId?: string;
    doctorId?: string;
  };
  onOpenBookingModal: (departmentId?: string, doctorId?: string) => void;
  onCloseBookingModal: () => void;
  externalJumpTarget: string | null;
  onClearJumpTarget: () => void;
}

const TOUR_CHAPTERS = [
  { id: 'exterior', label: '01. Exterior', progress: 0.0 },
  { id: 'reception', label: '02. Reception', progress: 0.24 },
  { id: 'booking', label: '03. Booking Desk', progress: 0.34 },
  { id: 'corridor', label: '04. Corridor', progress: 0.52 },
  { id: 'consultation', label: '05. Doctor Room', progress: 0.74 },
  { id: 'diagnostics', label: '06. Diagnostics', progress: 0.87 },
  { id: 'patient-care', label: '07. Patient Care', progress: 0.99 },
];

export function HospitalTourView({
  data,
  bookingModalState,
  onOpenBookingModal,
  onCloseBookingModal,
  externalJumpTarget,
  onClearJumpTarget,
}: HospitalTourViewProps) {
  const scrollWrapperRef = useRef<HTMLDivElement | null>(null);
  const scrollProgressRef = useRef(0);
  const [progress, setProgress] = useState(0);
  const [hotspots, setHotspots] = useState<ProjectedHotspot[]>([]);
  const [activeReceptionHotspot, setActiveReceptionHotspot] =
    useState<ReceptionHotspot | null>(null);
  const [activeDepartment, setActiveDepartment] = useState<Department | null>(null);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [isCompactViewport, setIsCompactViewport] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const triggerRef = useRef<ScrollTrigger | null>(null);

  // Detect mobile viewport & prefers-reduced-motion
  useEffect(() => {
    const checkViewport = () => setIsCompactViewport(window.innerWidth < 768);
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(motionQuery.matches);
    checkViewport();

    const onMotionChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    window.addEventListener('resize', checkViewport);
    motionQuery.addEventListener('change', onMotionChange);
    return () => {
      window.removeEventListener('resize', checkViewport);
      motionQuery.removeEventListener('change', onMotionChange);
    };
  }, []);

  // Single authoritative GSAP ScrollTrigger wrapped in gsap.context() for StrictMode & route safety
  useEffect(() => {
    if (isCompactViewport || reducedMotion) {
      triggerRef.current = null;
      return;
    }
    const wrapper = scrollWrapperRef.current;
    if (!wrapper) return;

    const ctx = gsap.context(() => {
      const syncFromTrigger = (self: ScrollTrigger) => {
        const clamped = Math.min(1, Math.max(0, self.progress));
        scrollProgressRef.current = clamped;
        setProgress(clamped);
      };

      const trigger = ScrollTrigger.create({
        trigger: wrapper,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: syncFromTrigger,
        onRefresh: syncFromTrigger,
      });

      triggerRef.current = trigger;
      syncFromTrigger(trigger);
    }, scrollWrapperRef);

    // Debounced ResizeObserver refreshes ScrollTrigger whenever below-canvas sections resize (FAQs, tabs)
    let resizeTimer = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        ScrollTrigger.refresh();
      }, 120);
    });
    ro.observe(document.body);

    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(resizeTimer);
      ro.disconnect();
      triggerRef.current = null;
      ctx.revert();
    };
  }, [isCompactViewport, reducedMotion]);

  const anyModalOpen =
    bookingModalState.open ||
    Boolean(activeDepartment) ||
    Boolean(activeReceptionHotspot);

  // Lock background scroll & support Escape key ONLY while a modal dialog is open;
  // cleanly restore & refresh ScrollTrigger on close without jumping camera progress.
  useEffect(() => {
    if (!anyModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveReceptionHotspot(null);
        setActiveDepartment(null);
        if (bookingModalState.open) onCloseBookingModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      window.requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    };
  }, [anyModalOpen, bookingModalState.open, onCloseBookingModal]);

  const scrollToProgress = useCallback(
    (targetProgress: number) => {
      setActiveReceptionHotspot(null);
      setActiveDepartment(null);
      if (bookingModalState.open) onCloseBookingModal();

      if (isCompactViewport || reducedMotion) {
        const el = document.getElementById('departments');
        el?.scrollIntoView({ behavior: 'smooth' });
        return;
      }
      const wrapper = scrollWrapperRef.current;
      if (!wrapper) return;
      const wrapperTop = wrapper.getBoundingClientRect().top + window.scrollY;
      const scrollable = Math.max(1, wrapper.offsetHeight - window.innerHeight);
      const targetY = wrapperTop + scrollable * Math.min(1, Math.max(0, targetProgress));
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    },
    [bookingModalState.open, isCompactViewport, onCloseBookingModal, reducedMotion],
  );

  // Handle top nav section jumps cleanly
  useEffect(() => {
    if (!externalJumpTarget) return;
    const raf = window.requestAnimationFrame(() => {
      if (externalJumpTarget === 'tour-start') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        document.getElementById(externalJumpTarget)?.scrollIntoView({ behavior: 'smooth' });
      }
      onClearJumpTarget();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [externalJumpTarget, onClearJumpTarget]);

  const handleHotspotsUpdate = useCallback((next: ProjectedHotspot[]) => {
    setHotspots(next);
  }, []);

  const handleHotspotClick = (hs: ProjectedHotspot) => {
    if (hs.kind === 'reception') {
      const found = RECEPTION_HOTSPOTS.find((r) => r.id === hs.id);
      if (found) setActiveReceptionHotspot(found);
      return;
    }
    if (hs.departmentId) {
      const dept = data.departments.find((d) => d.id === hs.departmentId);
      if (dept) setActiveDepartment(dept);
    }
  };

  // Current active scene band
  const sceneStage = useMemo(() => {
    if (progress < 0.18) return 1;
    if (progress < 0.30) return 2;
    if (progress < 0.42) return 3;
    if (progress < 0.64) return 4;
    if (progress < 0.79) return 5;
    if (progress < 0.91) return 6;
    return 7;
  }, [progress]);

  // Only pause camera while a blocking modal dialog is actually open (never trap inline Scene 3 form)
  const pause3DCamera = anyModalOpen;

  const featuredDoctors = data.doctors.slice(0, 3);

  return (
    <div>
      {/* MOBILE / REDUCED-MOTION STREAMLINED ARCHITECTURAL FALLBACK */}
      {isCompactViewport || reducedMotion ? (
        <section
          id="tour-start"
          className="relative overflow-hidden bg-white pt-20 pb-14"
        >
          <div className="mx-auto max-w-[1320px] px-6">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-6">
                <p className="text-xs font-medium text-[#1769AA]">
                  {data.hospitalInfo.name} · {data.hospitalInfo.tagline}
                </p>
                <h1 className="text-balance mt-3 font-display text-4xl font-bold tracking-tight text-[#123B60]">
                  {data.hospitalInfo.heroHeadline}
                </h1>
                <p className="mt-4 text-base leading-relaxed text-[#123B60]/80">
                  {data.hospitalInfo.heroSubheadline}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenBookingModal()}
                    className="cursor-pointer rounded-lg bg-[#1769AA] px-5 py-3 text-sm font-semibold text-white hover:bg-[#123B60]"
                  >
                    Book an Appointment
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      document.getElementById('departments')?.scrollIntoView({ behavior: 'smooth' })
                    }
                    className="cursor-pointer rounded-lg border border-[#123B60]/20 bg-white px-5 py-3 text-sm font-semibold text-[#123B60] hover:bg-[#F7FAFC]"
                  >
                    Explore Our Hospital
                  </button>
                </div>
              </div>
              <div className="overflow-hidden rounded-2xl border border-[#123B60]/10 lg:col-span-6">
                <img
                  src="/src/assets/images/hospital_architectural_hero_1797586470374.jpg"
                  alt="Medora Medical Center architectural exterior"
                  referrerPolicy="no-referrer"
                  className="h-72 w-full object-cover sm:h-96"
                />
              </div>
            </div>

            <div className="mt-10">
              <AppointmentBookingPanel
                departments={data.departments}
                doctors={data.doctors}
                source="3d-desk"
              />
            </div>
          </div>
        </section>
      ) : (
        /* DESKTOP CONTINUOUS SCROLL-CONTROLLED 3D JOURNEY */
        <div
          id="tour-start"
          ref={scrollWrapperRef}
          className="relative h-[680vh] w-full"
        >
          <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#DCEAF5]">
            {/* Full-Viewport 3D WebGL Canvas */}
            <HospitalCanvas3D
              scrollProgressRef={scrollProgressRef}
              pauseMovement={pause3DCamera}
              reducedMotion={reducedMotion}
              onHotspotsUpdate={handleHotspotsUpdate}
            />

            {/* Projected Interactive 3D Hotspots (Reception & Corridor Departments) */}
            <div className="pointer-events-none absolute inset-0 z-20">
              {hotspots.map(
                (hs) =>
                  hs.visible && (
                    <button
                      key={hs.id}
                      type="button"
                      onClick={() => handleHotspotClick(hs)}
                      style={{
                        transform: `translate(${hs.x}px, ${hs.y}px) translate(-50%, -50%)`,
                      }}
                      className="pointer-events-auto absolute top-0 left-0 flex cursor-pointer items-center gap-2 rounded-xl border border-[#123B60]/18 bg-white/95 px-3 py-1.5 text-left shadow-lg transition-transform hover:scale-105 hover:border-[#1769AA] focus-visible:outline-2 focus-visible:outline-[#1769AA]"
                    >
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#1769AA]" />
                      <div className="whitespace-nowrap">
                        <span className="block text-xs font-semibold text-[#123B60]">
                          {hs.label}
                        </span>
                        {hs.subtitle && (
                          <span className="block text-[10px] text-[#123B60]/65">
                            {hs.subtitle}
                          </span>
                        )}
                      </div>
                    </button>
                  ),
              )}
            </div>

            {/* SCENE 1 OVERLAY: HOSPITAL EXTERIOR */}
            {sceneStage === 1 && (
              <div className="pointer-events-none absolute inset-0 z-20 flex items-end pb-28">
                <div className="mx-auto w-full max-w-[1360px] px-8 lg:px-12">
                  <div className="pointer-events-auto max-w-xl rounded-2xl border border-[#123B60]/12 bg-white/94 p-7 shadow-xl">
                    <p className="text-xs font-medium text-[#1769AA]">
                      {data.hospitalInfo.name} · {data.hospitalInfo.address}
                    </p>
                    <h1 className="text-balance mt-2 font-display text-4xl font-bold tracking-tight text-[#123B60] lg:text-5xl">
                      {data.hospitalInfo.heroHeadline}
                    </h1>
                    <p className="mt-3 text-base leading-relaxed text-[#123B60]/80">
                      {data.hospitalInfo.heroSubheadline}
                    </p>
                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => scrollToProgress(0.34)}
                        className="cursor-pointer rounded-lg bg-[#1769AA] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#123B60] whitespace-nowrap"
                      >
                        Book an Appointment
                      </button>
                      <button
                        type="button"
                        onClick={() => scrollToProgress(0.24)}
                        className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#123B60]/20 bg-white px-5 py-3 text-sm font-semibold text-[#123B60] transition-colors hover:bg-[#EAF4FB] whitespace-nowrap"
                      >
                        Explore Our Hospital
                        <ArrowDown className="h-4 w-4 text-[#1769AA]" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SCENE 2 OVERLAY: WALK INTO RECEPTION */}
            {sceneStage === 2 && (
              <div className="pointer-events-none absolute top-24 left-0 right-0 z-20">
                <div className="mx-auto max-w-[1360px] px-8 lg:px-12">
                  <div className="pointer-events-auto max-w-md rounded-2xl border border-[#123B60]/12 bg-white/94 p-6 shadow-lg">
                    <p className="text-xs font-medium text-[#1769AA]">Main Reception Atrium</p>
                    <h2 className="text-balance mt-1 font-display text-2xl font-bold text-[#123B60]">
                      {data.hospitalInfo.receptionHeadline}
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-[#123B60]/75">
                      Select any interactive lobby marker to view Emergency Services, Outpatient
                      care, Diagnostics, Pharmacy, or Patient Support.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* SCENE 3 OVERLAY: INTEGRATED APPOINTMENT DESK */}
            {sceneStage === 3 && (
              <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-end pt-16 pb-20">
                <div className="mx-auto flex w-full max-w-[1360px] items-center justify-between gap-8 px-8 lg:px-12">
                  <div className="hidden max-w-sm rounded-2xl border border-[#123B60]/12 bg-white/92 p-6 shadow-lg lg:block">
                    <p className="text-xs font-medium text-[#1769AA]">Reception &amp; Scheduling Desk</p>
                    <h2 className="text-balance mt-1 font-display text-2xl font-bold text-[#123B60]">
                      Direct Specialist Booking
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#123B60]/75">
                      Select your department, preferred specialist, and live time slot right at the
                      reception desk—then keep scrolling to continue into the corridor.
                    </p>
                  </div>

                  <div className="pointer-events-auto w-full max-w-[460px]">
                    <AppointmentBookingPanel
                      departments={data.departments}
                      doctors={data.doctors}
                      source="3d-desk"
                      compact
                    />
                  </div>
                </div>
              </div>
            )}

            {/* SCENE 4 OVERLAY: HOSPITAL CORRIDOR */}
            {sceneStage === 4 && (
              <div className="pointer-events-none absolute top-24 left-0 right-0 z-20">
                <div className="mx-auto max-w-[1360px] px-8 lg:px-12">
                  <div className="pointer-events-auto max-w-lg rounded-2xl border border-[#123B60]/12 bg-white/94 p-5 shadow-lg">
                    <p className="text-xs font-medium text-[#1769AA]">Specialist Medical Corridor</p>
                    <h2 className="mt-1 font-display text-xl font-bold text-[#123B60]">
                      Ten Clinical Wings Under One Roof
                    </h2>
                    <p className="mt-1 text-xs text-[#123B60]/75">
                      Click any glass suite marker in the corridor or choose a department below:
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {data.departments.map((dept) => (
                        <button
                          key={dept.id}
                          type="button"
                          onClick={() => setActiveDepartment(dept)}
                          className="cursor-pointer rounded-md border border-[#123B60]/12 bg-[#F7FAFC] px-2.5 py-1 text-[11px] font-medium text-[#123B60] transition-colors hover:border-[#1769AA] hover:bg-[#EAF4FB]"
                        >
                          {dept.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SCENE 5 OVERLAY: DOCTOR'S CONSULTATION ROOM */}
            {sceneStage === 5 && (
              <div className="pointer-events-none absolute inset-0 z-20 flex items-end pb-24">
                <div className="mx-auto w-full max-w-[1360px] px-8 lg:px-12">
                  <div className="pointer-events-auto rounded-2xl border border-[#123B60]/12 bg-white/95 p-6 shadow-xl">
                    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#123B60]/10 pb-4">
                      <div>
                        <p className="text-xs font-medium text-[#1769AA]">
                          Doctor&apos;s Consultation Suite · Configured Sample Profiles
                        </p>
                        <h2 className="mt-1 font-display text-2xl font-bold text-[#123B60]">
                          {data.hospitalInfo.consultationHeadline}
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          document.getElementById('doctors')?.scrollIntoView({ behavior: 'smooth' })
                        }
                        className="cursor-pointer text-xs font-semibold text-[#1769AA] hover:underline"
                      >
                        View All {data.doctors.length} Specialists
                      </button>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                      {featuredDoctors.map((doc) => {
                        const deptName =
                          data.departments.find((d) => d.id === doc.departmentId)?.name ||
                          'Specialty';
                        return (
                          <div
                            key={doc.id}
                            className="flex items-center gap-3.5 rounded-xl border border-[#123B60]/10 bg-[#F7FAFC] p-3.5"
                          >
                            <DoctorPortrait
                              doctor={doc}
                              departmentName={deptName}
                              className="h-20 w-16 shrink-0 rounded-lg"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[11px] font-medium text-[#1769AA]">
                                {deptName} · {doc.consultationRoom}
                              </p>
                              <h3 className="truncate font-display text-sm font-bold text-[#123B60]">
                                {doc.name}
                              </h3>
                              <p className="truncate text-[11px] text-[#123B60]/70">
                                {doc.qualification}
                              </p>
                              <p className="mt-1 font-mono text-[11px] text-[#123B60]/80 tabular-nums">
                                Next: {doc.dailySlots[0]} · {doc.dailySlots[1]}
                              </p>
                              <button
                                type="button"
                                onClick={() => onOpenBookingModal(doc.departmentId, doc.id)}
                                className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#1769AA] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#123B60]"
                              >
                                <Calendar className="h-3 w-3" />
                                Book Consultation
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SCENE 6 OVERLAY: DIAGNOSTICS & TECHNOLOGY */}
            {sceneStage === 6 && (
              <div className="pointer-events-none absolute top-24 left-0 right-0 z-20">
                <div className="mx-auto max-w-[1360px] px-8 lg:px-12">
                  <div className="pointer-events-auto max-w-lg rounded-2xl border border-[#123B60]/12 bg-white/95 p-6 shadow-xl">
                    <p className="text-xs font-medium text-[#1769AA]">
                      Diagnostic Core &amp; Clinical Technology
                    </p>
                    <h2 className="mt-1 font-display text-2xl font-bold text-[#123B60]">
                      3T Silent MRI, Cardiac Imaging &amp; Surgical Precision
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#123B60]/75">
                      Wide-bore ambient imaging suites and integrated laboratories minimize wait
                      times and deliver rapid diagnostic clarity.
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        document.getElementById('departments')?.scrollIntoView({ behavior: 'smooth' })
                      }
                      className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#1769AA] px-4 py-2 text-xs font-semibold text-white hover:bg-[#123B60]"
                    >
                      Explore Clinical Technology
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* SCENE 7 OVERLAY: PATIENT CARE TRANSITION */}
            {sceneStage === 7 && (
              <div className="pointer-events-none absolute top-24 left-0 right-0 z-20">
                <div className="mx-auto max-w-[1360px] px-8 lg:px-12">
                  <div className="pointer-events-auto max-w-lg rounded-2xl border border-[#123B60]/12 bg-white/95 p-6 shadow-xl">
                    <p className="text-xs font-medium text-[#1769AA]">Patient Care Pavilion</p>
                    <h2 className="mt-1 font-display text-2xl font-bold text-[#123B60]">
                      {data.hospitalInfo.finalCtaHeadline}
                    </h2>
                    <p className="mt-2 text-sm text-[#123B60]/75">
                      Continue scrolling below to explore hospital facilities, insurance partners,
                      FAQs, and patient care resources.
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        document.getElementById('patient-care')?.scrollIntoView({ behavior: 'smooth' })
                      }
                      className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#123B60] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1769AA]"
                    >
                      Continue to Patient Care
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* COLLAPSIBLE BOTTOM TOUR PROGRESS DOCK */}
            <div className="pointer-events-none fixed inset-x-0 bottom-5 z-30 flex flex-col items-center">
              <button
                type="button"
                onClick={() => setDockCollapsed((prev) => !prev)}
                className="pointer-events-auto mb-1.5 flex cursor-pointer items-center gap-1.5 rounded-full border border-[#123B60]/15 bg-white/95 px-3.5 py-1 text-[11px] font-medium text-[#123B60] shadow-sm hover:bg-white"
              >
                {dockCollapsed ? (
                  <>
                    <ChevronUp className="h-3.5 w-3.5" />
                    Show Tour Chapters
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-3.5 w-3.5" />
                    Hide Controls
                  </>
                )}
              </button>

              {!dockCollapsed && (
                <nav
                  aria-label="Hospital 3D tour chapters"
                  className="pointer-events-auto mx-4 flex max-w-[94vw] items-center gap-1 overflow-x-auto rounded-2xl border border-[#123B60]/15 bg-white/95 p-1.5 shadow-xl"
                >
                  {TOUR_CHAPTERS.map((ch, idx) => {
                    const isActive = sceneStage === idx + 1;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => scrollToProgress(ch.progress)}
                        className={`cursor-pointer rounded-xl px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          isActive
                            ? 'bg-[#1769AA] text-white'
                            : 'text-[#123B60]/75 hover:bg-[#EAF4FB] hover:text-[#123B60]'
                        }`}
                      >
                        {ch.label}
                      </button>
                    );
                  })}
                </nav>
              )}
            </div>
          </div>
        </div>
      )}

      {/* RECEPTION HOTSPOT DETAIL DRAWER */}
      {activeReceptionHotspot && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#123B60]/45 p-4"
          onClick={() => setActiveReceptionHotspot(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#123B60]/12 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#1769AA]">
                  {activeReceptionHotspot.location}
                </p>
                <h3 className="mt-1 font-display text-xl font-bold text-[#123B60]">
                  {activeReceptionHotspot.title}
                </h3>
                <p className="text-xs text-[#123B60]/65">{activeReceptionHotspot.subtitle}</p>
              </div>
              <button
                type="button"
                aria-label="Close hotspot detail"
                onClick={() => setActiveReceptionHotspot(null)}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#123B60]/12 text-[#123B60]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#123B60]/80">
              {activeReceptionHotspot.details}
            </p>
            <p className="mt-3 font-mono text-xs text-[#1769AA] tabular-nums">
              Hours: {activeReceptionHotspot.hours}
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setActiveReceptionHotspot(null)}
                className="cursor-pointer rounded-lg border border-[#123B60]/15 px-4 py-2 text-xs font-medium text-[#123B60]"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const hs = activeReceptionHotspot;
                  setActiveReceptionHotspot(null);
                  if (hs.departmentId) {
                    const dept = data.departments.find((d) => d.id === hs.departmentId);
                    if (dept) setActiveDepartment(dept);
                  } else {
                    onOpenBookingModal();
                  }
                }}
                className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#1769AA] px-4 py-2 text-xs font-semibold text-white hover:bg-[#123B60]"
              >
                <Stethoscope className="h-3.5 w-3.5" />
                {activeReceptionHotspot.actionLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DEPARTMENT MODAL */}
      <DepartmentDetailModal
        department={activeDepartment}
        doctors={data.doctors}
        onClose={() => setActiveDepartment(null)}
        onBookDepartment={(deptId, docId) => {
          setActiveDepartment(null);
          onOpenBookingModal(deptId, docId);
        }}
      />

      {/* GLOBAL BOOKING MODAL */}
      {bookingModalState.open && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#123B60]/55 p-4"
          onClick={onCloseBookingModal}
        >
          <div
            className="my-8 w-full max-w-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <AppointmentBookingPanel
              departments={data.departments}
              doctors={data.doctors}
              initialDepartmentId={bookingModalState.departmentId}
              initialDoctorId={bookingModalState.doctorId}
              source="doctor-card"
              onClose={onCloseBookingModal}
              onBooked={(_appt: Appointment) => {
                // Booking persisted on backend
              }}
            />
          </div>
        </div>
      )}

      {/* SCENE 6 & 7 CONTINUATION */}
      <PatientCareSection
        hospitalInfo={data.hospitalInfo}
        departments={data.departments}
        doctors={data.doctors}
        faqs={data.faqs}
        testimonials={data.testimonials}
        gallery={data.gallery}
        onSelectDepartment={(dept) => setActiveDepartment(dept)}
        onBookDoctor={(docId, deptId) => onOpenBookingModal(deptId, docId)}
        onOpenBooking={() => onOpenBookingModal()}
      />
    </div>
  );
}
