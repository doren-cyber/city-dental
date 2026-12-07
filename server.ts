import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {
  claimInitialAdminPassword,
  extractBearerToken,
  getAdminAuthMode,
  issueAdminToken,
  requireAdminAuth,
  verifyAdminCredentials,
  verifyAdminToken,
} from './server/auth.ts';
import {
  createAppointment,
  createEnquiry,
  deleteAppointment,
  deleteDentalService,
  deleteDoctor,
  deleteOpdSlot,
  deleteVisitingSpeciality,
  getClinicInfo,
  listAppointments,
  listDentalServices,
  listDoctors,
  listEnquiries,
  listOpdSchedule,
  listVisitingSpecialists,
  lookupAppointmentByRefAndPhone,
  resetAllData,
  updateAppointmentStatus,
  updateClinicInfo,
  updateEnquiryStatus,
  upsertDentalService,
  upsertDoctor,
  upsertOpdSlot,
  upsertVisitingSpeciality,
} from './server/db.ts';
import type {
  AppointmentRequest,
  AppointmentStatus,
  ClinicInfo,
  DentalService,
  DoctorProfile,
  OpdScheduleSlot,
  VisitingSpeciality,
} from './src/types/clinic.ts';

const VALID_STATUSES: AppointmentStatus[] = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];
const VALID_GENDERS = ['Female', 'Male', 'Other'] as const;

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function sanitizeImageUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

