import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import {
  createPersistedAppointment,
  createPersistedEnquiry,
  getAvailableSlotsForDoctor,
  getDb,
  hashPassword,
  issueAdminToken,
  mutateDb,
  revokeAdminToken,
  verifyAdminToken,
  verifyEnvPasscode,
  verifyPassword,
} from './server/db';
import type {
  AppointmentStatus,
  AppointmentType,
  EnquiryFollowUpStatus,
  PublicBootstrapData,
} from './src/types/hospital';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

const ALLOWED_APPOINTMENT_TYPES: AppointmentType[] = [
  'In-Person Consultation',
  'Follow-Up Review',
  'Diagnostic Screening',
  'Tele-Consultation',
];

const ALLOWED_APPOINTMENT_STATUSES: AppointmentStatus[] = [
  'pending',
  'confirmed',
  'rescheduled',
  'cancelled',
];

const ALLOWED_FOLLOWUP_STATUSES: EnquiryFollowUpStatus[] = [
  'new',
  'contacted',
  'scheduled',
  'resolved',
];

function getBearerToken(req: Request): string | undefined {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return undefined;
  return header.slice(7).trim();
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const token = getBearerToken(req);
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'Authentication required to access the hospital admin portal.' });
    return;
  }
  next();
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 160;
}

function isValidPhone(phone: string): boolean {
  return /^[+\d\s().-]{7,30}$/.test(phone);
}

function isValidIsoDate(dateStr: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(dateStr);
}

