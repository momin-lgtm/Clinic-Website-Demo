export type AppointmentType =
  | 'In-Person Consultation'
  | 'Follow-Up Review'
  | 'Diagnostic Screening'
  | 'Tele-Consultation';

export type AppointmentStatus =
  | 'pending'
  | 'confirmed'
  | 'rescheduled'
  | 'cancelled';

export type EnquiryFollowUpStatus =
  | 'new'
  | 'contacted'
  | 'scheduled'
  | 'resolved';

export interface HospitalInfo {
  name: string;
  tagline: string;
  heroHeadline: string;
  heroSubheadline: string;
  receptionHeadline: string;
  consultationHeadline: string;
  finalCtaHeadline: string;
  address: string;
  cityStateZip: string;
  phone: string;
  emergencyPhone: string;
  email: string;
  visitingHours: string;
  emergencyHours: string;
  outpatientHours: string;
  insurancePartners: string[];
  parkingInfo: string;
  demoNotice: string;
}

export interface Department {
  id: string;
  name: string;
  slug: string;
  corridorWing: string;
  floor: string;
  shortSummary: string;
  description: string;
  services: string[];
  equipmentHighlights: string[];
  contactExtension: string;
  imageUrl: string;
  featured: boolean;
}

export interface Doctor {
  id: string;
  name: string;
  qualification: string;
  specialization: string;
  departmentId: string;
  experienceNote: string;
  bio: string;
  photoUrl: string;
  consultationRoom: string;
  workingDays: string[];
  dailySlots: string[];
  acceptingBookings: boolean;
  isSampleProfile: boolean;
}

export interface Appointment {
  id: string;
  referenceCode: string;
  departmentId: string;
  departmentName: string;
  doctorId: string;
  doctorName: string;
  appointmentType: AppointmentType;
  date: string;
  timeSlot: string;
  patientName: string;
  phone: string;
  email: string;
  message: string;
  status: AppointmentStatus;
  source: '3d-desk' | 'doctor-card' | 'footer-cta' | 'admin';
  createdAt: string;
  updatedAt: string;
}

export interface EnquiryMessage {
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export interface PatientEnquiry {
  id: string;
  patientName: string;
  phone: string;
  email: string;
  enquiryType: 'Appointment Request' | 'Department Information' | 'Staff Escalation' | 'General Contact';
  departmentInterest: string;
  summary: string;
  conversationHistory: EnquiryMessage[];
  followUpStatus: EnquiryFollowUpStatus;
  createdAt: string;
  updatedAt: string;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export interface TestimonialItem {
  id: string;
  patientName: string;
  department: string;
  quote: string;
  outcome: string;
  sampleLabel: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  caption: string;
  imageUrl: string;
}

export interface SEOSettings {
  metaTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  localBusinessName: string;
  localAddress: string;
  localPhone: string;
  geoLatitude: string;
  geoLongitude: string;
  structuredDataEnabled: boolean;
  robotsRules: string;
  sitemapPaths: string[];
}

export interface PublicBootstrapData {
  hospitalInfo: HospitalInfo;
  departments: Department[];
  doctors: Doctor[];
  faqs: FAQItem[];
  testimonials: TestimonialItem[];
  gallery: GalleryItem[];
  seoSettings: Pick<SEOSettings, 'metaTitle' | 'metaDescription' | 'localBusinessName' | 'localAddress' | 'localPhone' | 'structuredDataEnabled'>;
}

export interface ReceptionHotspot {
  id: string;
  title: string;
  subtitle: string;
  hours: string;
  location: string;
  details: string;
  actionLabel: string;
  position: [number, number, number];
  departmentId?: string;
}
