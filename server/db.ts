import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import type {
  Appointment,
  AppointmentStatus,
  AppointmentType,
  Department,
  Doctor,
  EnquiryFollowUpStatus,
  FAQItem,
  GalleryItem,
  HospitalInfo,
  PatientEnquiry,
  SEOSettings,
  TestimonialItem,
} from '../src/types/hospital';

export interface AdminAuthRecord {
  passwordHash: string;
  salt: string;
  claimedAt: string;
}

export interface MedoraDatabase {
  adminAuth: AdminAuthRecord | null;
  hospitalInfo: HospitalInfo;
  departments: Department[];
  doctors: Doctor[];
  appointments: Appointment[];
  enquiries: PatientEnquiry[];
  faqs: FAQItem[];
  testimonials: TestimonialItem[];
  gallery: GalleryItem[];
  seoSettings: SEOSettings;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'medora-db.json');

function createInitialData(): MedoraDatabase {
  const now = new Date().toISOString();
  const today = new Date();
  const formatDate = (offsetDays: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() + offsetDays);
    return d.toISOString().slice(0, 10);
  };

  return {
    adminAuth: null,
    hospitalInfo: {
      name: 'Medora Medical Center',
      tagline: 'Multi-Specialty Clinical Excellence',
      heroHeadline: 'Care That Moves Medicine Forward.',
      heroSubheadline:
        'Advanced medical care. Experienced specialists. A commitment to every patient\'s wellbeing.',
      receptionHeadline: 'Every Journey to Better Health Starts Here.',
      consultationHeadline: 'Expertise You Can Trust. Care You Can Feel.',
      finalCtaHeadline: 'Your Health Deserves Exceptional Care.',
      address: '450 Meridian Health Boulevard',
      cityStateZip: 'Boston, MA 02115',
      phone: '+1 (555) 234-8900',
      emergencyPhone: '+1 (555) 234-8911',
      email: 'care@medoramedical.example',
      visitingHours: 'Daily, 8:00 AM – 8:00 PM',
      emergencyHours: '24 Hours / 7 Days a Week',
      outpatientHours: 'Mon – Sat, 7:30 AM – 7:00 PM',
      insurancePartners: [
        'BlueCross BlueShield',
        'Aetna Clinical Network',
        'UnitedHealthcare',
        'Cigna HealthPlus',
        'Medicare & Medicaid',
        'Harvard Pilgrim Health',
      ],
      parkingInfo:
        'Dedicated underground patient garage on West Meridian Entrance with complimentary valet for mobility-assisted visitors.',
      demoNotice:
        'Illustrative sample hospital directory and clinician profiles configured for demonstration until clinic data is connected.',
    },
    departments: [
      {
        id: 'dept-cardiology',
        name: 'Cardiology',
        slug: 'cardiology',
        corridorWing: 'East Wing · Suite 201',
        floor: 'Level 2',
        shortSummary: 'Non-invasive cardiac diagnostics, electrophysiology, and preventive heart care.',
        description:
          'Our Cardiology Center brings together echocardiography, cardiac CT, interventional planning, and long-term preventive heart management in a calm, daylight-oriented clinical wing.',
        services: [
          '3D Echocardiography & Stress Testing',
          'Preventive Lipid & Hypertension Clinic',
          'Arrhythmia & Holter Monitoring',
          'Heart Failure Rehabilitation',
        ],
        equipmentHighlights: [
          '256-Slice Dual-Source Cardiac CT',
          'Digital 12-Lead Telemetry Suite',
        ],
        contactExtension: 'Ext. 2100',
        imageUrl: '/src/assets/images/diagnostic_imaging_suite_1797586471063.jpg',
        featured: true,
      },
      {
        id: 'dept-neurology',
        name: 'Neurology',
        slug: 'neurology',
        corridorWing: 'East Wing · Suite 204',
        floor: 'Level 2',
        shortSummary: 'Comprehensive brain, spine, stroke recovery, and peripheral nerve consultations.',
        description:
          'Medora Neurology pairs high-resolution neuroimaging with individualized care plans for migraine, movement disorders, epilepsy, and neuro-rehabilitation.',
        services: [
          '3T Neuro-MRI & Functional Mapping',
          'Headache & Migraine Specialty Clinic',
          'Memory & Cognitive Health Assessment',
          'Electromyography & Nerve Conduction',
        ],
        equipmentHighlights: [
          '3-Tesla Wide-Bore Neuro MRI',
          'Continuous Video-EEG Monitoring',
        ],
        contactExtension: 'Ext. 2200',
        imageUrl: '/src/assets/images/diagnostic_imaging_suite_1797586471063.jpg',
        featured: true,
      },
      {
        id: 'dept-orthopedics',
        name: 'Orthopedics',
        slug: 'orthopedics',
        corridorWing: 'West Wing · Suite 212',
        floor: 'Level 2',
        shortSummary: 'Joint preservation, sports injury recovery, and minimally invasive orthopedic care.',
        description:
          'From ligament reconstruction to arthritis mobility programs, our orthopedic team coordinates imaging, targeted physical therapy, and surgical precision.',
        services: [
          'Sports Injury & Arthroscopic Consultation',
          'Joint Replacement Planning & Recovery',
          'Spine & Posture Rehabilitation',
          'Digital Gait & Musculoskeletal Ultrasound',
        ],
        equipmentHighlights: [
          'Robotic-Assisted Joint Navigation',
          'Low-Dose EOS Full-Body Imaging',
        ],
        contactExtension: 'Ext. 2300',
        imageUrl: '/src/assets/images/patient_care_pavilion_1797586471404.jpg',
        featured: true,
      },
      {
        id: 'dept-pediatrics',
        name: 'Pediatrics',
        slug: 'pediatrics',
        corridorWing: 'Garden Atrium · Suite 108',
        floor: 'Level 1',
        shortSummary: 'Family-centered preventive medicine, childhood wellness, and acute pediatric care.',
        description:
          'Designed with warm natural oak tones and quiet waiting alcoves, Pediatrics supports newborns, children, and adolescents with gentle, attentive clinicians.',
        services: [
          'Well-Child Visits & Immunizations',
          'Adolescent Preventive Health',
          'Pediatric Allergy & Asthma Care',
          'Same-Day Acute Illness Consultations',
        ],
        equipmentHighlights: [
          'Child-Friendly Point-of-Care Diagnostics',
          'Quiet Sensory-Aware Waiting Suites',
        ],
        contactExtension: 'Ext. 2400',
        imageUrl: '/src/assets/images/patient_care_pavilion_1797586471404.jpg',
        featured: true,
      },
      {
        id: 'dept-gynecology',
        name: 'Gynecology',
        slug: 'gynecology',
        corridorWing: 'South Pavilion · Suite 302',
        floor: 'Level 3',
        shortSummary: 'Preventive women\'s health, maternity coordination, and minimally invasive care.',
        description:
          'Our Gynecology & Women\'s Health team offers compassionate screenings, hormonal wellness guidance, and dedicated prenatal planning in private sunlit suites.',
        services: [
          'Annual Preventive Screenings',
          'Prenatal & Postpartum Coordination',
          'Endocrine & Menopause Support',
          'Minimally Invasive Pelvic Care',
        ],
        equipmentHighlights: [
          '4D High-Resolution Ultrasound',
          'Private Recovery & Consultation Lounges',
        ],
        contactExtension: 'Ext. 2500',
        imageUrl: '/src/assets/images/patient_care_pavilion_1797586471404.jpg',
        featured: false,
      },
      {
        id: 'dept-dermatology',
        name: 'Dermatology',
        slug: 'dermatology',
        corridorWing: 'North Wing · Suite 115',
        floor: 'Level 1',
        shortSummary: 'Medical dermatology, digital skin mapping, and evidence-based skin health.',
        description:
          'Our dermatologists perform thorough full-body skin exams, eczema and psoriasis management, and high-magnification dermoscopy in bright clinical rooms.',
        services: [
          'Digital Mole & Lesion Mapping',
          'Chronic Skin Condition Management',
          'Pediatric & Adult Allergen Patch Testing',
          'Phototherapy & Targeted Biologics',
        ],
        equipmentHighlights: [
          'Polarized Digital Dermoscopy',
          'Narrowband UVB Light Therapy',
        ],
        contactExtension: 'Ext. 2600',
        imageUrl: '/src/assets/images/hospital_architectural_hero_1797586470374.jpg',
        featured: false,
      },
      {
        id: 'dept-oncology',
        name: 'Oncology',
        slug: 'oncology',
        corridorWing: 'Horizon Wing · Suite 401',
        floor: 'Level 4',
        shortSummary: 'Multidisciplinary tumor boards, precision therapeutics, and supportive care.',
        description:
          'Medora Oncology coordinates medical oncologists, radiologists, genetic counselors, and nutritionists around every patient in restorative daylight infusion suites.',
        services: [
          'Multidisciplinary Tumor Board Review',
          'Precision Genomic Screening',
          'Private Daylight Infusion Suites',
          'Survivorship & Integrative Support',
        ],
        equipmentHighlights: [
          'Molecular Profiling Laboratory',
          'Image-Guided Precision Radiotherapy Planning',
        ],
        contactExtension: 'Ext. 2700',
        imageUrl: '/src/assets/images/patient_care_pavilion_1797586471404.jpg',
        featured: true,
      },
      {
        id: 'dept-general-medicine',
        name: 'General Medicine',
        slug: 'general-medicine',
        corridorWing: 'Main Lobby · Suite 102',
        floor: 'Level 1',
        shortSummary: 'Primary internal medicine, executive health physicals, and chronic care.',
        description:
          'Your first point of coordinated healthcare: comprehensive physicals, metabolic health monitoring, and seamless referrals across Medora specialties.',
        services: [
          'Comprehensive Annual Health Checks',
          'Diabetes & Metabolic Management',
          'Preventive Travel & Vaccination Clinic',
          'Coordinated Multi-Specialty Referrals',
        ],
        equipmentHighlights: [
          'Same-Day Point-of-Care Blood Panels',
          'Integrated Digital Health Records',
        ],
        contactExtension: 'Ext. 2800',
        imageUrl: '/src/assets/images/hospital_architectural_hero_1797586470374.jpg',
        featured: false,
      },
      {
        id: 'dept-radiology',
        name: 'Radiology',
        slug: 'radiology',
        corridorWing: 'Diagnostic Core · Suite B1',
        floor: 'Garden Level',
        shortSummary: 'Quiet wide-bore MRI, low-dose CT, ultrasound, and digital radiography.',
        description:
          'Engineered to reduce anxiety with ambient indirect lighting and acoustic dampening, Medora Radiology delivers rapid board-certified interpretations.',
        services: [
          '3T Wide-Bore Silent MRI',
          'Ultra-Low-Dose Thoracic & Cardiac CT',
          'High-Frequency Diagnostic Ultrasound',
          '3D Digital Mammography & Bone Densitometry',
        ],
        equipmentHighlights: [
          '3T Ambient-Lit Wide-Bore MRI',
          'Zero-Wait PACS Clinical Reporting',
        ],
        contactExtension: 'Ext. 2900',
        imageUrl: '/src/assets/images/diagnostic_imaging_suite_1797586471063.jpg',
        featured: true,
      },
      {
        id: 'dept-emergency',
        name: 'Emergency Medicine',
        slug: 'emergency-medicine',
        corridorWing: 'North Ambulance Bay · Ground',
        floor: 'Ground Level',
        shortSummary: '24/7 acute trauma, cardiac triage, stroke readiness, and rapid stabilization.',
        description:
          'Open around the clock with direct ambulance access, dedicated triage bays, rapid diagnostic imaging, and immediate specialist escalation.',
        services: [
          '24/7 Acute Trauma & Cardiac Triage',
          'Rapid Stroke Activation Pathway',
          'Pediatric & Adult Urgent Stabilization',
          'On-Site Stat Laboratory & CT',
        ],
        equipmentHighlights: [
          'Dedicated Resuscitation & Telemetry Bays',
          'Direct Helipad & Ambulance Airlock',
        ],
        contactExtension: 'Ext. 9110',
        imageUrl: '/src/assets/images/hospital_architectural_hero_1797586470374.jpg',
        featured: true,
      },
    ],
    doctors: [
      {
        id: 'doc-elena-vance',
        name: 'Dr. Elena Vance',
        qualification: 'MD, FACC (Demo Profile)',
        specialization: 'Non-Invasive Cardiology & Preventive Heart Health',
        departmentId: 'dept-cardiology',
        experienceNote: 'Configured demo data · 14 years clinical focus',
        bio: 'Leads preventive cardiology and advanced echocardiography consultations, focusing on calm, transparent communication and early risk detection.',
        photoUrl: '/src/assets/images/doctor_portrait_one_1797586472634.jpg',
        consultationRoom: 'Suite 201-A',
        workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
        dailySlots: ['09:00 AM', '10:00 AM', '11:30 AM', '02:00 PM', '03:30 PM', '04:30 PM'],
        acceptingBookings: true,
        isSampleProfile: true,
      },
      {
        id: 'doc-marcus-thorne',
        name: 'Dr. Marcus Thorne',
        qualification: 'MD, PhD (Demo Profile)',
        specialization: 'Clinical Neurology & Neuroimaging',
        departmentId: 'dept-neurology',
        experienceNote: 'Configured demo data · 16 years clinical focus',
        bio: 'Specializes in migraine syndromes, cognitive diagnostics, and multidisciplinary stroke recovery protocols.',
        photoUrl: '/src/assets/images/doctor_portrait_two_1797586472311.jpg',
        consultationRoom: 'Suite 204-B',
        workingDays: ['Mon', 'Tue', 'Thu', 'Fri'],
        dailySlots: ['09:30 AM', '11:00 AM', '01:30 PM', '03:00 PM', '04:15 PM'],
        acceptingBookings: true,
        isSampleProfile: true,
      },
      {
        id: 'doc-claire-jenkins',
        name: 'Dr. Claire Jenkins',
        qualification: 'MD, FAAP (Demo Profile)',
        specialization: 'Pediatrics & Family Preventive Medicine',
        departmentId: 'dept-pediatrics',
        experienceNote: 'Configured demo data · 11 years clinical focus',
        bio: 'Dedicated to unhurried family visits, developmental wellness, and pediatric respiratory health in a soothing clinical setting.',
        photoUrl: '/src/assets/images/doctor_portrait_three_1797586470378.jpg',
        consultationRoom: 'Suite 108-A',
        workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
        dailySlots: ['08:30 AM', '09:45 AM', '11:15 AM', '01:45 PM', '03:15 PM'],
        acceptingBookings: true,
        isSampleProfile: true,
      },
      {
        id: 'doc-david-alvarez',
        name: 'Dr. David Alvarez',
        qualification: 'MD, FAAOS (Demo Profile)',
        specialization: 'Orthopedic Joint Care & Sports Medicine',
        departmentId: 'dept-orthopedics',
        experienceNote: 'Configured demo data · 13 years clinical focus',
        bio: 'Focuses on conservative joint preservation, sports ligament injuries, and coordinated post-surgical mobility.',
        photoUrl: '',
        consultationRoom: 'Suite 212-A',
        workingDays: ['Mon', 'Wed', 'Thu', 'Fri'],
        dailySlots: ['09:00 AM', '10:30 AM', '01:00 PM', '02:30 PM', '04:00 PM'],
        acceptingBookings: true,
        isSampleProfile: true,
      },
      {
        id: 'doc-nadia-patel',
        name: 'Dr. Nadia Patel',
        qualification: 'MD, FACOG (Demo Profile)',
        specialization: 'Gynecology & Women\'s Preventive Care',
        departmentId: 'dept-gynecology',
        experienceNote: 'Configured demo data · 12 years clinical focus',
        bio: 'Provides compassionate reproductive, prenatal, and hormonal wellness care tailored to each stage of life.',
        photoUrl: '',
        consultationRoom: 'Suite 302-C',
        workingDays: ['Tue', 'Wed', 'Thu', 'Fri'],
        dailySlots: ['09:00 AM', '10:15 AM', '11:45 AM', '02:15 PM', '03:45 PM'],
        acceptingBookings: true,
        isSampleProfile: true,
      },
      {
        id: 'doc-oliver-brooks',
        name: 'Dr. Oliver Brooks',
        qualification: 'MD (Demo Profile)',
        specialization: 'Internal & General Medicine',
        departmentId: 'dept-general-medicine',
        experienceNote: 'Configured demo data · 10 years clinical focus',
        bio: 'Oversees comprehensive adult checkups, metabolic care, and long-term preventive wellness plans.',
        photoUrl: '',
        consultationRoom: 'Suite 102-A',
        workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
        dailySlots: ['08:30 AM', '09:30 AM', '11:00 AM', '02:00 PM', '03:30 PM', '05:00 PM'],
        acceptingBookings: true,
        isSampleProfile: true,
      },
      {
        id: 'doc-hannah-kim',
        name: 'Dr. Hannah Kim',
        qualification: 'MD, PhD (Demo Profile)',
        specialization: 'Medical Oncology & Precision Care',
        departmentId: 'dept-oncology',
        experienceNote: 'Configured demo data · 15 years clinical focus',
        bio: 'Chairs Medora\'s multidisciplinary tumor review and leads targeted therapeutic consultations.',
        photoUrl: '',
        consultationRoom: 'Suite 401-A',
        workingDays: ['Mon', 'Tue', 'Wed', 'Thu'],
        dailySlots: ['09:00 AM', '10:45 AM', '01:30 PM', '03:00 PM'],
        acceptingBookings: true,
        isSampleProfile: true,
      },
      {
        id: 'doc-samuel-foster',
        name: 'Dr. Samuel Foster',
        qualification: 'MD, DABR (Demo Profile)',
        specialization: 'Diagnostic Radiology & Interventional Imaging',
        departmentId: 'dept-radiology',
        experienceNote: 'Configured demo data · 14 years clinical focus',
        bio: 'Directs wide-bore MRI and low-dose cardiac/thoracic imaging consultations with rapid same-day reporting.',
        photoUrl: '',
        consultationRoom: 'Suite B1-02',
        workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
        dailySlots: ['08:00 AM', '09:30 AM', '11:00 AM', '01:30 PM', '03:00 PM'],
        acceptingBookings: true,
        isSampleProfile: true,
      },
    ],
    appointments: [
      {
        id: 'appt-seed-1',
        referenceCode: 'MDR-2026-1041',
        departmentId: 'dept-cardiology',
        departmentName: 'Cardiology',
        doctorId: 'doc-elena-vance',
        doctorName: 'Dr. Elena Vance',
        appointmentType: 'In-Person Consultation',
        date: formatDate(1),
        timeSlot: '10:00 AM',
        patientName: 'Arthur Pendelton (Sample)',
        phone: '+1 (555) 301-4421',
        email: 'arthur.sample@example.com',
        message: 'Annual preventive cardiac consultation and ECG review.',
        status: 'confirmed',
        source: '3d-desk',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'appt-seed-2',
        referenceCode: 'MDR-2026-1042',
        departmentId: 'dept-neurology',
        departmentName: 'Neurology',
        doctorId: 'doc-marcus-thorne',
        doctorName: 'Dr. Marcus Thorne',
        appointmentType: 'Follow-Up Review',
        date: formatDate(2),
        timeSlot: '11:00 AM',
        patientName: 'Miriam Solis (Sample)',
        phone: '+1 (555) 482-1930',
        email: 'miriam.sample@example.com',
        message: 'Follow-up review for migraine management plan.',
        status: 'pending',
        source: 'doctor-card',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'appt-seed-3',
        referenceCode: 'MDR-2026-1043',
        departmentId: 'dept-pediatrics',
        departmentName: 'Pediatrics',
        doctorId: 'doc-claire-jenkins',
        doctorName: 'Dr. Claire Jenkins',
        appointmentType: 'In-Person Consultation',
        date: formatDate(1),
        timeSlot: '09:45 AM',
        patientName: 'Lucas & Maya Rivera (Sample)',
        phone: '+1 (555) 619-8240',
        email: 'rivera.sample@example.com',
        message: 'School physical and immunization check.',
        status: 'confirmed',
        source: 'doctor-card',
        createdAt: now,
        updatedAt: now,
      },
    ],
    enquiries: [
      {
        id: 'enq-seed-1',
        patientName: 'Rachel Lin (Sample)',
        phone: '+1 (555) 742-9012',
        email: 'rachel.sample@example.com',
        enquiryType: 'Department Information',
        departmentInterest: 'Radiology',
        summary: 'Asked about wide-bore silent MRI availability and prep instructions.',
        conversationHistory: [
          {
            role: 'user',
            text: 'Does Medora have a wide-bore MRI for patients who feel anxious in tight spaces?',
            timestamp: now,
          },
          {
            role: 'assistant',
            text: 'Yes. Medora Radiology operates a 3T wide-bore MRI suite with ambient indirect lighting and acoustic dampening. Would you like help scheduling a consultation or connecting with our imaging desk?',
            timestamp: now,
          },
        ],
        followUpStatus: 'contacted',
        createdAt: now,
        updatedAt: now,
      },
    ],
    faqs: [
      {
        id: 'faq-1',
        category: 'Appointments',
        question: 'How early should I arrive for an outpatient consultation?',
        answer:
          'We recommend arriving 15 minutes prior to your scheduled time. Check in at the Main Reception Lobby or use your digital reference code at our lobby kiosks.',
      },
      {
        id: 'faq-2',
        category: 'Visiting Hours',
        question: 'What are inpatient and family visiting hours?',
        answer:
          'General inpatient visiting hours are daily from 8:00 AM to 8:00 PM. Intensive care and pediatric suites welcome designated family members 24/7 with nurse desk coordination.',
      },
      {
        id: 'faq-3',
        category: 'Emergency',
        question: 'Where do I go for urgent or emergency medical symptoms?',
        answer:
          'Medora Emergency Medicine is open 24/7 at the North Ambulance Bay (Ground Level). For life-threatening symptoms such as chest pain or trouble breathing, call local emergency services (911) or proceed immediately to Emergency Medicine.',
      },
      {
        id: 'faq-4',
        category: 'Insurance',
        question: 'Which insurance plans are accepted at Medora Medical Center?',
        answer:
          'Medora accepts most major national and regional plans including BlueCross BlueShield, Aetna, UnitedHealthcare, Cigna, Harvard Pilgrim, and Medicare/Medicaid. Coverage verification is confirmed prior to diagnostic procedures.',
      },
      {
        id: 'faq-5',
        category: 'Diagnostics',
        question: 'Can I complete lab work and imaging on the same day as my consultation?',
        answer:
          'Yes. Our Diagnostic Core and Outpatient Laboratory are located directly below the main consultation corridor, allowing coordinated same-day blood panels, X-rays, and ultrasound when ordered by your physician.',
      },
    ],
    testimonials: [
      {
        id: 'test-1',
        patientName: 'Catherine M. (Sample Patient Story)',
        department: 'Cardiology',
        quote:
          'Walking through the sunlit atrium never felt like entering a traditional hospital. Dr. Vance spent forty minutes explaining every echocardiogram detail clearly.',
        outcome: 'Completed diagnostic screening and preventive plan within one morning visit.',
        sampleLabel: 'Verified Demo-Labelled Sample Content',
      },
      {
        id: 'test-2',
        patientName: 'Daniel R. (Sample Patient Story)',
        department: 'Radiology & Neurology',
        quote:
          'I usually struggle with MRI claustrophobia, but the wide-bore room and ambient lighting made all the difference. My neurologist reviewed the scan with me the very next afternoon.',
        outcome: 'Zero-delay imaging interpretation and personalized migraine regimen.',
        sampleLabel: 'Verified Demo-Labelled Sample Content',
      },
      {
        id: 'test-3',
        patientName: 'Priya S. (Sample Patient Story)',
        department: 'Pediatrics',
        quote:
          'Our son felt calm from the moment the glass doors opened. The pediatric suite is quiet, bright, and genuinely reassuring for parents.',
        outcome: 'Ongoing family preventive care and same-day acute support.',
        sampleLabel: 'Verified Demo-Labelled Sample Content',
      },
    ],
    gallery: [
      {
        id: 'gal-1',
        title: 'Main Architectural Portico & Atrium',
        category: 'Architecture',
        caption: 'Low-iron glass curtain wall and travertine courtyard welcoming natural daylight.',
        imageUrl: '/src/assets/images/hospital_architectural_hero_1797586470374.jpg',
      },
      {
        id: 'gal-2',
        title: '3T Wide-Bore Diagnostic Imaging Suite',
        category: 'Diagnostic Technology',
        caption: 'Ambient indirect lighting and acoustic dampening engineered for patient comfort.',
        imageUrl: '/src/assets/images/diagnostic_imaging_suite_1797586471063.jpg',
      },
      {
        id: 'gal-3',
        title: 'Private Daylight Recovery Pavilion',
        category: 'Patient Care',
        caption: 'Restorative natural oak rooms overlooking landscaped courtyard gardens.',
        imageUrl: '/src/assets/images/patient_care_pavilion_1797586471404.jpg',
      },
    ],
    seoSettings: {
      metaTitle: 'Medora Medical Center — Multi-Specialty Hospital & 3D Tour',
      metaDescription:
        'Experience Medora Medical Center: multi-specialty clinical care, interactive 3D hospital tour, live specialist appointment booking, and 24/7 emergency medicine.',
      canonicalUrl: 'https://medoramedical.example',
      localBusinessName: 'Medora Medical Center',
      localAddress: '450 Meridian Health Boulevard, Boston, MA 02115',
      localPhone: '+1 (555) 234-8900',
      geoLatitude: '42.3398',
      geoLongitude: '-71.0940',
      structuredDataEnabled: true,
      robotsRules: 'User-agent: *\nAllow: /\nDisallow: /admin',
      sitemapPaths: ['/', '/#reception', '/#booking', '/#departments', '/#doctors', '/#patient-care'],
    },
  };
}