export async function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '256kb' }));

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, timestamp: new Date().toISOString() });
  });

  // Public clinic data (never leaks patient appointments or enquiries)
  app.get('/api/public/clinic-data', (_req, res) => {
    res.json({
      clinicInfo: getClinicInfo(),
      dentalServices: listDentalServices(),
      visitingSpecialists: listVisitingSpecialists(),
      opdSchedule: listOpdSchedule(),
      doctors: listDoctors(),
    });
  });

  // Public appointment booking
  app.post('/api/appointments', (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const type = body.type === 'specialist' ? 'specialist' : body.type === 'dental' ? 'dental' : null;
    const serviceOrSpeciality = sanitizeText(body.serviceOrSpeciality, 120);
    const preferredDoctor = sanitizeText(body.preferredDoctor, 120) || 'Any Available Clinician';
    const preferredDate = sanitizeText(body.preferredDate, 20);
    const preferredTimeSlot = sanitizeText(body.preferredTimeSlot, 60);
    const patientName = sanitizeText(body.patientName, 120);
    const patientAge = sanitizeText(body.patientAge, 16) || 'Not specified';
    const patientGender = VALID_GENDERS.includes(body.patientGender as (typeof VALID_GENDERS)[number])
      ? (body.patientGender as 'Female' | 'Male' | 'Other')
      : 'Female';
    const phone = sanitizeText(body.phone, 30);
    const email = sanitizeText(body.email, 120);
    const notes = sanitizeText(body.notes, 600);

    if (!type || !serviceOrSpeciality || !preferredDate || !preferredTimeSlot || !patientName) {
      res.status(400).json({ error: 'Please complete all required appointment fields.' });
      return;
    }

    const phoneDigits = phone.replace(/[^\d]/g, '');
    if (phoneDigits.length < 10) {
      res.status(400).json({ error: 'Please provide a valid 10-digit phone number.' });
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(preferredDate)) {
      res.status(400).json({ error: 'Invalid date format. Use YYYY-MM-DD.' });
      return;
    }

    const randomDigits = Math.floor(100 + Math.random() * 900);
    const created: AppointmentRequest = createAppointment({
      id: `apt-${Date.now()}-${randomDigits}`,
      referenceCode: `SCDH-2612-${randomDigits}`,
      type,
      serviceOrSpeciality,
      preferredDoctor,
      preferredDate,
      preferredTimeSlot,
      patientName,
      patientAge,
      patientGender,
      phone,
      email,
      notes,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    });

    res.status(201).json({ appointment: created });
  });

  // Patient self-service booking status lookup (requires matching reference code + last 4 digits of phone)
  app.get('/api/appointments/lookup', (req, res) => {
    const ref = sanitizeText(req.query.ref, 40);
    const phoneLast4 = sanitizeText(req.query.phoneLast4, 10).replace(/[^\d]/g, '');
    if (!ref || phoneLast4.length !== 4) {
      res.status(400).json({ error: 'Reference ID and last 4 digits of phone number are required.' });
      return;
    }
    const found = lookupAppointmentByRefAndPhone(ref, phoneLast4);
    if (!found) {
      res.status(404).json({ error: 'No matching appointment found.' });
      return;
    }
    res.json({
      appointment: {
        referenceCode: found.referenceCode,
        type: found.type,
        serviceOrSpeciality: found.serviceOrSpeciality,
        preferredDoctor: found.preferredDoctor,
        preferredDate: found.preferredDate,
        preferredTimeSlot: found.preferredTimeSlot,
        patientName: found.patientName,
        status: found.status,
      },
    });
  });

  // Public contact enquiry submission
  app.post('/api/enquiries', (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const name = sanitizeText(body.name, 120);
    const phone = sanitizeText(body.phone, 30);
    const email = sanitizeText(body.email, 120);
    const subject = sanitizeText(body.subject, 120) || 'General Enquiry';
    const message = sanitizeText(body.message, 1500);

    if (!name || phone.replace(/[^\d]/g, '').length < 10 || !message) {
      res.status(400).json({ error: 'Please provide your name, a valid 10-digit phone number, and your message.' });
      return;
    }

    const created = createEnquiry({
      id: `enq-${Date.now()}`,
      name,
      phone,
      email,
      subject,
      message,
      status: 'New',
      createdAt: new Date().toISOString(),
    });
    res.status(201).json({ enquiry: created });
  });

  // Admin Authentication
  app.get('/api/admin/auth-status', (req, res) => {
    const token = extractBearerToken(req);
    const authenticated = Boolean(token && verifyAdminToken(token));
    res.json({
      authenticated,
      mode: getAdminAuthMode(),
    });
  });

  app.post('/api/admin/setup', (req, res) => {
    if (getAdminAuthMode() !== 'unclaimed') {
      res.status(409).json({ error: 'Admin password has already been configured.' });
      return;
    }
    const body = (req.body ?? {}) as Record<string, unknown>;
    const password = typeof body.password === 'string' ? body.password : '';
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Choose an admin password between 8 and 128 characters.' });
      return;
    }
    const ok = claimInitialAdminPassword(password);
    if (!ok) {
      res.status(409).json({ error: 'Admin password was already claimed.' });
      return;
    }
    res.status(201).json({ token: issueAdminToken(), mode: 'claimed' });
  });

  app.post('/api/admin/login', (req, res) => {
    const mode = getAdminAuthMode();
    if (mode === 'unclaimed') {
      res.status(409).json({ error: 'Admin account must be claimed first.' });
      return;
    }
    const body = (req.body ?? {}) as Record<string, unknown>;
    const password = typeof body.password === 'string' ? body.password : '';
    if (!password || !verifyAdminCredentials(password)) {
      res.status(401).json({ error: 'Invalid admin password.' });
      return;
    }
    res.json({ token: issueAdminToken(), mode });
  });

  // Protected Admin Endpoints
  app.get('/api/admin/dashboard', requireAdminAuth, (_req, res) => {
    res.json({
      clinicInfo: getClinicInfo(),
      appointments: listAppointments(),
      enquiries: listEnquiries(),
      opdSchedule: listOpdSchedule(),
      visitingSpecialists: listVisitingSpecialists(),
      dentalServices: listDentalServices(),
      doctors: listDoctors(),
    });
  });

  app.patch('/api/admin/appointments/:id', requireAdminAuth, (req, res) => {
    const id = sanitizeText(req.params.id, 80);
    const body = (req.body ?? {}) as Record<string, unknown>;
    const status = body.status as AppointmentStatus;
    if (!VALID_STATUSES.includes(status)) {
      res.status(400).json({ error: 'Invalid appointment status.' });
      return;
    }
    const updated = updateAppointmentStatus(id, status);
    if (!updated) {
      res.status(404).json({ error: 'Appointment not found.' });
      return;
    }
    res.json({ appointment: updated });
  });

  app.delete('/api/admin/appointments/:id', requireAdminAuth, (req, res) => {
    const id = sanitizeText(req.params.id, 80);
    const deleted = deleteAppointment(id);
    if (!deleted) {
      res.status(404).json({ error: 'Appointment not found.' });
      return;
    }
    res.json({ ok: true });
  });

  app.patch('/api/admin/enquiries/:id', requireAdminAuth, (req, res) => {
    const id = sanitizeText(req.params.id, 80);
    const body = (req.body ?? {}) as Record<string, unknown>;
    const status = body.status === 'Reviewed' ? 'Reviewed' : body.status === 'New' ? 'New' : null;
    if (!status) {
      res.status(400).json({ error: 'Invalid enquiry status.' });
      return;
    }
    const ok = updateEnquiryStatus(id, status);
    if (!ok) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    res.json({ ok: true, status });
  });

  app.put('/api/admin/clinic', requireAdminAuth, (req, res) => {
    const current = getClinicInfo();
    const body = (req.body ?? {}) as Record<string, unknown>;
    const equippedWith = Array.isArray(body.equippedWith)
      ? body.equippedWith.map((item) => sanitizeText(item, 200)).filter(Boolean)
      : current.equippedWith;
    const updated: ClinicInfo = {
      name: sanitizeText(body.name, 120) || current.name,
      shortName: sanitizeText(body.shortName, 80) || current.shortName,
      cityLabel: sanitizeText(body.cityLabel, 80) || current.cityLabel,
      tagline: sanitizeText(body.tagline, 160) || current.tagline,
      registrationNo: sanitizeText(body.registrationNo, 80) || current.registrationNo,
      parentOrganization: sanitizeText(body.parentOrganization, 160) || current.parentOrganization,
      streetAddress: sanitizeText(body.streetAddress, 160) || current.streetAddress,
      cityStateCountry: sanitizeText(body.cityStateCountry, 160) || current.cityStateCountry,
      landmark: sanitizeText(body.landmark, 160) || current.landmark,
      openingHours: sanitizeText(body.openingHours, 120) || current.openingHours,
      sundayHours: sanitizeText(body.sundayHours, 120) || current.sundayHours,
      phone: sanitizeText(body.phone, 40) || current.phone,
      whatsapp: sanitizeText(body.whatsapp, 30).replace(/[^\d]/g, '') || current.whatsapp,
      email: sanitizeText(body.email, 120) || current.email,
      equippedWith: equippedWith && equippedWith.length > 0 ? equippedWith : current.equippedWith,
    };
    res.json({ clinicInfo: updateClinicInfo(updated) });
  });

  app.put('/api/admin/schedule/:id', requireAdminAuth, (req, res) => {
    const id = sanitizeText(req.params.id, 80);
    const body = (req.body ?? {}) as Record<string, unknown>;
    const title = sanitizeText(body.title, 120);
    const department =
      body.department === 'Daily Dental OPD' ? 'Daily Dental OPD' : 'Visiting Specialist OPD';
    const teamOrDoctor = sanitizeText(body.teamOrDoctor, 140);
    const days = sanitizeText(body.days, 80);
    const timings = sanitizeText(body.timings, 80);
    const roomOrUnit = sanitizeText(body.roomOrUnit, 80);
    const isActive = Boolean(body.isActive);

    if (!id || !title || !teamOrDoctor || !days || !timings) {
      res.status(400).json({ error: 'Schedule fields cannot be empty.' });
      return;
    }

    const slot: OpdScheduleSlot = upsertOpdSlot({
      id,
      title,
      department,
      teamOrDoctor,
      days,
      timings,
      roomOrUnit: roomOrUnit || 'OPD Suite',
      isActive,
    });
    res.json({ slot });
  });

  app.post('/api/admin/schedule', requireAdminAuth, (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const title = sanitizeText(body.title, 120);
    const department =
      body.department === 'Daily Dental OPD' ? 'Daily Dental OPD' : 'Visiting Specialist OPD';
    const teamOrDoctor = sanitizeText(body.teamOrDoctor, 140);
    const days = sanitizeText(body.days, 80);
    const timings = sanitizeText(body.timings, 80);
    const roomOrUnit = sanitizeText(body.roomOrUnit, 80) || 'OPD Suite';
    if (!title || !teamOrDoctor || !days || !timings) {
      res.status(400).json({ error: 'All schedule fields are required.' });
      return;
    }
    const slot = upsertOpdSlot({
      id: `opd-${Date.now()}`,
      title,
      department,
      teamOrDoctor,
      days,
      timings,
      roomOrUnit,
      isActive: true,
    });
    res.status(201).json({ slot });
  });

  app.delete('/api/admin/schedule/:id', requireAdminAuth, (req, res) => {
    const ok = deleteOpdSlot(sanitizeText(req.params.id, 80));
    if (!ok) {
      res.status(404).json({ error: 'Schedule slot not found.' });
      return;
    }
    res.json({ ok: true });
  });

  app.put('/api/admin/specialists/:id', requireAdminAuth, (req, res) => {
    const id = sanitizeText(req.params.id, 80);
    const body = (req.body ?? {}) as Record<string, unknown>;
    const speciality = sanitizeText(body.speciality, 80);
    const consultantName = sanitizeText(body.consultantName, 120);
    const weeklyDay = sanitizeText(body.weeklyDay, 80);
    const timings = sanitizeText(body.timings, 80);
    const qualification = sanitizeText(body.qualification, 140);
    const parentDepartment = sanitizeText(body.parentDepartment, 140);
    const icon = sanitizeText(body.icon, 40) || 'medical_services';
    const focusAreas = Array.isArray(body.focusAreas)
      ? body.focusAreas.map((f) => sanitizeText(f, 80)).filter(Boolean)
      : [];
    const active = Boolean(body.active);

    if (!id || !speciality || !consultantName || !weeklyDay || !timings) {
      res.status(400).json({ error: 'Speciality, consultant name, day, and timings are required.' });
      return;
    }

    const updated: VisitingSpeciality = upsertVisitingSpeciality({
      id,
      speciality,
      icon,
      weeklyDay,
      timings,
      consultantName,
      qualification: qualification || 'Senior Consultant',
      parentDepartment: parentDepartment || 'Shija Hospitals',
      focusAreas,
      active,
    });
    res.json({ specialist: updated });
  });

  app.post('/api/admin/specialists', requireAdminAuth, (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const speciality = sanitizeText(body.speciality, 80);
    const consultantName = sanitizeText(body.consultantName, 120);
    const weeklyDay = sanitizeText(body.weeklyDay, 80);
    const timings = sanitizeText(body.timings, 80);
    if (!speciality || !consultantName || !weeklyDay || !timings) {
      res.status(400).json({ error: 'Speciality, consultant name, day, and timings are required.' });
      return;
    }
    const created = upsertVisitingSpeciality({
      id: `spec-${Date.now()}`,
      speciality,
      icon: sanitizeText(body.icon, 40) || 'medical_services',
      weeklyDay,
      timings,
      consultantName,
      qualification: sanitizeText(body.qualification, 140) || 'Consultant, Shija Hospitals',
      parentDepartment: sanitizeText(body.parentDepartment, 140) || 'Shija Hospitals & Research Institute',
      focusAreas: Array.isArray(body.focusAreas)
        ? body.focusAreas.map((f) => sanitizeText(f, 80)).filter(Boolean)
        : ['Outpatient Consultation'],
      active: true,
    });
    res.status(201).json({ specialist: created });
  });

  app.delete('/api/admin/specialists/:id', requireAdminAuth, (req, res) => {
    const ok = deleteVisitingSpeciality(sanitizeText(req.params.id, 80));
    if (!ok) {
      res.status(404).json({ error: 'Specialist not found.' });
      return;
    }
    res.json({ ok: true });
  });

  app.put('/api/admin/services/:id', requireAdminAuth, (req, res) => {
    const id = sanitizeText(req.params.id, 80);
    const body = (req.body ?? {}) as Record<string, unknown>;
    const title = sanitizeText(body.title, 120);
    const category = sanitizeText(body.category, 60) as DentalService['category'];
    const shortDescription = sanitizeText(body.shortDescription, 300);
    const detailedDescription = sanitizeText(body.detailedDescription, 800) || shortDescription;
    const duration = sanitizeText(body.duration, 60) || '30 – 45 mins';
    const icon = sanitizeText(body.icon, 40) || 'dentistry';
    const imageUrl = typeof body.imageUrl === 'string' ? sanitizeImageUrl(body.imageUrl) : undefined;
    const featured = Boolean(body.featured);
    const procedures = Array.isArray(body.procedures)
      ? body.procedures.map((p) => sanitizeText(p, 80)).filter(Boolean)
      : [];

    if (!id || !title || !shortDescription) {
      res.status(400).json({ error: 'Service title and description are required.' });
      return;
    }

    const updated = upsertDentalService({
      id,
      title,
      category: category || 'Preventive',
      shortDescription,
      detailedDescription,
      procedures,
      duration,
      icon,
      imageUrl: imageUrl || undefined,
      featured,
    });
    res.json({ service: updated });
  });

  app.delete('/api/admin/services/:id', requireAdminAuth, (req, res) => {
    const ok = deleteDentalService(sanitizeText(req.params.id, 80));
    if (!ok) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    res.json({ ok: true });
  });

  app.put('/api/admin/doctors/:id', requireAdminAuth, (req, res) => {
    const id = sanitizeText(req.params.id, 80);
    const body = (req.body ?? {}) as Record<string, unknown>;
    const name = sanitizeText(body.name, 120);
    const role = body.role === 'Visiting Specialist' ? 'Visiting Specialist' : 'Dental Team';
    const qualification = sanitizeText(body.qualification, 140);
    const speciality = sanitizeText(body.speciality, 120);
    const scheduleSummary = sanitizeText(body.scheduleSummary, 120);
    const experience = sanitizeText(body.experience, 80);
    const bio = sanitizeText(body.bio, 500);
    const imageUrl = sanitizeImageUrl(typeof body.imageUrl === 'string' ? body.imageUrl : '');
    const languages = Array.isArray(body.languages)
      ? body.languages.map((l) => sanitizeText(l, 40)).filter(Boolean)
      : ['Manipuri', 'English'];

    if (!id || !name || !qualification || !speciality) {
      res.status(400).json({ error: 'Doctor name, qualification, and speciality are required.' });
      return;
    }

    const updated: DoctorProfile = upsertDoctor({
      id,
      name,
      role,
      qualification,
      speciality,
      scheduleSummary: scheduleSummary || 'By Appointment',
      experience: experience || 'Consultant',
      languages,
      imageUrl: imageUrl || '',
      bio: bio || '',
    });
    res.json({ doctor: updated });
  });

  app.post('/api/admin/doctors', requireAdminAuth, (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const name = sanitizeText(body.name, 120);
    const role = body.role === 'Visiting Specialist' ? 'Visiting Specialist' : 'Dental Team';
    const qualification = sanitizeText(body.qualification, 140);
    const speciality = sanitizeText(body.speciality, 120);
    if (!name || !qualification || !speciality) {
      res.status(400).json({ error: 'Doctor name, qualification, and speciality are required.' });
      return;
    }
    const created = upsertDoctor({
      id: `doc-${Date.now()}`,
      name,
      role,
      qualification,
      speciality,
      scheduleSummary: sanitizeText(body.scheduleSummary, 120) || 'Mon – Sat · By Appointment',
      experience: sanitizeText(body.experience, 80) || 'Shija City Dental',
      languages: ['Manipuri', 'English'],
      imageUrl: sanitizeImageUrl(typeof body.imageUrl === 'string' ? body.imageUrl : ''),
      bio: sanitizeText(body.bio, 500) || 'Clinical specialist at Shija City Dental Hospitals.',
    });
    res.status(201).json({ doctor: created });
  });

  app.delete('/api/admin/doctors/:id', requireAdminAuth, (req, res) => {
    const ok = deleteDoctor(sanitizeText(req.params.id, 80));
    if (!ok) {
      res.status(404).json({ error: 'Doctor not found.' });
      return;
    }
    res.json({ ok: true });
  });

  app.post('/api/admin/reset', requireAdminAuth, (_req, res) => {
    resetAllData();
    res.json({
      clinicInfo: getClinicInfo(),
      appointments: listAppointments(),
      enquiries: listEnquiries(),
      opdSchedule: listOpdSchedule(),
      visitingSpecialists: listVisitingSpecialists(),
      dentalServices: listDentalServices(),
      doctors: listDoctors(),
    });
  });

  // Frontend serving: Vite dev middleware vs static dist/ (Vercel handles static dist/ via CDN)
  const isProd = process.env.NODE_ENV === 'production';
  const isVercel = Boolean(process.env.VERCEL);
  const distDir = path.resolve(process.cwd(), 'dist');

  if (!isVercel) {
    if (!isProd) {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    } else if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('/{*path}', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  return app;
}

if (!process.env.VERCEL) {
  const port = Number(process.env.PORT) || 3000;

  createApp()
    .then((app) => {
      app.listen(port, '0.0.0.0', () => {
        console.log(`Shija City Dental Hospitals server listening on http://0.0.0.0:${port}`);
      });
    })
    .catch((err) => {
      console.error('Failed to start server:', err);
      process.exit(1);
    });
}