function escapeXml(str: string): string {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // Initialize DB at startup
  await getDb();

  // --- Dynamic SEO/GEO/AEO Routes ---
  app.get('/robots.txt', async (_req, res) => {
    const db = await getDb();
    const baseUrl = process.env.APP_URL || db.seoSettings.canonicalUrl || 'https://medoramedical.example';
    res.type('text/plain').send(`${db.seoSettings.robotsRules}\nSitemap: ${baseUrl.replace(/\/$/, '')}/sitemap.xml\n`);
  });

  app.get('/sitemap.xml', async (_req, res) => {
    const db = await getDb();
    const baseUrl = (process.env.APP_URL || db.seoSettings.canonicalUrl || 'https://medoramedical.example').replace(/\/$/, '');
    const urls = db.seoSettings.sitemapPaths
      .map(
        (p) =>
          `<url><loc>${escapeXml(`${baseUrl}${p.startsWith('/') ? p : `/${p}`}`)}</loc><changefreq>weekly</changefreq><priority>${p === '/' ? '1.0' : '0.8'}</priority></url>`,
      )
      .join('');
    res
      .type('application/xml')
      .send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`);
  });

  // --- Public API ---
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/public/bootstrap', async (_req, res) => {
    const db = await getDb();
    const payload: PublicBootstrapData = {
      hospitalInfo: db.hospitalInfo,
      departments: db.departments,
      doctors: db.doctors,
      faqs: db.faqs,
      testimonials: db.testimonials,
      gallery: db.gallery,
      seoSettings: {
        metaTitle: db.seoSettings.metaTitle,
        metaDescription: db.seoSettings.metaDescription,
        localBusinessName: db.seoSettings.localBusinessName,
        localAddress: db.seoSettings.localAddress,
        localPhone: db.seoSettings.localPhone,
        structuredDataEnabled: db.seoSettings.structuredDataEnabled,
      },
    };
    res.json(payload);
  });

  app.get('/api/appointments/availability', async (req, res) => {
    const doctorId = typeof req.query.doctorId === 'string' ? req.query.doctorId : '';
    const date = typeof req.query.date === 'string' ? req.query.date : '';
    if (!doctorId || !isValidIsoDate(date)) {
      res.status(400).json({ error: 'Valid doctorId and date (YYYY-MM-DD) are required.' });
      return;
    }
    const db = await getDb();
    const doctor = db.doctors.find((d) => d.id === doctorId);
    if (!doctor) {
      res.status(404).json({ error: 'Doctor not found.' });
      return;
    }
    const slots = getAvailableSlotsForDoctor(db, doctorId, date);
    res.json({ doctorId, date, workingDays: doctor.workingDays, slots });
  });

  app.post('/api/appointments', async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const departmentId = String(body.departmentId || '').trim();
      const doctorId = String(body.doctorId || '').trim();
      const appointmentType = String(body.appointmentType || '') as AppointmentType;
      const date = String(body.date || '').trim();
      const timeSlot = String(body.timeSlot || '').trim();
      const patientName = String(body.patientName || '').trim();
      const phone = String(body.phone || '').trim();
      const email = String(body.email || '').trim();
      const message = String(body.message || '').trim().slice(0, 1000);
      const source = (String(body.source || '3d-desk') as '3d-desk' | 'doctor-card' | 'footer-cta');

      if (!departmentId || !doctorId) {
        res.status(400).json({ error: 'Please select both a department and a specialist.' });
        return;
      }
      if (!ALLOWED_APPOINTMENT_TYPES.includes(appointmentType)) {
        res.status(400).json({ error: 'Invalid appointment type.' });
        return;
      }
      if (!isValidIsoDate(date)) {
        res.status(400).json({ error: 'Please choose a valid appointment date.' });
        return;
      }
      if (!timeSlot) {
        res.status(400).json({ error: 'Please select an available time slot.' });
        return;
      }
      if (patientName.length < 2 || patientName.length > 120) {
        res.status(400).json({ error: 'Please enter the patient full name.' });
        return;
      }
      if (!isValidPhone(phone)) {
        res.status(400).json({ error: 'Please enter a valid contact phone number.' });
        return;
      }
      if (!isValidEmail(email)) {
        res.status(400).json({ error: 'Please enter a valid email address.' });
        return;
      }

      const appointment = await createPersistedAppointment({
        departmentId,
        doctorId,
        appointmentType,
        date,
        timeSlot,
        patientName,
        phone,
        email,
        message,
        source,
      });

      res.status(201).json({ appointment });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Unable to book appointment.',
      });
    }
  });

  app.post('/api/enquiries', async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const patientName = String(body.patientName || '').trim();
      const phone = String(body.phone || '').trim();
      const email = String(body.email || '').trim();
      const departmentInterest = String(body.departmentInterest || 'General Medicine').trim().slice(0, 80);
      const summary = String(body.summary || '').trim().slice(0, 1200);
      const enquiryType = (String(body.enquiryType || 'General Contact') as
        | 'Appointment Request'
        | 'Department Information'
        | 'Staff Escalation'
        | 'General Contact');

      if (patientName.length < 2 || patientName.length > 120) {
        res.status(400).json({ error: 'Please provide your name.' });
        return;
      }
      if (!isValidPhone(phone) || !isValidEmail(email)) {
        res.status(400).json({ error: 'Please provide a valid phone number and email address.' });
        return;
      }
      if (summary.length < 4) {
        res.status(400).json({ error: 'Please share a brief message so our team can assist.' });
        return;
      }

      const enquiry = await createPersistedEnquiry({
        patientName,
        phone,
        email,
        enquiryType,
        departmentInterest,
        summary,
      });

      res.status(201).json({ enquiry });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Unable to submit enquiry.',
      });
    }
  });

  // --- Admin Authentication ---
  app.get('/api/admin/auth-status', async (req, res) => {
    const db = await getDb();
    const envConfigured = Boolean(process.env.ADMIN_PASSCODE?.trim());
    const claimed = Boolean(db.adminAuth?.passwordHash);
    const authenticated = verifyAdminToken(getBearerToken(req));
    res.json({
      configured: envConfigured || claimed,
      requiresClaim: !envConfigured && !claimed,
      authenticated,
    });
  });

  app.post('/api/admin/claim', async (req, res) => {
    const db = await getDb();
    if (process.env.ADMIN_PASSCODE?.trim() || db.adminAuth?.passwordHash) {
      res.status(409).json({ error: 'Admin access has already been configured.' });
      return;
    }
    const password = String((req.body as { password?: unknown }).password || '');
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Choose an admin passcode between 8 and 128 characters.' });
      return;
    }
    const { hash, salt } = hashPassword(password);
    await mutateDb((store) => {
      if (!store.adminAuth) {
        store.adminAuth = { passwordHash: hash, salt, claimedAt: new Date().toISOString() };
      }
    });
    const token = issueAdminToken();
    res.status(201).json({ token });
  });

  app.post('/api/admin/login', async (req, res) => {
    const db = await getDb();
    const password = String((req.body as { password?: unknown }).password || '');
    const envConfigured = Boolean(process.env.ADMIN_PASSCODE?.trim());

    let ok = false;
    if (envConfigured) {
      ok = verifyEnvPasscode(password);
    } else if (db.adminAuth?.passwordHash && db.adminAuth.salt) {
      ok = verifyPassword(password, db.adminAuth.passwordHash, db.adminAuth.salt);
    } else {
      res.status(409).json({ error: 'Admin passcode not yet set. Please complete initial setup.' });
      return;
    }

    if (!ok) {
      res.status(401).json({ error: 'Incorrect admin passcode.' });
      return;
    }
    const token = issueAdminToken();
    res.json({ token });
  });

  app.post('/api/admin/logout', (req, res) => {
    revokeAdminToken(getBearerToken(req));
    res.json({ ok: true });
  });

  // --- Protected Admin Endpoints ---
  app.get('/api/admin/overview', requireAdmin, async (_req, res) => {
    const db = await getDb();
    const pending = db.appointments.filter((a) => a.status === 'pending').length;
    const confirmed = db.appointments.filter((a) => a.status === 'confirmed').length;
    const rescheduled = db.appointments.filter((a) => a.status === 'rescheduled').length;
    const cancelled = db.appointments.filter((a) => a.status === 'cancelled').length;

    const deptActivity = db.departments.map((d) => ({
      departmentId: d.id,
      departmentName: d.name,
      appointmentCount: db.appointments.filter((a) => a.departmentId === d.id).length,
      enquiryCount: db.enquiries.filter(
        (e) => e.departmentInterest.toLowerCase() === d.name.toLowerCase(),
      ).length,
    }));

    res.json({
      metrics: {
        totalAppointments: db.appointments.length,
        pendingBookings: pending,
        confirmedBookings: confirmed,
        rescheduledBookings: rescheduled,
        cancelledBookings: cancelled,
        totalEnquiries: db.enquiries.length,
        newEnquiries: db.enquiries.filter((e) => e.followUpStatus === 'new').length,
        activeDoctors: db.doctors.filter((d) => d.acceptingBookings).length,
      },
      deptActivity,
      appointments: db.appointments,
      enquiries: db.enquiries,
      doctors: db.doctors,
      departments: db.departments,
      hospitalInfo: db.hospitalInfo,
      faqs: db.faqs,
      testimonials: db.testimonials,
      gallery: db.gallery,
      seoSettings: db.seoSettings,
    });
  });

  app.patch('/api/admin/appointments/:id', requireAdmin, async (req, res) => {
    const { id } = req.params;
    const body = req.body as {
      status?: AppointmentStatus;
      date?: string;
      timeSlot?: string;
    };

    try {
      const updated = await mutateDb((db) => {
        const appt = db.appointments.find((a) => a.id === id);
        if (!appt) throw new Error('Appointment not found.');

        if (body.status) {
          if (!ALLOWED_APPOINTMENT_STATUSES.includes(body.status)) {
            throw new Error('Invalid status.');
          }
          appt.status = body.status;
        }
        if (body.date && isValidIsoDate(body.date)) {
          appt.date = body.date;
        }
        if (body.timeSlot) {
          appt.timeSlot = String(body.timeSlot).trim();
        }
        appt.updatedAt = new Date().toISOString();
        return appt;
      });
      res.json({ appointment: updated });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Update failed.' });
    }
  });

  app.patch('/api/admin/doctors/:id', requireAdmin, async (req, res) => {
    const { id } = req.params;
    const body = req.body as Partial<{
      name: string;
      qualification: string;
      specialization: string;
      consultationRoom: string;
      acceptingBookings: boolean;
      workingDays: string[];
      dailySlots: string[];
      bio: string;
    }>;

    try {
      const updated = await mutateDb((db) => {
        const doc = db.doctors.find((d) => d.id === id);
        if (!doc) throw new Error('Doctor not found.');
        if (typeof body.name === 'string' && body.name.trim()) doc.name = body.name.trim();
        if (typeof body.qualification === 'string') doc.qualification = body.qualification.trim();
        if (typeof body.specialization === 'string') doc.specialization = body.specialization.trim();
        if (typeof body.consultationRoom === 'string') doc.consultationRoom = body.consultationRoom.trim();
        if (typeof body.bio === 'string') doc.bio = body.bio.trim();
        if (typeof body.acceptingBookings === 'boolean') doc.acceptingBookings = body.acceptingBookings;
        if (Array.isArray(body.workingDays)) doc.workingDays = body.workingDays.map(String);
        if (Array.isArray(body.dailySlots)) doc.dailySlots = body.dailySlots.map(String);
        return doc;
      });
      res.json({ doctor: updated });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to update doctor.' });
    }
  });

  app.post('/api/admin/doctors', requireAdmin, async (req, res) => {
    const body = req.body as Record<string, unknown>;
    const name = String(body.name || '').trim();
    const departmentId = String(body.departmentId || '').trim();
    if (!name || !departmentId) {
      res.status(400).json({ error: 'Doctor name and departmentId are required.' });
      return;
    }
    const created = await mutateDb((db) => {
      const newDoc = {
        id: `doc-${Date.now().toString(36)}`,
        name,
        qualification: String(body.qualification || 'MD (Configured Entry)').trim(),
        specialization: String(body.specialization || 'Specialist Consultation').trim(),
        departmentId,
        experienceNote: String(body.experienceNote || 'Configured clinic profile').trim(),
        bio: String(body.bio || 'Clinical specialist available for scheduled outpatient consultations.').trim(),
        photoUrl: '',
        consultationRoom: String(body.consultationRoom || 'Suite 210').trim(),
        workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
        dailySlots: ['09:00 AM', '10:30 AM', '01:30 PM', '03:00 PM'],
        acceptingBookings: true,
        isSampleProfile: true,
      };
      db.doctors.push(newDoc);
      return newDoc;
    });
    res.status(201).json({ doctor: created });
  });

  app.patch('/api/admin/departments/:id', requireAdmin, async (req, res) => {
    const { id } = req.params;
    const body = req.body as Partial<{
      shortSummary: string;
      description: string;
      contactExtension: string;
      corridorWing: string;
      services: string[];
    }>;
    try {
      const updated = await mutateDb((db) => {
        const dept = db.departments.find((d) => d.id === id);
        if (!dept) throw new Error('Department not found.');
        if (typeof body.shortSummary === 'string') dept.shortSummary = body.shortSummary.trim();
        if (typeof body.description === 'string') dept.description = body.description.trim();
        if (typeof body.contactExtension === 'string') dept.contactExtension = body.contactExtension.trim();
        if (typeof body.corridorWing === 'string') dept.corridorWing = body.corridorWing.trim();
        if (Array.isArray(body.services)) dept.services = body.services.map((s) => String(s).trim()).filter(Boolean);
        return dept;
      });
      res.json({ department: updated });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Update failed.' });
    }
  });

  app.patch('/api/admin/enquiries/:id', requireAdmin, async (req, res) => {
    const { id } = req.params;
    const followUpStatus = (req.body as { followUpStatus?: EnquiryFollowUpStatus }).followUpStatus;
    if (!followUpStatus || !ALLOWED_FOLLOWUP_STATUSES.includes(followUpStatus)) {
      res.status(400).json({ error: 'Invalid follow-up status.' });
      return;
    }
    try {
      const updated = await mutateDb((db) => {
        const enq = db.enquiries.find((e) => e.id === id);
        if (!enq) throw new Error('Enquiry not found.');
        enq.followUpStatus = followUpStatus;
        enq.updatedAt = new Date().toISOString();
        return enq;
      });
      res.json({ enquiry: updated });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Update failed.' });
    }
  });

  app.patch('/api/admin/cms', requireAdmin, async (req, res) => {
    const body = req.body as {
      hospitalInfo?: Partial<Record<string, unknown>>;
      faqs?: Array<{ id: string; question: string; answer: string; category: string }>;
    };
    const updated = await mutateDb((db) => {
      if (body.hospitalInfo) {
        const info = body.hospitalInfo;
        const stringKeys = [
          'name',
          'tagline',
          'heroHeadline',
          'heroSubheadline',
          'receptionHeadline',
          'consultationHeadline',
          'finalCtaHeadline',
          'address',
          'cityStateZip',
          'phone',
          'emergencyPhone',
          'email',
          'visitingHours',
          'emergencyHours',
          'outpatientHours',
          'parkingInfo',
        ] as const;
        for (const k of stringKeys) {
          if (typeof info[k] === 'string') {
            db.hospitalInfo[k] = info[k].trim();
          }
        }
      }
      if (Array.isArray(body.faqs)) {
        db.faqs = body.faqs
          .filter((f) => f && typeof f.question === 'string' && typeof f.answer === 'string')
          .map((f, idx) => ({
            id: f.id || `faq-${idx + 1}`,
            question: f.question.trim(),
            answer: f.answer.trim(),
            category: String(f.category || 'General').trim(),
          }));
      }
      return { hospitalInfo: db.hospitalInfo, faqs: db.faqs };
    });
    res.json(updated);
  });

  app.patch('/api/admin/seo', requireAdmin, async (req, res) => {
    const body = req.body as Partial<{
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
    }>;
    const updated = await mutateDb((db) => {
      if (typeof body.metaTitle === 'string') db.seoSettings.metaTitle = body.metaTitle.trim();
      if (typeof body.metaDescription === 'string') db.seoSettings.metaDescription = body.metaDescription.trim();
      if (typeof body.canonicalUrl === 'string') db.seoSettings.canonicalUrl = body.canonicalUrl.trim();
      if (typeof body.localBusinessName === 'string') db.seoSettings.localBusinessName = body.localBusinessName.trim();
      if (typeof body.localAddress === 'string') db.seoSettings.localAddress = body.localAddress.trim();
      if (typeof body.localPhone === 'string') db.seoSettings.localPhone = body.localPhone.trim();
      if (typeof body.geoLatitude === 'string') db.seoSettings.geoLatitude = body.geoLatitude.trim();
      if (typeof body.geoLongitude === 'string') db.seoSettings.geoLongitude = body.geoLongitude.trim();
      if (typeof body.structuredDataEnabled === 'boolean') db.seoSettings.structuredDataEnabled = body.structuredDataEnabled;
      if (typeof body.robotsRules === 'string') db.seoSettings.robotsRules = body.robotsRules;
      if (Array.isArray(body.sitemapPaths)) db.seoSettings.sitemapPaths = body.sitemapPaths.map((s) => String(s).trim()).filter(Boolean);
      return db.seoSettings;
    });
    res.json({ seoSettings: updated });
  });

  // --- Vite / Static Serving ---
  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', async (_req, res) => {
      const indexHtml = await fs.readFile(path.join(distPath, 'index.html'), 'utf-8');
      res.type('text/html').send(indexHtml);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Medora Medical Center server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Medora server:', err);
  process.exit(1);
});