let dbCache: MedoraDatabase | null = null;
let writeQueue: Promise<void> = Promise.resolve();

export async function getDb(): Promise<MedoraDatabase> {
  if (dbCache) return dbCache;
  try {
    const raw = await fs.readFile(DB_PATH, 'utf-8');
    dbCache = JSON.parse(raw) as MedoraDatabase;
    return dbCache;
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const initial = createInitialData();
    dbCache = initial;
    await persistDb(initial);
    return initial;
  }
}

async function persistDb(data: MedoraDatabase): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tempPath = `${DB_PATH}.${crypto.randomUUID()}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(data, null, 2), 'utf-8');
  await fs.rename(tempPath, DB_PATH);
}

export function mutateDb<T>(mutator: (db: MedoraDatabase) => T | Promise<T>): Promise<T> {
  const run = writeQueue.then(async () => {
    const db = await getDb();
    const result = await mutator(db);
    await persistDb(db);
    return result;
  });
  writeQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

// --- Password & Token Security ---
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const activeTokens = new Map<string, { issuedAt: number; expiresAt: number }>();

export function hashPassword(password: string, existingSalt?: string): { hash: string; salt: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash: derived, salt };
}

export function verifyPassword(password: string, storedHash: string, salt: string): boolean {
  const { hash } = hashPassword(password, salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(storedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function verifyEnvPasscode(candidate: string): boolean {
  const configured = process.env.ADMIN_PASSCODE?.trim();
  if (!configured) return false;
  const a = Buffer.from(candidate);
  const b = Buffer.from(configured);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function issueAdminToken(): string {
  const tokenId = crypto.randomBytes(24).toString('hex');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(tokenId).digest('hex');
  const fullToken = `${tokenId}.${sig}`;
  const now = Date.now();
  activeTokens.set(fullToken, { issuedAt: now, expiresAt: now + 1000 * 60 * 60 * 12 });
  return fullToken;
}

export function verifyAdminToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [tokenId, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(tokenId).digest('hex');
  const sigBuf = Buffer.from(sig, 'hex');
  const expBuf = Buffer.from(expectedSig, 'hex');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }
  const session = activeTokens.get(token);
  if (!session || Date.now() > session.expiresAt) {
    activeTokens.delete(token);
    return false;
  }
  return true;
}

export function revokeAdminToken(token: string | undefined): void {
  if (token) activeTokens.delete(token);
}

// --- Slot & Booking Logic ---
export function getAvailableSlotsForDoctor(db: MedoraDatabase, doctorId: string, date: string): string[] {
  const doctor = db.doctors.find((d) => d.id === doctorId);
  if (!doctor || !doctor.acceptingBookings) return [];

  const parsed = new Date(`${date}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return [];
  const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][parsed.getUTCDay()];
  if (!doctor.workingDays.includes(weekday)) return [];

  const bookedSlots = new Set(
    db.appointments
      .filter((a) => a.doctorId === doctorId && a.date === date && a.status !== 'cancelled')
      .map((a) => a.timeSlot),
  );

  return doctor.dailySlots.filter((slot) => !bookedSlots.has(slot));
}

