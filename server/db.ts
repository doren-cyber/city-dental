import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type {
  AppointmentRequest,
  AppointmentStatus,
  ClinicInfo,
  DentalService,
  DoctorProfile,
  EnquiryMessage,
  OpdScheduleSlot,
  VisitingSpeciality,
} from '../src/types/clinic.ts';
import {
  SEED_APPOINTMENTS,
  SEED_CLINIC_INFO,
  SEED_DENTAL_SERVICES,
  SEED_DOCTORS,
  SEED_OPD_SCHEDULE,
  SEED_VISITING_SPECIALISTS,
} from './seedData.ts';

function resolveDbPath(): string {
  if (process.env.DB_PATH) {
    return path.resolve(process.env.DB_PATH);
  }
  const preferredDir = path.resolve(process.cwd(), 'data');
  try {
    fs.mkdirSync(preferredDir, { recursive: true });
    fs.accessSync(preferredDir, fs.constants.W_OK);
    return path.join(preferredDir, 'clinic.db');
  } catch {
    return path.join('/tmp', 'shija-city-dental.db');
  }
}

const dbPath = resolveDbPath();
export const db = new DatabaseSync(dbPath);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS clinic_info (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    name TEXT NOT NULL,
    short_name TEXT NOT NULL,
    city_label TEXT NOT NULL,
    tagline TEXT NOT NULL DEFAULT '',
    registration_no TEXT NOT NULL DEFAULT '',
    parent_organization TEXT NOT NULL,
    street_address TEXT NOT NULL,
    city_state_country TEXT NOT NULL,
    landmark TEXT NOT NULL,
    opening_hours TEXT NOT NULL,
    sunday_hours TEXT NOT NULL DEFAULT '',
    phone TEXT NOT NULL,
    whatsapp TEXT NOT NULL,
    email TEXT NOT NULL,
    equipped_with_json TEXT NOT NULL DEFAULT '[]'
  );

  CREATE TABLE IF NOT EXISTS dental_services (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    short_description TEXT NOT NULL,
    detailed_description TEXT NOT NULL,
    procedures_json TEXT NOT NULL,
    duration TEXT NOT NULL,
    icon TEXT NOT NULL,
    image_url TEXT,
    featured INTEGER NOT NULL DEFAULT 0,
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS visiting_specialists (
    id TEXT PRIMARY KEY,
    speciality TEXT NOT NULL,
    icon TEXT NOT NULL,
    weekly_day TEXT NOT NULL,
    timings TEXT NOT NULL,
    consultant_name TEXT NOT NULL,
    qualification TEXT NOT NULL,
    parent_department TEXT NOT NULL,
    focus_areas_json TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1,
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS opd_schedule (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    department TEXT NOT NULL,
    team_or_doctor TEXT NOT NULL,
    days TEXT NOT NULL,
    timings TEXT NOT NULL,
    room_or_unit TEXT NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1,
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS doctors (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    qualification TEXT NOT NULL,
    speciality TEXT NOT NULL,
    schedule_summary TEXT NOT NULL,
    experience TEXT NOT NULL,
    languages_json TEXT NOT NULL,
    image_url TEXT NOT NULL,
    bio TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS appointments (
    id TEXT PRIMARY KEY,
    reference_code TEXT NOT NULL UNIQUE,
    type TEXT NOT NULL,
    service_or_speciality TEXT NOT NULL,
    preferred_doctor TEXT NOT NULL,
    preferred_date TEXT NOT NULL,
    preferred_time_slot TEXT NOT NULL,
    patient_name TEXT NOT NULL,
    patient_age TEXT NOT NULL,
    patient_gender TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL,
    notes TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Pending',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS enquiries (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'New',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS admin_auth (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    password_hash TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS seed_meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`);

function ensureClinicInfoColumns() {
  const cols = db.prepare('PRAGMA table_info(clinic_info)').all() as Array<{ name: string }>;
  const existing = new Set(cols.map((c) => c.name));
  const missing: Array<[string, string]> = [
    ['tagline', "TEXT NOT NULL DEFAULT ''"],
    ['registration_no', "TEXT NOT NULL DEFAULT ''"],
    ['sunday_hours', "TEXT NOT NULL DEFAULT ''"],
    ['equipped_with_json', "TEXT NOT NULL DEFAULT '[]'"],
  ];
  for (const [col, def] of missing) {
    if (!existing.has(col)) {
      db.exec(`ALTER TABLE clinic_info ADD COLUMN ${col} ${def}`);
    }
  }
}

ensureClinicInfoColumns();

function insertSeedCatalog(includeAppointments = false) {
  db.prepare(
    `INSERT INTO clinic_info (
      id, name, short_name, city_label, tagline, registration_no, parent_organization,
      street_address, city_state_country, landmark, opening_hours, sunday_hours,
      phone, whatsapp, email, equipped_with_json
    ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    SEED_CLINIC_INFO.name,
    SEED_CLINIC_INFO.shortName,
    SEED_CLINIC_INFO.cityLabel,
    SEED_CLINIC_INFO.tagline ?? '',
    SEED_CLINIC_INFO.registrationNo ?? '',
    SEED_CLINIC_INFO.parentOrganization,
    SEED_CLINIC_INFO.streetAddress,
    SEED_CLINIC_INFO.cityStateCountry,
    SEED_CLINIC_INFO.landmark,
    SEED_CLINIC_INFO.openingHours,
    SEED_CLINIC_INFO.sundayHours ?? '',
    SEED_CLINIC_INFO.phone,
    SEED_CLINIC_INFO.whatsapp,
    SEED_CLINIC_INFO.email,
    JSON.stringify(SEED_CLINIC_INFO.equippedWith ?? [])
  );

  const svcStmt = db.prepare(
    `INSERT INTO dental_services (
      id, title, category, short_description, detailed_description,
      procedures_json, duration, icon, image_url, featured, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  SEED_DENTAL_SERVICES.forEach((s, index) => {
    svcStmt.run(
      s.id,
      s.title,
      s.category,
      s.shortDescription,
      s.detailedDescription,
      JSON.stringify(s.procedures),
      s.duration,
      s.icon,
      s.imageUrl ?? null,
      s.featured ? 1 : 0,
      index
    );
  });

  const specStmt = db.prepare(
    `INSERT INTO visiting_specialists (
      id, speciality, icon, weekly_day, timings, consultant_name,
      qualification, parent_department, focus_areas_json, active, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  SEED_VISITING_SPECIALISTS.forEach((sp, index) => {
    specStmt.run(
      sp.id,
      sp.speciality,
      sp.icon,
      sp.weeklyDay,
      sp.timings,
      sp.consultantName,
      sp.qualification,
      sp.parentDepartment,
      JSON.stringify(sp.focusAreas),
      sp.active ? 1 : 0,
      index
    );
  });

  const opdStmt = db.prepare(
    `INSERT INTO opd_schedule (
      id, title, department, team_or_doctor, days, timings, room_or_unit, is_active, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  SEED_OPD_SCHEDULE.forEach((slot, index) => {
    opdStmt.run(
      slot.id,
      slot.title,
      slot.department,
      slot.teamOrDoctor,
      slot.days,
      slot.timings,
      slot.roomOrUnit,
      slot.isActive ? 1 : 0,
      index
    );
  });

  const docStmt = db.prepare(
    `INSERT INTO doctors (
      id, name, role, qualification, speciality, schedule_summary,
      experience, languages_json, image_url, bio, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  SEED_DOCTORS.forEach((doc, index) => {
    docStmt.run(
      doc.id,
      doc.name,
      doc.role,
      doc.qualification,
      doc.speciality,
      doc.scheduleSummary,
      doc.experience,
      JSON.stringify(doc.languages),
      doc.imageUrl,
      doc.bio,
      index
    );
  });

  if (includeAppointments) {
    const aptStmt = db.prepare(
      `INSERT INTO appointments (
        id, reference_code, type, service_or_speciality, preferred_doctor,
        preferred_date, preferred_time_slot, patient_name, patient_age,
        patient_gender, phone, email, notes, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    SEED_APPOINTMENTS.forEach((a) => {
      aptStmt.run(
        a.id,
        a.referenceCode,
        a.type,
        a.serviceOrSpeciality,
        a.preferredDoctor,
        a.preferredDate,
        a.preferredTimeSlot,
        a.patientName,
        a.patientAge,
        a.patientGender,
        a.phone,
        a.email,
        a.notes,
        a.status,
        a.createdAt
      );
    });
  }
}

function seedCatalogIfEmpty(forceReset = false) {
  if (forceReset) {
    db.exec(`
      DELETE FROM clinic_info;
      DELETE FROM dental_services;
      DELETE FROM visiting_specialists;
      DELETE FROM opd_schedule;
      DELETE FROM doctors;
      DELETE FROM appointments;
      DELETE FROM enquiries;
    `);
    insertSeedCatalog(true);
    db.prepare('INSERT OR REPLACE INTO seed_meta (key, value) VALUES (?, ?)').run(
      'clinic_images_v5',
      new Date().toISOString()
    );
    return;
  }

  const clinicCount = (db.prepare('SELECT COUNT(*) AS cnt FROM clinic_info').get() as { cnt: number }).cnt;
  if (clinicCount === 0) {
    db.prepare(
      `INSERT INTO clinic_info (
        id, name, short_name, city_label, tagline, registration_no, parent_organization,
        street_address, city_state_country, landmark, opening_hours, sunday_hours,
        phone, whatsapp, email, equipped_with_json
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      SEED_CLINIC_INFO.name,
      SEED_CLINIC_INFO.shortName,
      SEED_CLINIC_INFO.cityLabel,
      SEED_CLINIC_INFO.tagline ?? '',
      SEED_CLINIC_INFO.registrationNo ?? '',
      SEED_CLINIC_INFO.parentOrganization,
      SEED_CLINIC_INFO.streetAddress,
      SEED_CLINIC_INFO.cityStateCountry,
      SEED_CLINIC_INFO.landmark,
      SEED_CLINIC_INFO.openingHours,
      SEED_CLINIC_INFO.sundayHours ?? '',
      SEED_CLINIC_INFO.phone,
      SEED_CLINIC_INFO.whatsapp,
      SEED_CLINIC_INFO.email,
      JSON.stringify(SEED_CLINIC_INFO.equippedWith ?? [])
    );
  }

  const servicesCount = (db.prepare('SELECT COUNT(*) AS cnt FROM dental_services').get() as { cnt: number }).cnt;
  if (servicesCount === 0) {
    const stmt = db.prepare(
      `INSERT INTO dental_services (
        id, title, category, short_description, detailed_description,
        procedures_json, duration, icon, image_url, featured, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    SEED_DENTAL_SERVICES.forEach((s, index) => {
      stmt.run(
        s.id,
        s.title,
        s.category,
        s.shortDescription,
        s.detailedDescription,
        JSON.stringify(s.procedures),
        s.duration,
        s.icon,
        s.imageUrl ?? null,
        s.featured ? 1 : 0,
        index
      );
    });
  }

  const specCount = (db.prepare('SELECT COUNT(*) AS cnt FROM visiting_specialists').get() as { cnt: number }).cnt;
  if (specCount === 0) {
    const stmt = db.prepare(
      `INSERT INTO visiting_specialists (
        id, speciality, icon, weekly_day, timings, consultant_name,
        qualification, parent_department, focus_areas_json, active, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    SEED_VISITING_SPECIALISTS.forEach((sp, index) => {
      stmt.run(
        sp.id,
        sp.speciality,
        sp.icon,
        sp.weeklyDay,
        sp.timings,
        sp.consultantName,
        sp.qualification,
        sp.parentDepartment,
        JSON.stringify(sp.focusAreas),
        sp.active ? 1 : 0,
        index
      );
    });
  }

  const opdCount = (db.prepare('SELECT COUNT(*) AS cnt FROM opd_schedule').get() as { cnt: number }).cnt;
  if (opdCount === 0) {
    const stmt = db.prepare(
      `INSERT INTO opd_schedule (
        id, title, department, team_or_doctor, days, timings, room_or_unit, is_active, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    SEED_OPD_SCHEDULE.forEach((slot, index) => {
      stmt.run(
        slot.id,
        slot.title,
        slot.department,
        slot.teamOrDoctor,
        slot.days,
        slot.timings,
        slot.roomOrUnit,
        slot.isActive ? 1 : 0,
        index
      );
    });
  }

  const docsCount = (db.prepare('SELECT COUNT(*) AS cnt FROM doctors').get() as { cnt: number }).cnt;
  if (docsCount === 0) {
    const stmt = db.prepare(
      `INSERT INTO doctors (
        id, name, role, qualification, speciality, schedule_summary,
        experience, languages_json, image_url, bio, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    SEED_DOCTORS.forEach((doc, index) => {
      stmt.run(
        doc.id,
        doc.name,
        doc.role,
        doc.qualification,
        doc.speciality,
        doc.scheduleSummary,
        doc.experience,
        JSON.stringify(doc.languages),
        doc.imageUrl,
        doc.bio,
        index
      );
    });
  }

  const aptCount = (db.prepare('SELECT COUNT(*) AS cnt FROM appointments').get() as { cnt: number }).cnt;
  if (aptCount === 0 && !forceReset) {
    const stmt = db.prepare(
      `INSERT INTO appointments (
        id, reference_code, type, service_or_speciality, preferred_doctor,
        preferred_date, preferred_time_slot, patient_name, patient_age,
        patient_gender, phone, email, notes, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    SEED_APPOINTMENTS.forEach((a) => {
      stmt.run(
        a.id,
        a.referenceCode,
        a.type,
        a.serviceOrSpeciality,
        a.preferredDoctor,
        a.preferredDate,
        a.preferredTimeSlot,
        a.patientName,
        a.patientAge,
        a.patientGender,
        a.phone,
        a.email,
        a.notes,
        a.status,
        a.createdAt
      );
    });
  }
  const synced = db.prepare('SELECT value FROM seed_meta WHERE key = ?').get('clinic_images_v5') as
    | { value: string }
    | undefined;
  if (!synced) {
    db.exec(`
      DELETE FROM clinic_info;
      DELETE FROM dental_services;
      DELETE FROM visiting_specialists;
      DELETE FROM opd_schedule;
      DELETE FROM doctors;
    `);
    db.prepare("DELETE FROM appointments WHERE id = 'apt-2' AND preferred_doctor = ?").run(
      'Dr. R. K. Sanatomba Singh'
    );
    insertSeedCatalog(false);
    db.prepare('INSERT OR REPLACE INTO seed_meta (key, value) VALUES (?, ?)').run(
      'clinic_images_v5',
      new Date().toISOString()
    );
  }

  const brandSynced = db.prepare('SELECT value FROM seed_meta WHERE key = ?').get('brand_shijacity_v1') as
    | { value: string }
    | undefined;
  if (!brandSynced) {
    db.prepare("UPDATE clinic_info SET short_name = ? WHERE id = 1 AND short_name = ?").run(
      'ShijaCity Dental Hospital',
      'Shija City Dental'
    );
    db.prepare('INSERT OR REPLACE INTO seed_meta (key, value) VALUES (?, ?)').run(
      'brand_shijacity_v1',
      new Date().toISOString()
    );
  }
}

seedCatalogIfEmpty(false);

export function resetAllData(): void {
  seedCatalogIfEmpty(true);
}

export function getClinicInfo(): ClinicInfo {
  const row = db.prepare('SELECT * FROM clinic_info WHERE id = 1').get() as Record<string, string>;
  let equippedWith: string[] = SEED_CLINIC_INFO.equippedWith ?? [];
  if (row.equipped_with_json) {
    try {
      const parsed = JSON.parse(row.equipped_with_json);
      if (Array.isArray(parsed) && parsed.length > 0) {
        equippedWith = parsed.map((item) => String(item));
      }
    } catch {
      // Keep default equipment list
    }
  }
  return {
    name: row.name,
    shortName: row.short_name,
    cityLabel: row.city_label,
    tagline: row.tagline || SEED_CLINIC_INFO.tagline,
    registrationNo: row.registration_no || SEED_CLINIC_INFO.registrationNo,
    parentOrganization: row.parent_organization,
    streetAddress: row.street_address,
    cityStateCountry: row.city_state_country,
    landmark: row.landmark,
    openingHours: row.opening_hours,
    sundayHours: row.sunday_hours || SEED_CLINIC_INFO.sundayHours,
    phone: row.phone,
    whatsapp: row.whatsapp,
    email: row.email,
    equippedWith,
  };
}

export function updateClinicInfo(info: ClinicInfo): ClinicInfo {
  db.prepare(
    `UPDATE clinic_info SET
      name = ?, short_name = ?, city_label = ?, tagline = ?, registration_no = ?,
      parent_organization = ?, street_address = ?, city_state_country = ?, landmark = ?,
      opening_hours = ?, sunday_hours = ?, phone = ?, whatsapp = ?, email = ?, equipped_with_json = ?
     WHERE id = 1`
  ).run(
    info.name,
    info.shortName,
    info.cityLabel,
    info.tagline ?? '',
    info.registrationNo ?? '',
    info.parentOrganization,
    info.streetAddress,
    info.cityStateCountry,
    info.landmark,
    info.openingHours,
    info.sundayHours ?? '',
    info.phone,
    info.whatsapp,
    info.email,
    JSON.stringify(info.equippedWith ?? SEED_CLINIC_INFO.equippedWith ?? [])
  );
  return getClinicInfo();
}

export function listDentalServices(): DentalService[] {
  const rows = db.prepare('SELECT * FROM dental_services ORDER BY sort_order ASC, title ASC').all() as Array<
    Record<string, unknown>
  >;
  return rows.map((r) => ({
    id: String(r.id),
    title: String(r.title),
    category: String(r.category) as DentalService['category'],
    shortDescription: String(r.short_description),
    detailedDescription: String(r.detailed_description),
    procedures: JSON.parse(String(r.procedures_json)) as string[],
    duration: String(r.duration),
    icon: String(r.icon),
    imageUrl: r.image_url ? String(r.image_url) : undefined,
    featured: Number(r.featured) === 1,
  }));
}

export function upsertDentalService(service: DentalService): DentalService {
  const existing = db.prepare('SELECT sort_order FROM dental_services WHERE id = ?').get(service.id) as
    | { sort_order: number }
    | undefined;
  const sortOrder =
    existing?.sort_order ??
    ((db.prepare('SELECT COALESCE(MAX(sort_order), 0) + 1 AS next_order FROM dental_services').get() as {
      next_order: number;
    }).next_order);

  db.prepare(
    `INSERT INTO dental_services (
      id, title, category, short_description, detailed_description,
      procedures_json, duration, icon, image_url, featured, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      title = excluded.title,
      category = excluded.category,
      short_description = excluded.short_description,
      detailed_description = excluded.detailed_description,
      procedures_json = excluded.procedures_json,
      duration = excluded.duration,
      icon = excluded.icon,
      image_url = excluded.image_url,
      featured = excluded.featured`
  ).run(
    service.id,
    service.title,
    service.category,
    service.shortDescription,
    service.detailedDescription,
    JSON.stringify(service.procedures),
    service.duration,
    service.icon,
    service.imageUrl ?? null,
    service.featured ? 1 : 0,
    sortOrder
  );
  return service;
}

export function deleteDentalService(id: string): boolean {
  const res = db.prepare('DELETE FROM dental_services WHERE id = ?').run(id);
  return Number(res.changes) > 0;
}

export function listVisitingSpecialists(): VisitingSpeciality[] {
  const rows = db.prepare('SELECT * FROM visiting_specialists ORDER BY sort_order ASC, speciality ASC').all() as Array<
    Record<string, unknown>
  >;
  return rows.map((r) => ({
    id: String(r.id),
    speciality: String(r.speciality),
    icon: String(r.icon),
    weeklyDay: String(r.weekly_day),
    timings: String(r.timings),
    consultantName: String(r.consultant_name),
    qualification: String(r.qualification),
    parentDepartment: String(r.parent_department),
    focusAreas: JSON.parse(String(r.focus_areas_json)) as string[],
    active: Number(r.active) === 1,
  }));
}

export function upsertVisitingSpeciality(spec: VisitingSpeciality): VisitingSpeciality {
  const existing = db.prepare('SELECT sort_order FROM visiting_specialists WHERE id = ?').get(spec.id) as
    | { sort_order: number }
    | undefined;
  const sortOrder =
    existing?.sort_order ??
    ((db.prepare('SELECT COALESCE(MAX(sort_order), 0) + 1 AS next_order FROM visiting_specialists').get() as {
      next_order: number;
    }).next_order);

  db.prepare(
    `INSERT INTO visiting_specialists (
      id, speciality, icon, weekly_day, timings, consultant_name,
      qualification, parent_department, focus_areas_json, active, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      speciality = excluded.speciality,
      icon = excluded.icon,
      weekly_day = excluded.weekly_day,
      timings = excluded.timings,
      consultant_name = excluded.consultant_name,
      qualification = excluded.qualification,
      parent_department = excluded.parent_department,
      focus_areas_json = excluded.focus_areas_json,
      active = excluded.active`
  ).run(
    spec.id,
    spec.speciality,
    spec.icon,
    spec.weeklyDay,
    spec.timings,
    spec.consultantName,
    spec.qualification,
    spec.parentDepartment,
    JSON.stringify(spec.focusAreas),
    spec.active ? 1 : 0,
    sortOrder
  );
  return spec;
}

export function deleteVisitingSpeciality(id: string): boolean {
  const res = db.prepare('DELETE FROM visiting_specialists WHERE id = ?').run(id);
  return Number(res.changes) > 0;
}

export function listOpdSchedule(): OpdScheduleSlot[] {
  const rows = db.prepare('SELECT * FROM opd_schedule ORDER BY sort_order ASC, title ASC').all() as Array<
    Record<string, unknown>
  >;
  return rows.map((r) => ({
    id: String(r.id),
    title: String(r.title),
    department: String(r.department) as OpdScheduleSlot['department'],
    teamOrDoctor: String(r.team_or_doctor),
    days: String(r.days),
    timings: String(r.timings),
    roomOrUnit: String(r.room_or_unit),
    isActive: Number(r.is_active) === 1,
  }));
}

export function upsertOpdSlot(slot: OpdScheduleSlot): OpdScheduleSlot {
  const existing = db.prepare('SELECT sort_order FROM opd_schedule WHERE id = ?').get(slot.id) as
    | { sort_order: number }
    | undefined;
  const sortOrder =
    existing?.sort_order ??
    ((db.prepare('SELECT COALESCE(MAX(sort_order), 0) + 1 AS next_order FROM opd_schedule').get() as {
      next_order: number;
    }).next_order);

  db.prepare(
    `INSERT INTO opd_schedule (
      id, title, department, team_or_doctor, days, timings, room_or_unit, is_active, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      title = excluded.title,
      department = excluded.department,
      team_or_doctor = excluded.team_or_doctor,
      days = excluded.days,
      timings = excluded.timings,
      room_or_unit = excluded.room_or_unit,
      is_active = excluded.is_active`
  ).run(
    slot.id,
    slot.title,
    slot.department,
    slot.teamOrDoctor,
    slot.days,
    slot.timings,
    slot.roomOrUnit,
    slot.isActive ? 1 : 0,
    sortOrder
  );
  return slot;
}

export function deleteOpdSlot(id: string): boolean {
  const res = db.prepare('DELETE FROM opd_schedule WHERE id = ?').run(id);
  return Number(res.changes) > 0;
}

export function listDoctors(): DoctorProfile[] {
  const rows = db.prepare('SELECT * FROM doctors ORDER BY sort_order ASC, name ASC').all() as Array<
    Record<string, unknown>
  >;
  return rows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    role: String(r.role) as DoctorProfile['role'],
    qualification: String(r.qualification),
    speciality: String(r.speciality),
    scheduleSummary: String(r.schedule_summary),
    experience: String(r.experience),
    languages: JSON.parse(String(r.languages_json)) as string[],
    imageUrl: String(r.image_url),
    bio: String(r.bio),
  }));
}

export function upsertDoctor(doc: DoctorProfile): DoctorProfile {
  const existing = db.prepare('SELECT sort_order FROM doctors WHERE id = ?').get(doc.id) as
    | { sort_order: number }
    | undefined;
  const sortOrder =
    existing?.sort_order ??
    ((db.prepare('SELECT COALESCE(MAX(sort_order), 0) + 1 AS next_order FROM doctors').get() as {
      next_order: number;
    }).next_order);

  db.prepare(
    `INSERT INTO doctors (
      id, name, role, qualification, speciality, schedule_summary,
      experience, languages_json, image_url, bio, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      role = excluded.role,
      qualification = excluded.qualification,
      speciality = excluded.speciality,
      schedule_summary = excluded.schedule_summary,
      experience = excluded.experience,
      languages_json = excluded.languages_json,
      image_url = excluded.image_url,
      bio = excluded.bio`
  ).run(
    doc.id,
    doc.name,
    doc.role,
    doc.qualification,
    doc.speciality,
    doc.scheduleSummary,
    doc.experience,
    JSON.stringify(doc.languages),
    doc.imageUrl,
    doc.bio,
    sortOrder
  );
  return doc;
}

export function deleteDoctor(id: string): boolean {
  const res = db.prepare('DELETE FROM doctors WHERE id = ?').run(id);
  return Number(res.changes) > 0;
}

function mapAppointmentRow(r: Record<string, unknown>): AppointmentRequest {
  return {
    id: String(r.id),
    referenceCode: String(r.reference_code),
    type: String(r.type) as AppointmentRequest['type'],
    serviceOrSpeciality: String(r.service_or_speciality),
    preferredDoctor: String(r.preferred_doctor),
    preferredDate: String(r.preferred_date),
    preferredTimeSlot: String(r.preferred_time_slot),
    patientName: String(r.patient_name),
    patientAge: String(r.patient_age),
    patientGender: String(r.patient_gender) as AppointmentRequest['patientGender'],
    phone: String(r.phone),
    email: String(r.email),
    notes: String(r.notes),
    status: String(r.status) as AppointmentStatus,
    createdAt: String(r.created_at),
  };
}

export function listAppointments(): AppointmentRequest[] {
  const rows = db.prepare('SELECT * FROM appointments ORDER BY created_at DESC').all() as Array<
    Record<string, unknown>
  >;
  return rows.map(mapAppointmentRow);
}

export function createAppointment(apt: AppointmentRequest): AppointmentRequest {
  db.prepare(
    `INSERT INTO appointments (
      id, reference_code, type, service_or_speciality, preferred_doctor,
      preferred_date, preferred_time_slot, patient_name, patient_age,
      patient_gender, phone, email, notes, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    apt.id,
    apt.referenceCode,
    apt.type,
    apt.serviceOrSpeciality,
    apt.preferredDoctor,
    apt.preferredDate,
    apt.preferredTimeSlot,
    apt.patientName,
    apt.patientAge,
    apt.patientGender,
    apt.phone,
    apt.email,
    apt.notes,
    apt.status,
    apt.createdAt
  );
  return apt;
}

export function updateAppointmentStatus(id: string, status: AppointmentStatus): AppointmentRequest | null {
  const res = db.prepare('UPDATE appointments SET status = ? WHERE id = ?').run(status, id);
  if (Number(res.changes) === 0) return null;
  const row = db.prepare('SELECT * FROM appointments WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  return row ? mapAppointmentRow(row) : null;
}

export function deleteAppointment(id: string): boolean {
  const res = db.prepare('DELETE FROM appointments WHERE id = ?').run(id);
  return Number(res.changes) > 0;
}

export function lookupAppointmentByRefAndPhone(refCode: string, phoneLast4: string): AppointmentRequest | null {
  const row = db.prepare('SELECT * FROM appointments WHERE UPPER(reference_code) = UPPER(?)').get(refCode.trim()) as
    | Record<string, unknown>
    | undefined;
  if (!row) return null;
  const storedDigits = String(row.phone).replace(/[^\d]/g, '');
  if (!storedDigits.endsWith(phoneLast4.trim())) {
    return null;
  }
  return mapAppointmentRow(row);
}

export function listEnquiries(): EnquiryMessage[] {
  const rows = db.prepare('SELECT * FROM enquiries ORDER BY created_at DESC').all() as Array<
    Record<string, unknown>
  >;
  return rows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    phone: String(r.phone),
    email: String(r.email),
    subject: String(r.subject),
    message: String(r.message),
    status: (r.status ? String(r.status) : 'New') as 'New' | 'Reviewed',
    createdAt: String(r.created_at),
  }));
}

export function createEnquiry(enq: EnquiryMessage): EnquiryMessage {
  db.prepare(
    `INSERT INTO enquiries (id, name, phone, email, subject, message, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(enq.id, enq.name, enq.phone, enq.email, enq.subject, enq.message, enq.status ?? 'New', enq.createdAt);
  return enq;
}

export function updateEnquiryStatus(id: string, status: 'New' | 'Reviewed'): boolean {
  const res = db.prepare('UPDATE enquiries SET status = ? WHERE id = ?').run(status, id);
  return Number(res.changes) > 0;
}

export function getAdminPasswordHash(): string | null {
  const row = db.prepare('SELECT password_hash FROM admin_auth WHERE id = 1').get() as
    | { password_hash: string }
    | undefined;
  return row?.password_hash ?? null;
}

export function setAdminPasswordHashIfUnset(passwordHash: string): boolean {
  const existing = getAdminPasswordHash();
  if (existing) return false;
  db.prepare('INSERT INTO admin_auth (id, password_hash, updated_at) VALUES (1, ?, ?)').run(
    passwordHash,
    new Date().toISOString()
  );
  return true;
}
