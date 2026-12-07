import type {
  AppointmentRequest,
  AppointmentStatus,
  ClinicInfo,
  DentalService,
  DoctorProfile,
  EnquiryMessage,
  OpdScheduleSlot,
  VisitingSpeciality,
} from '../types/clinic';

export interface PublicClinicData {
  clinicInfo: ClinicInfo;
  dentalServices: DentalService[];
  visitingSpecialists: VisitingSpeciality[];
  opdSchedule: OpdScheduleSlot[];
  doctors: DoctorProfile[];
}

export interface AdminDashboardData extends PublicClinicData {
  appointments: AppointmentRequest[];
  enquiries: EnquiryMessage[];
}

export interface AdminAuthStatus {
  authenticated: boolean;
  mode: 'env' | 'claimed' | 'unclaimed';
}

async function parseJsonOrThrow<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

function authHeaders(token: string | null): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export async function fetchPublicClinicData(): Promise<PublicClinicData> {
  const res = await fetch('/api/public/clinic-data');
  return parseJsonOrThrow<PublicClinicData>(res);
}

export async function submitAppointmentRequest(
  payload: Omit<AppointmentRequest, 'id' | 'referenceCode' | 'status' | 'createdAt'>
): Promise<AppointmentRequest> {
  const res = await fetch('/api/appointments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonOrThrow<{ appointment: AppointmentRequest }>(res);
  return data.appointment;
}

export async function lookupAppointmentStatus(
  ref: string,
  phoneLast4: string
): Promise<Pick<
  AppointmentRequest,
  | 'referenceCode'
  | 'type'
  | 'serviceOrSpeciality'
  | 'preferredDoctor'
  | 'preferredDate'
  | 'preferredTimeSlot'
  | 'patientName'
  | 'status'
>> {
  const params = new URLSearchParams({ ref: ref.trim(), phoneLast4: phoneLast4.trim() });
  const res = await fetch(`/api/appointments/lookup?${params.toString()}`);
  const data = await parseJsonOrThrow<{
    appointment: Pick<
      AppointmentRequest,
      | 'referenceCode'
      | 'type'
      | 'serviceOrSpeciality'
      | 'preferredDoctor'
      | 'preferredDate'
      | 'preferredTimeSlot'
      | 'patientName'
      | 'status'
    >;
  }>(res);
  return data.appointment;
}

export async function submitEnquiryMessage(
  payload: Omit<EnquiryMessage, 'id' | 'createdAt' | 'status'>
): Promise<EnquiryMessage> {
  const res = await fetch('/api/enquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonOrThrow<{ enquiry: EnquiryMessage }>(res);
  return data.enquiry;
}

export async function fetchAdminAuthStatus(token: string | null): Promise<AdminAuthStatus> {
  const res = await fetch('/api/admin/auth-status', {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  return parseJsonOrThrow<AdminAuthStatus>(res);
}

export async function setupAdminPassword(password: string): Promise<{ token: string; mode: 'claimed' }> {
  const res = await fetch('/api/admin/setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  return parseJsonOrThrow<{ token: string; mode: 'claimed' }>(res);
}

export async function loginAdmin(password: string): Promise<{ token: string; mode: AdminAuthStatus['mode'] }> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  return parseJsonOrThrow<{ token: string; mode: AdminAuthStatus['mode'] }>(res);
}

export async function fetchAdminDashboard(token: string): Promise<AdminDashboardData> {
  const res = await fetch('/api/admin/dashboard', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseJsonOrThrow<AdminDashboardData>(res);
}

export async function patchAppointmentStatus(
  token: string,
  id: string,
  status: AppointmentStatus
): Promise<AppointmentRequest> {
  const res = await fetch(`/api/admin/appointments/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify({ status }),
  });
  const data = await parseJsonOrThrow<{ appointment: AppointmentRequest }>(res);
  return data.appointment;
}

export async function removeAppointment(token: string, id: string): Promise<void> {
  const res = await fetch(`/api/admin/appointments/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  await parseJsonOrThrow<{ ok: boolean }>(res);
}

export async function patchEnquiryStatus(
  token: string,
  id: string,
  status: 'New' | 'Reviewed'
): Promise<void> {
  const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify({ status }),
  });
  await parseJsonOrThrow<{ ok: boolean }>(res);
}

export async function saveClinicInfo(token: string, info: ClinicInfo): Promise<ClinicInfo> {
  const res = await fetch('/api/admin/clinic', {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(info),
  });
  const data = await parseJsonOrThrow<{ clinicInfo: ClinicInfo }>(res);
  return data.clinicInfo;
}

export async function saveOpdSlot(token: string, slot: OpdScheduleSlot): Promise<OpdScheduleSlot> {
  const res = await fetch(`/api/admin/schedule/${encodeURIComponent(slot.id)}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(slot),
  });
  const data = await parseJsonOrThrow<{ slot: OpdScheduleSlot }>(res);
  return data.slot;
}

export async function createOpdSlot(
  token: string,
  slot: Omit<OpdScheduleSlot, 'id' | 'isActive'>
): Promise<OpdScheduleSlot> {
  const res = await fetch('/api/admin/schedule', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(slot),
  });
  const data = await parseJsonOrThrow<{ slot: OpdScheduleSlot }>(res);
  return data.slot;
}

export async function removeOpdSlot(token: string, id: string): Promise<void> {
  const res = await fetch(`/api/admin/schedule/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  await parseJsonOrThrow<{ ok: boolean }>(res);
}

export async function saveVisitingSpeciality(
  token: string,
  spec: VisitingSpeciality
): Promise<VisitingSpeciality> {
  const res = await fetch(`/api/admin/specialists/${encodeURIComponent(spec.id)}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(spec),
  });
  const data = await parseJsonOrThrow<{ specialist: VisitingSpeciality }>(res);
  return data.specialist;
}

export async function saveDentalService(token: string, service: DentalService): Promise<DentalService> {
  const res = await fetch(`/api/admin/services/${encodeURIComponent(service.id)}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(service),
  });
  const data = await parseJsonOrThrow<{ service: DentalService }>(res);
  return data.service;
}

export async function saveDoctor(token: string, doctor: DoctorProfile): Promise<DoctorProfile> {
  const res = await fetch(`/api/admin/doctors/${encodeURIComponent(doctor.id)}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(doctor),
  });
  const data = await parseJsonOrThrow<{ doctor: DoctorProfile }>(res);
  return data.doctor;
}

export async function createDoctor(
  token: string,
  doctor: Omit<DoctorProfile, 'id'>
): Promise<DoctorProfile> {
  const res = await fetch('/api/admin/doctors', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(doctor),
  });
  const data = await parseJsonOrThrow<{ doctor: DoctorProfile }>(res);
  return data.doctor;
}

export async function removeDoctor(token: string, id: string): Promise<void> {
  const res = await fetch(`/api/admin/doctors/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  await parseJsonOrThrow<{ ok: boolean }>(res);
}

export async function resetBackendData(token: string): Promise<AdminDashboardData> {
  const res = await fetch('/api/admin/reset', {
    method: 'POST',
    headers: authHeaders(token),
  });
  return parseJsonOrThrow<AdminDashboardData>(res);
}