export function generateReferenceCode(existingCount: number): string {
  const seq = (1044 + existingCount).toString().padStart(4, '0');
  return `MDR-2026-${seq}`;
}

export type ValidatedBookingInput = {
  departmentId: string;
  doctorId: string;
  appointmentType: AppointmentType;
  date: string;
  timeSlot: string;
  patientName: string;
  phone: string;
  email: string;
  message: string;
  source?: Appointment['source'];
};

export async function createPersistedAppointment(input: ValidatedBookingInput): Promise<Appointment> {
  return mutateDb((db) => {
    const dept = db.departments.find((d) => d.id === input.departmentId);
    if (!dept) throw new Error('Selected department was not found.');

    const doctor = db.doctors.find((d) => d.id === input.doctorId && d.departmentId === dept.id);
    if (!doctor) throw new Error('Selected specialist does not match the chosen department.');

    const available = getAvailableSlotsForDoctor(db, doctor.id, input.date);
    if (!available.includes(input.timeSlot)) {
      throw new Error('That time slot is no longer available. Please choose another available slot.');
    }

    const now = new Date().toISOString();
    const appointment: Appointment = {
      id: `appt-${crypto.randomUUID().slice(0, 8)}`,
      referenceCode: generateReferenceCode(db.appointments.length),
      departmentId: dept.id,
      departmentName: dept.name,
      doctorId: doctor.id,
      doctorName: doctor.name,
      appointmentType: input.appointmentType,
      date: input.date,
      timeSlot: input.timeSlot,
      patientName: input.patientName.trim(),
      phone: input.phone.trim(),
      email: input.email.trim(),
      message: input.message.trim(),
      status: 'pending' as AppointmentStatus,
      source: input.source || '3d-desk',
      createdAt: now,
      updatedAt: now,
    };

    db.appointments.unshift(appointment);
    return appointment;
  });
}

export async function createPersistedEnquiry(input: {
  patientName: string;
  phone: string;
  email: string;
  enquiryType: PatientEnquiry['enquiryType'];
  departmentInterest: string;
  summary: string;
  conversationHistory?: PatientEnquiry['conversationHistory'];
}): Promise<PatientEnquiry> {
  return mutateDb((db) => {
    const now = new Date().toISOString();
    const enquiry: PatientEnquiry = {
      id: `enq-${crypto.randomUUID().slice(0, 8)}`,
      patientName: input.patientName.trim(),
      phone: input.phone.trim(),
      email: input.email.trim(),
      enquiryType: input.enquiryType,
      departmentInterest: input.departmentInterest.trim() || 'General',
      summary: input.summary.trim(),
      conversationHistory: input.conversationHistory || [],
      followUpStatus: 'new' as EnquiryFollowUpStatus,
      createdAt: now,
      updatedAt: now,
    };
    db.enquiries.unshift(enquiry);
    return enquiry;
  });
}
