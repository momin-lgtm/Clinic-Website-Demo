import {
  Activity,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  HeartPulse,
  MapPin,
  Microscope,
  Phone,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import { useState } from 'react';
import type {
  Department,
  Doctor,
  FAQItem,
  GalleryItem,
  HospitalInfo,
  TestimonialItem,
} from '../types/hospital';
import { DoctorPortrait } from './DoctorPortrait';

interface PatientCareSectionProps {
  hospitalInfo: HospitalInfo;
  departments: Department[];
  doctors: Doctor[];
  faqs: FAQItem[];
  testimonials: TestimonialItem[];
  gallery: GalleryItem[];
  onSelectDepartment: (dept: Department) => void;
  onBookDoctor: (doctorId: string, departmentId: string) => void;
  onOpenBooking: () => void;
}

const CLINICAL_ENVIRONMENTS = [
  {
    id: 'env-imaging',
    title: 'Diagnostic Imaging',
    subtitle: '3T Wide-Bore Silent MRI & Low-Dose CT',
    description:
      'Calming indirect cove illumination paired with high-field magnetic resonance and rapid radiologist review.',
    services: ['3T Neuro & Cardiac MRI', 'Ultra-Low-Dose Thoracic CT', 'Digital Mammography'],
    imageUrl: '/src/assets/images/diagnostic_imaging_suite_1797586471063.jpg',
    departmentId: 'dept-radiology',
  },
  {
    id: 'env-cardiology',
    title: 'Cardiology Wing',
    subtitle: 'Non-Invasive Electrophysiology & Stress Care',
    description:
      'Dedicated echocardiography bays, ambulatory telemetry, and preventive cardiovascular clinics.',
    services: ['3D Echocardiography', '256-Slice Cardiac CT', 'Preventive Lipid Management'],
    imageUrl: '/src/assets/images/hospital_architectural_hero_1797586470374.jpg',
    departmentId: 'dept-cardiology',
  },
  {
    id: 'env-icu',
    title: 'Intensive Care',
    subtitle: 'Continuous Monitoring & Quiet Recovery',
    description:
      'Single-occupancy daylight acuity suites designed to reduce sensory fatigue while maintaining 1:1 nursing vigilance.',
    services: ['24/7 Intensivist Coverage', 'Continuous Hemodynamic Telemetry', 'Family Consultation Lounges'],
    imageUrl: '/src/assets/images/patient_care_pavilion_1797586471404.jpg',
    departmentId: 'dept-emergency',
  },
  {
    id: 'env-lab',
    title: 'Clinical Laboratory',
    subtitle: 'Automated Hematology & Molecular Pathology',
    description:
      'High-throughput point-of-care diagnostics delivering same-day metabolic, endocrine, and biopsy panels.',
    services: ['Same-Day Blood Chemistry', 'Molecular Genomic Profiling', 'Microbiology & Immunology'],
    imageUrl: '',
    departmentId: 'dept-general-medicine',
  },
  {
    id: 'env-surgery',
    title: 'Surgical Facilities',
    subtitle: 'Minimally Invasive & Robotic Operating Suites',
    description:
      'Positive-pressure laminar airflow suites equipped for orthopedic, gynecologic, and microsurgical procedures.',
    services: ['Minimally Invasive Laparoscopy', 'Robotic Joint Navigation', 'Dedicated Post-Anesthesia Recovery'],
    imageUrl: '',
    departmentId: 'dept-orthopedics',
  },
  {
    id: 'env-pediatric',
    title: 'Pediatric Care',
    subtitle: 'Family-Centered Youth & Newborn Suites',
    description:
      'Warm oak finishes, acoustic quiet zones, and welcoming pediatricians tailored for gentle childhood care.',
    services: ['Well-Child & Newborn Care', 'Pediatric Allergy Clinic', 'Same-Day Acute Visits'],
    imageUrl: '/src/assets/images/patient_care_pavilion_1797586471404.jpg',
    departmentId: 'dept-pediatrics',
  },
];

export function PatientCareSection({
  hospitalInfo,
  departments,
  doctors,
  faqs,
  testimonials,
  gallery,
  onSelectDepartment,
  onBookDoctor,
  onOpenBooking,
}: PatientCareSectionProps) {
  const [selectedEnv, setSelectedEnv] = useState(CLINICAL_ENVIRONMENTS[0].id);
  const [deptFilter, setDeptFilter] = useState<string>('all');
  const [openFaqId, setOpenFaqId] = useState<string>(faqs[0]?.id || '');

  // Contact / Enquiry Form State
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactDept, setContactDept] = useState('General Medicine');
  const [contactMsg, setContactMsg] = useState('');
  const [contactSending, setContactSending] = useState(false);
  const [contactSuccess, setContactSuccess] = useState('');
  const [contactError, setContactError] = useState('');

  const activeEnv =
    CLINICAL_ENVIRONMENTS.find((e) => e.id === selectedEnv) || CLINICAL_ENVIRONMENTS[0];

  const filteredDoctors =
    deptFilter === 'all' ? doctors : doctors.filter((d) => d.departmentId === deptFilter);

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactError('');
    setContactSuccess('');
    setContactSending(true);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientName: contactName,
          phone: contactPhone,
          email: contactEmail,
          departmentInterest: contactDept,
          summary: contactMsg,
          enquiryType: 'General Contact',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not send enquiry.');
      setContactSuccess('Thank you. Your enquiry has been recorded for our patient care team.');
      setContactName('');
      setContactPhone('');
      setContactEmail('');
      setContactMsg('');
    } catch (err) {
      setContactError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setContactSending(false);
    }
  };

  return (
    <div className="bg-[#F7FAFC] text-[#123B60]">
      {/* SCENE 6: MEDICAL DEPARTMENTS & TECHNOLOGY */}
      <section
        id="departments"
        className="mx-auto max-w-[1320px] px-6 py-20 lg:px-10 lg:py-24"
      >
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#1769AA]">
            Medical Environments &amp; Clinical Technology
          </p>
          <h2 className="text-balance mt-2 font-display text-3xl font-bold tracking-tight text-[#123B60] sm:text-4xl">
            Precision Medicine Across Six Specialized Clinical Wings
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#123B60]/75">
            Every diagnostic bay, operating theater, and recovery pavilion at Medora pairs
            hospital-grade technology with calming daylight architecture.
          </p>
        </div>

        {/* Interactive Environment Switcher */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          <div className="flex flex-col gap-2 lg:col-span-5">
            {CLINICAL_ENVIRONMENTS.map((env, index) => {
              const isSelected = env.id === activeEnv.id;
              return (
                <button
                  key={env.id}
                  type="button"
                  onClick={() => setSelectedEnv(env.id)}
                  className={`flex cursor-pointer items-center justify-between rounded-xl border px-5 py-4 text-left transition-colors ${
                    isSelected
                      ? 'border-[#1769AA] bg-white shadow-sm'
                      : 'border-[#123B60]/10 bg-white/60 hover:bg-white'
                  }`}
                >
                  <div>
                    <p className="text-xs font-medium text-[#1769AA]">
                      0{index + 1}. {env.subtitle}
                    </p>
                    <p className="mt-0.5 font-display text-base font-semibold text-[#123B60]">
                      {env.title}
                    </p>
                  </div>
                  <ArrowRight
                    className={`h-4 w-4 transition-transform ${
                      isSelected ? 'translate-x-0.5 text-[#1769AA]' : 'text-[#123B60]/35'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="flex flex-col overflow-hidden rounded-2xl border border-[#123B60]/12 bg-white lg:col-span-7">
            <div className="relative h-64 w-full bg-[#EAF4FB] sm:h-80">
              {activeEnv.imageUrl ? (
                <img
                  src={activeEnv.imageUrl}
                  alt={activeEnv.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#EAF4FB] via-white to-[#DCECF8] p-8 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#1769AA]/20 bg-white text-[#1769AA] shadow-sm">
                    {activeEnv.id === 'env-lab' ? (
                      <Microscope className="h-8 w-8" />
                    ) : (
                      <Activity className="h-8 w-8" />
                    )}
                  </div>
                  <p className="mt-4 font-display text-xl font-semibold text-[#123B60]">
                    {activeEnv.title}
                  </p>
                  <p className="mt-1 text-sm text-[#123B60]/70">{activeEnv.subtitle}</p>
                </div>
              )}
            </div>

            <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
              <div>
                <h3 className="font-display text-2xl font-bold text-[#123B60]">
                  {activeEnv.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#123B60]/80 sm:text-base">
                  {activeEnv.description}
                </p>
                <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {activeEnv.services.map((srv) => (
                    <div
                      key={srv}
                      className="rounded-lg border border-[#123B60]/10 bg-[#F7FAFC] px-3 py-2.5 text-xs font-medium text-[#123B60]"
                    >
                      {srv}
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#123B60]/10 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    const matched = departments.find((d) => d.id === activeEnv.departmentId);
                    if (matched) onSelectDepartment(matched);
                  }}
                  className="cursor-pointer text-sm font-semibold text-[#1769AA] hover:underline"
                >
                  Inspect Department Details
                </button>
                <button
                  type="button"
                  onClick={onOpenBooking}
                  className="cursor-pointer rounded-lg bg-[#1769AA] px-4 py-2 text-xs font-semibold text-white hover:bg-[#123B60]"
                >
                  Book Consultation
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* All 10 Departments Directory */}
        <div className="mt-14 border-t border-[#123B60]/10 pt-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h3 className="font-display text-xl font-bold text-[#123B60]">
                All Ten Hospital Departments
              </h3>
              <p className="mt-1 text-sm text-[#123B60]/70">
                Select any department to inspect clinical services, equipment, and wing extension.
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {departments.map((dept) => (
              <button
                key={dept.id}
                type="button"
                onClick={() => onSelectDepartment(dept)}
                className="flex cursor-pointer flex-col justify-between rounded-xl border border-[#123B60]/10 bg-white p-4 text-left transition-colors hover:border-[#1769AA] hover:bg-[#EAF4FB]/35"
              >
                <div>
                  <p className="text-[11px] font-medium text-[#1769AA]">{dept.floor}</p>
                  <h4 className="mt-1 font-display text-base font-semibold text-[#123B60]">
                    {dept.name}
                  </h4>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#123B60]/70">
                    {dept.shortSummary}
                  </p>
                </div>
                <p className="mt-4 font-mono text-[11px] text-[#123B60]/55">
                  {dept.corridorWing}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* SPECIALIST CONSULTATION ROSTER */}
      <section
        id="doctors"
        className="border-t border-[#123B60]/10 bg-white py-20 lg:py-24"
      >
        <div className="mx-auto max-w-[1320px] px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#1769AA]">
                Configured Sample Specialist Directory
              </p>
              <h2 className="text-balance mt-2 font-display text-3xl font-bold tracking-tight text-[#123B60] sm:text-4xl">
                {hospitalInfo.consultationHeadline}
              </h2>
              <p className="mt-2 text-sm text-[#123B60]/70">
                {hospitalInfo.demoNotice}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#F7FAFC] p-1.5 border border-[#123B60]/10">
              <button
                type="button"
                onClick={() => setDeptFilter('all')}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  deptFilter === 'all'
                    ? 'bg-[#123B60] text-white'
                    : 'text-[#123B60]/75 hover:text-[#123B60]'
                }`}
              >
                All Specialists
              </button>
              {departments.slice(0, 5).map((dept) => (
                <button
                  key={dept.id}
                  type="button"
                  onClick={() => setDeptFilter(dept.id)}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    deptFilter === dept.id
                      ? 'bg-[#123B60] text-white'
                      : 'text-[#123B60]/75 hover:text-[#123B60]'
                  }`}
                >
                  {dept.name}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredDoctors.map((doc) => {
              const deptName =
                departments.find((d) => d.id === doc.departmentId)?.name || 'Specialty Care';
              return (
                <article
                  key={doc.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-[#123B60]/12 bg-[#F7FAFC]"
                >
                  <DoctorPortrait
                    doctor={doc}
                    departmentName={deptName}
                    className="h-60 w-full"
                  />
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <p className="text-xs font-medium text-[#1769AA]">
                        {deptName} · {doc.consultationRoom}
                      </p>
                      <h3 className="mt-1 font-display text-lg font-bold text-[#123B60]">
                        {doc.name}
                      </h3>
                      <p className="text-xs font-medium text-[#123B60]/70">{doc.qualification}</p>
                      <p className="mt-2 text-xs leading-relaxed text-[#123B60]/80">
                        {doc.specialization}
                      </p>
                      <p className="mt-2 text-[11px] text-[#123B60]/60">{doc.experienceNote}</p>
                    </div>

                    <div className="mt-4 border-t border-[#123B60]/10 pt-3">
                      <p className="text-[11px] font-medium text-[#123B60]/65">
                        Sample slots ({doc.workingDays.slice(0, 3).join(', ')}):
                      </p>
                      <p className="mt-1 font-mono text-xs text-[#123B60] tabular-nums">
                        {doc.dailySlots.slice(0, 3).join(' · ')}
                      </p>
                      <button
                        type="button"
                        onClick={() => onBookDoctor(doc.id, doc.departmentId)}
                        className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#1769AA] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#123B60]"
                      >
                        <Calendar className="h-3.5 w-3.5" />
                        Book Appointment
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* SCENE 7: PATIENT CARE AND TRUST */}
      <section
        id="patient-care"
        className="mx-auto max-w-[1320px] px-6 py-20 lg:px-10 lg:py-24"
      >
        {/* Why Choose Us */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-[#1769AA]">Patient Care &amp; Trust</p>
            <h2 className="text-balance mt-2 font-display text-3xl font-bold tracking-tight text-[#123B60] sm:text-4xl">
              Designed Around Clarity, Comfort, and Clinical Rigor
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#123B60]/75 sm:text-base">
              From sunlit consultation suites to coordinated same-day diagnostics, Medora removes
              the friction and anxiety traditionally associated with hospital visits.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            {[
              {
                icon: HeartPulse,
                title: 'Coordinated Multi-Specialty Care',
                desc: 'Cardiologists, neurologists, radiologists, and primary physicians collaborate on shared clinical records.',
              },
              {
                icon: Clock,
                title: 'Same-Day Diagnostic Integration',
                desc: 'Lab work, ultrasound, and wide-bore MRI suites sit steps from your specialist consultation room.',
              },
              {
                icon: ShieldCheck,
                title: 'Transparent Insurance & Guidance',
                desc: 'Dedicated concierge support clarifies coverage and visit preparation before you arrive.',
              },
              {
                icon: Sparkles,
                title: 'Restorative Daylight Architecture',
                desc: 'Natural oak interiors, acoustic quiet zones, and courtyard gardens promote calm recovery.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-[#123B60]/10 bg-white p-6"
              >
                <item.icon className="h-5 w-5 text-[#1769AA]" />
                <h3 className="mt-3 font-display text-base font-semibold text-[#123B60]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#123B60]/75">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Facilities Gallery */}
        <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
          {gallery.map((item) => (
            <div
              key={item.id}
              className="overflow-hidden rounded-2xl border border-[#123B60]/10 bg-white"
            >
              <div className="h-52 w-full bg-[#EAF4FB]">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-5">
                <p className="text-xs font-medium text-[#1769AA]">{item.category}</p>
                <h3 className="mt-1 font-display text-base font-semibold text-[#123B60]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#123B60]/75">{item.caption}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Verified Demo-Labelled Patient Testimonials */}
        <div className="mt-16 rounded-2xl border border-[#123B60]/10 bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#123B60]/10 pb-4">
            <h3 className="font-display text-xl font-bold text-[#123B60]">
              Patient Stories
            </h3>
            <span className="text-xs text-[#123B60]/60">
              Verified Demo-Labelled Sample Content
            </span>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <blockquote
                key={t.id}
                className="flex flex-col justify-between rounded-xl border border-[#123B60]/10 bg-[#F7FAFC] p-5"
              >
                <p className="text-sm leading-relaxed text-[#123B60]/85">&ldquo;{t.quote}&rdquo;</p>
                <footer className="mt-4 border-t border-[#123B60]/10 pt-3 text-xs">
                  <p className="font-semibold text-[#123B60]">{t.patientName}</p>
                  <p className="text-[#1769AA]">
                    {t.department} · {t.sampleLabel}
                  </p>
                  <p className="mt-1 text-[#123B60]/65">{t.outcome}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>

        {/* Insurance, Visiting Info & FAQs */}
        <div className="mt-16 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-[#123B60]/10 bg-white p-6">
              <h3 className="font-display text-lg font-bold text-[#123B60]">
                Visiting &amp; Practical Information
              </h3>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between gap-4 border-b border-[#123B60]/10 pb-2.5">
                  <dt className="text-[#123B60]/65">Visiting Hours</dt>
                  <dd className="font-medium text-right text-[#123B60] tabular-nums">
                    {hospitalInfo.visitingHours}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#123B60]/10 pb-2.5">
                  <dt className="text-[#123B60]/65">Outpatient Clinics</dt>
                  <dd className="font-medium text-right text-[#123B60] tabular-nums">
                    {hospitalInfo.outpatientHours}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#123B60]/10 pb-2.5">
                  <dt className="text-[#123B60]/65">Emergency Medicine</dt>
                  <dd className="font-semibold text-right text-[#1769AA] tabular-nums">
                    {hospitalInfo.emergencyHours}
                  </dd>
                </div>
              </dl>
              <p className="mt-4 text-xs leading-relaxed text-[#123B60]/75">
                {hospitalInfo.parkingInfo}
              </p>
            </div>

            <div className="rounded-2xl border border-[#123B60]/10 bg-white p-6">
              <h3 className="font-display text-lg font-bold text-[#123B60]">
                Accepted Insurance Partners
              </h3>
              <p className="mt-1 text-xs text-[#123B60]/65">
                Sample network list — confirm specific plan coverage with our concierge desk.
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs font-medium text-[#123B60]">
                {hospitalInfo.insurancePartners.map((partner) => (
                  <div
                    key={partner}
                    className="rounded-lg border border-[#123B60]/10 bg-[#F7FAFC] px-3 py-2"
                  >
                    {partner}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#123B60]/10 bg-white p-6 sm:p-8 lg:col-span-7">
            <h3 className="font-display text-xl font-bold text-[#123B60]">
              Frequently Asked Questions
            </h3>
            <div className="mt-5 divide-y divide-[#123B60]/10">
              {faqs.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div key={faq.id} className="py-4">
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 text-left"
                    >
                      <div>
                        <span className="text-[11px] font-medium text-[#1769AA]">
                          {faq.category}
                        </span>
                        <p className="font-display text-base font-semibold text-[#123B60]">
                          {faq.question}
                        </p>
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#123B60]/60 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-3 text-sm leading-relaxed text-[#123B60]/80">
                        {faq.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Location & Contact Form */}
        <div className="mt-16 grid grid-cols-1 gap-8 rounded-2xl border border-[#123B60]/12 bg-white p-6 sm:p-10 lg:grid-cols-12">
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="text-xs font-medium text-[#1769AA]">Hospital Location &amp; Support</p>
              <h3 className="mt-2 font-display text-2xl font-bold text-[#123B60]">
                Connect With Our Patient Care Desk
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#123B60]/75">
                Have questions about specialist referrals, diagnostic preparation, or visitor
                accommodations? Send a direct enquiry to our staff.
              </p>

              <div className="mt-6 space-y-3 text-sm text-[#123B60]">
                <p className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#1769AA]" />
                  <span>
                    {hospitalInfo.address}, {hospitalInfo.cityStateZip}
                  </span>
                </p>
                <p className="flex items-center gap-3">
                  <Phone className="h-4 w-4 shrink-0 text-[#1769AA]" />
                  <span className="font-mono tabular-nums">
                    Main: {hospitalInfo.phone} · Emergency: {hospitalInfo.emergencyPhone}
                  </span>
                </p>
                <p className="flex items-center gap-3">
                  <Building2 className="h-4 w-4 shrink-0 text-[#1769AA]" />
                  <span>{hospitalInfo.email}</span>
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleEnquirySubmit} className="space-y-4 lg:col-span-7">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-[#123B60]/80">Your Name</span>
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Full name"
                  className="w-full rounded-lg border border-[#123B60]/15 bg-[#F7FAFC] px-3.5 py-2.5 text-sm text-[#123B60] focus:border-[#1769AA] focus:bg-white focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-[#123B60]/80">Phone</span>
                <input
                  type="tel"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full rounded-lg border border-[#123B60]/15 bg-[#F7FAFC] px-3.5 py-2.5 text-sm text-[#123B60] focus:border-[#1769AA] focus:bg-white focus:outline-none"
                />
              </label>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-[#123B60]/80">Email</span>
                <input
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-[#123B60]/15 bg-[#F7FAFC] px-3.5 py-2.5 text-sm text-[#123B60] focus:border-[#1769AA] focus:bg-white focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-[#123B60]/80">Department</span>
                <select
                  value={contactDept}
                  onChange={(e) => setContactDept(e.target.value)}
                  className="w-full rounded-lg border border-[#123B60]/15 bg-[#F7FAFC] px-3.5 py-2.5 text-sm text-[#123B60] focus:border-[#1769AA] focus:bg-white focus:outline-none"
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-[#123B60]/80">Enquiry</span>
              <textarea
                rows={3}
                required
                value={contactMsg}
                onChange={(e) => setContactMsg(e.target.value)}
                placeholder="How can our care coordinators assist you?"
                className="w-full resize-none rounded-lg border border-[#123B60]/15 bg-[#F7FAFC] px-3.5 py-2.5 text-sm text-[#123B60] focus:border-[#1769AA] focus:bg-white focus:outline-none"
              />
            </label>

            {contactError && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                {contactError}
              </p>
            )}
            {contactSuccess && (
              <p className="flex items-center gap-2 rounded-lg border border-[#1769AA]/20 bg-[#EAF4FB] px-3 py-2 text-xs font-medium text-[#123B60]">
                <CheckCircle2 className="h-4 w-4 text-[#1769AA]" />
                {contactSuccess}
              </p>
            )}

            <button
              type="submit"
              disabled={contactSending}
              className="cursor-pointer rounded-lg bg-[#123B60] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1769AA] disabled:opacity-50"
            >
              {contactSending ? 'Sending Enquiry...' : 'Send Enquiry to Care Team'}
            </button>
          </form>
        </div>

        {/* Final Architectural CTA */}
        <div className="mt-16 rounded-2xl bg-[#123B60] px-8 py-14 text-center text-white sm:px-12">
          <h2 className="text-balance mx-auto max-w-2xl font-display text-3xl font-bold tracking-tight sm:text-4xl">
            {hospitalInfo.finalCtaHeadline}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#EAF4FB]/85 sm:text-base">
            Book directly with a Medora specialist or contact our hospital reception desk
            for immediate scheduling guidance.
          </p>
          <div className="mt-7 flex justify-center">
            <button
              type="button"
              onClick={onOpenBooking}
              className="flex cursor-pointer items-center gap-2 rounded-lg bg-[#1769AA] px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-[#123B60]"
            >
              <Stethoscope className="h-4 w-4" />
              Book Your Appointment
            </button>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-[#123B60]/10 bg-white">
        <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-4 px-6 py-8 text-xs text-[#123B60]/65 sm:flex-row sm:items-center lg:px-10">
          <p>
            {hospitalInfo.name} · {hospitalInfo.address}, {hospitalInfo.cityStateZip}
          </p>
          <p>{hospitalInfo.demoNotice}</p>
        </div>
      </footer>
    </div>
  );
}
