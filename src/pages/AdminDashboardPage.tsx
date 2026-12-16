import { FormEvent, useEffect, useState } from 'react';
import {
  createDoctor,
  createOpdSlot,
  fetchAdminAuthStatus,
  fetchAdminDashboard,
  loginAdmin,
  patchAppointmentStatus,
  patchEnquiryStatus,
  removeAppointment,
  removeDoctor,
  removeOpdSlot,
  resetBackendData,
  saveClinicInfo,
  saveDentalService,
  saveDoctor,
  saveOpdSlot,
  saveVisitingSpeciality,
  setupAdminPassword,
} from '../api/clinicApi';
import { STITCH_IMAGES } from '../data/clinicData';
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

interface AdminDashboardPageProps {
  adminToken: string | null;
  onSetAdminToken: (token: string | null) => void;
  onPublicDataRefresh: () => Promise<void>;
}

type AdminTab = 'appointments' | 'schedule' | 'specialists' | 'doctors-services' | 'clinic';

export function AdminDashboardPage({
  adminToken,
  onSetAdminToken,
  onPublicDataRefresh,
}: AdminDashboardPageProps) {
  const [authMode, setAuthMode] = useState<'env' | 'claimed' | 'unclaimed' | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('appointments');
  const [statusFilter, setStatusFilter] = useState<'All' | AppointmentStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [clinicDraft, setClinicDraft] = useState<ClinicInfo | null>(null);
  const [appointments, setAppointments] = useState<AppointmentRequest[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryMessage[]>([]);
  const [opdSchedule, setOpdSchedule] = useState<OpdScheduleSlot[]>([]);
  const [visitingSpecialists, setVisitingSpecialists] = useState<VisitingSpeciality[]>([]);
  const [dentalServices, setDentalServices] = useState<DentalService[]>([]);
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);

  // New OPD slot draft
  const [newSlotTitle, setNewSlotTitle] = useState('');
  const [newSlotDept, setNewSlotDept] = useState<OpdScheduleSlot['department']>('Visiting Specialist OPD');
  const [newSlotDoctor, setNewSlotDoctor] = useState('');
  const [newSlotDays, setNewSlotDays] = useState('');
  const [newSlotTimings, setNewSlotTimings] = useState('');

  // New doctor draft
  const [newDocName, setNewDocName] = useState('');
  const [newDocRole, setNewDocRole] = useState<DoctorProfile['role']>('Dental Team');
  const [newDocQual, setNewDocQual] = useState('');
  const [newDocSpec, setNewDocSpec] = useState('');
  const [newDocSchedule, setNewDocSchedule] = useState('');

  const notifySaved = (msg: string) => {
    setActionError(null);
    setSavedNotice(msg);
    setTimeout(() => setSavedNotice(null), 3500);
  };

  const loadDashboard = async (token: string) => {
    setDashboardLoading(true);
    setActionError(null);
    try {
      const data = await fetchAdminDashboard(token);
      setClinicDraft(data.clinicInfo);
      setAppointments(data.appointments);
      setEnquiries(data.enquiries);
      setOpdSchedule(data.opdSchedule);
      setVisitingSpecialists(data.visitingSpecialists);
      setDentalServices(data.dentalServices);
      setDoctors(data.doctors);
    } catch (err) {
      if (err instanceof Error && err.message.toLowerCase().includes('authentication')) {
        onSetAdminToken(null);
      }
      setActionError(err instanceof Error ? err.message : 'Failed to load dashboard data.');
    } finally {
      setDashboardLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    const init = async () => {
      setAuthLoading(true);
      try {
        const status = await fetchAdminAuthStatus(adminToken);
        if (!active) return;
        setAuthMode(status.mode);
        if (status.authenticated && adminToken) {
          await loadDashboard(adminToken);
        } else if (adminToken && !status.authenticated) {
          onSetAdminToken(null);
        }
      } catch (err) {
        if (!active) return;
        setAuthError(err instanceof Error ? err.message : 'Unable to reach clinic server.');
      } finally {
        if (active) setAuthLoading(false);
      }
    };
    init();
    return () => {
      active = false;
    };
  }, [adminToken]);

  const handleSetupSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (passwordInput.length < 8) {
      setAuthError('Password must be at least 8 characters long.');
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await setupAdminPassword(passwordInput);
      setPasswordInput('');
      setConfirmPasswordInput('');
      setAuthMode(res.mode);
      onSetAdminToken(res.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Failed to set up admin password.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!passwordInput) {
      setAuthError('Enter your admin password.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await loginAdmin(passwordInput);
      setPasswordInput('');
      setAuthMode(res.mode);
      onSetAdminToken(res.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Invalid password.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="max-w-xl mx-auto px-5 sm:px-8 py-16 text-center">
        <p className="font-body text-body-md text-light-on-surface-variant">Checking clinic portal access...</p>
      </div>
    );
  }

  // Unauthenticated gate (first-run setup OR login)
  if (!adminToken) {
    const isUnclaimed = authMode === 'unclaimed';
    return (
      <div className="max-w-md mx-auto px-5 sm:px-8 py-14 lg:py-20">
        <div className="p-6 sm:p-8 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                admin_panel_settings
              </span>
            </div>
            <div>
              <p className="font-label text-label-sm text-light-secondary uppercase tracking-wider">
                Clinic Management Portal
              </p>
              <h1 className="font-headline text-title-lg text-muted-burgundy">
                {isUnclaimed ? 'Set Up Admin Password' : 'Admin Sign In'}
              </h1>
            </div>
          </div>

          <p className="font-body text-body-sm text-light-on-surface-variant">
            {isUnclaimed
              ? 'First-run setup: create an administrator password (minimum 8 characters) to lock and manage appointments, OPD schedules, doctors, and clinic settings.'
              : 'Sign in with your clinic administrator password to manage appointments, enquiries, and OPD timetables.'}
          </p>

          <form onSubmit={isUnclaimed ? handleSetupSubmit : handleLoginSubmit} className="flex flex-col gap-4">
            <div>
              <label htmlFor="admin-password" className="block font-label text-label-sm text-muted-burgundy mb-1.5">
                {isUnclaimed ? 'Choose Admin Password' : 'Admin Password'}
              </label>
              <input
                id="admin-password"
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Enter password"
                required
                className="w-full px-3.5 py-2.5 rounded-md bg-light-surface border border-light-outline-variant font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
              />
            </div>

            {isUnclaimed && (
              <div>
                <label
                  htmlFor="admin-password-confirm"
                  className="block font-label text-label-sm text-muted-burgundy mb-1.5"
                >
                  Confirm Password
                </label>
                <input
                  id="admin-password-confirm"
                  type="password"
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  placeholder="Re-enter password"
                  required
                  className="w-full px-3.5 py-2.5 rounded-md bg-light-surface border border-light-outline-variant font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                />
              </div>
            )}

            {authError && (
              <p role="alert" className="font-body text-body-sm text-light-error">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authSubmitting}
              className="w-full py-2.5 px-4 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60 transition-colors"
            >
              {authSubmitting
                ? 'Verifying...'
                : isUnclaimed
                  ? 'Save Password & Enter Portal'
                  : 'Sign In to Dashboard'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const filteredAppointments = appointments.filter((a) => {
    const matchesStatus = statusFilter === 'All' || a.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      a.patientName.toLowerCase().includes(q) ||
      a.referenceCode.toLowerCase().includes(q) ||
      a.phone.toLowerCase().includes(q) ||
      a.serviceOrSpeciality.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-12 flex flex-col gap-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="font-label text-label-sm text-light-secondary uppercase tracking-wider">
            Clinic Operations Portal
          </span>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-muted-burgundy mt-1">
            IT / Admin Dashboard
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            All edits persist to the server database and immediately update public clinic pages.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
          <button
            type="button"
            onClick={async () => {
              try {
                const reset = await resetBackendData(adminToken);
                setClinicDraft(reset.clinicInfo);
                setAppointments(reset.appointments);
                setEnquiries(reset.enquiries);
                setOpdSchedule(reset.opdSchedule);
                setVisitingSpecialists(reset.visitingSpecialists);
                setDentalServices(reset.dentalServices);
                setDoctors(reset.doctors);
                await onPublicDataRefresh();
                notifySaved('Clinic dataset restored to defaults.');
              } catch (err) {
                setActionError(err instanceof Error ? err.message : 'Reset failed.');
              }
            }}
            className="px-4 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:text-light-error font-label text-label-sm"
          >
            Reset Sample Data
          </button>

          <button
            type="button"
            onClick={() => onSetAdminToken(null)}
            className="px-4 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-primary hover:bg-light-surface font-label text-label-sm"
          >
            Sign Out
          </button>
        </div>
      </div>

      {savedNotice && (
        <div
          role="status"
          className="p-3.5 rounded-lg bg-success/10 border border-success/30 text-success font-body text-body-sm flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            check_circle
          </span>
          <span>{savedNotice}</span>
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="p-3.5 rounded-lg bg-light-error-container text-light-on-error-container font-body text-body-sm flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            error
          </span>
          <span>{actionError}</span>
        </div>
      )}

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant">
          <p className="font-label text-label-sm text-light-on-surface-variant">Total Appointments</p>
          <p className="font-headline text-headline-md text-muted-burgundy tabular-nums mt-1">{appointments.length}</p>
        </div>
        <div className="p-5 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant">
          <p className="font-label text-label-sm text-light-on-surface-variant">Pending Confirmation</p>
          <p className="font-headline text-headline-md text-warning tabular-nums mt-1">
            {appointments.filter((a) => a.status === 'Pending').length}
          </p>
        </div>
        <div className="p-5 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant">
          <p className="font-label text-label-sm text-light-on-surface-variant">Active OPD Sessions</p>
          <p className="font-headline text-headline-md text-light-primary tabular-nums mt-1">
            {opdSchedule.filter((s) => s.isActive).length}
          </p>
        </div>
        <div className="p-5 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant">
          <p className="font-label text-label-sm text-light-on-surface-variant">Patient Enquiries</p>
          <p className="font-headline text-headline-md text-light-secondary tabular-nums mt-1">{enquiries.length}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 p-1.5 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant self-start">
        {(
          [
            { id: 'appointments', label: 'Appointments & Enquiries' },
            { id: 'schedule', label: 'OPD Timetable' },
            { id: 'specialists', label: 'Specialist Clinics' },
            { id: 'doctors-services', label: 'Doctors & Services' },
            { id: 'clinic', label: 'Clinic Details' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-md font-label text-label-sm transition-colors whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface-variant hover:text-light-primary'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {dashboardLoading && (
        <p className="font-body text-body-md text-light-on-surface-variant">Loading clinic records...</p>
      )}

      {/* Tab 1: Appointments & Enquiries */}
      {!dashboardLoading && activeTab === 'appointments' && (
        <div className="flex flex-col gap-8">
          <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
            <div className="p-5 border-b border-light-outline-variant flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <h2 className="font-headline text-title-lg text-muted-burgundy">OPD Appointment Queue</h2>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search patient, ref ID, phone..."
                  aria-label="Search appointments"
                  className="px-3 py-1.5 rounded-md bg-light-surface border border-light-outline-variant font-body text-body-sm text-light-on-surface"
                />
                <div className="flex flex-wrap gap-1.5">
                  {(['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setStatusFilter(status)}
                      className={`px-3 py-1.5 rounded-md font-label text-label-sm ${
                        statusFilter === status
                          ? 'bg-light-secondary text-light-on-secondary'
                          : 'bg-light-surface-container-low text-light-on-surface-variant'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                    <th className="py-3 px-4 font-label text-label-sm text-muted-burgundy">Ref ID</th>
                    <th className="py-3 px-4 font-label text-label-sm text-muted-burgundy">Patient</th>
                    <th className="py-3 px-4 font-label text-label-sm text-muted-burgundy">Department &amp; Doctor</th>
                    <th className="py-3 px-4 font-label text-label-sm text-muted-burgundy">Date &amp; Slot</th>
                    <th className="py-3 px-4 font-label text-label-sm text-muted-burgundy">Status</th>
                    <th className="py-3 px-4 font-label text-label-sm text-muted-burgundy text-right">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {filteredAppointments.map((apt) => (
                    <tr key={apt.id}>
                      <td className="py-3.5 px-4 font-mono text-mono-sm text-light-primary tabular-nums whitespace-nowrap">
                        {apt.referenceCode}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-title text-title-md text-muted-burgundy">{apt.patientName}</p>
                        <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">{apt.phone}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-body text-body-md text-light-on-surface">{apt.serviceOrSpeciality}</p>
                        <p className="font-body text-body-sm text-light-on-surface-variant">{apt.preferredDoctor}</p>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-mono-sm text-light-on-surface tabular-nums whitespace-nowrap">
                        {apt.preferredDate}
                        <br />
                        <span className="text-light-on-surface-variant">{apt.preferredTimeSlot}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          aria-label={`Status for ${apt.patientName}`}
                          value={apt.status}
                          onChange={async (e) => {
                            const nextStatus = e.target.value as AppointmentStatus;
                            try {
                              const updated = await patchAppointmentStatus(adminToken, apt.id, nextStatus);
                              setAppointments((prev) =>
                                prev.map((item) => (item.id === updated.id ? updated : item))
                              );
                              notifySaved(`Updated ${apt.referenceCode} to ${nextStatus}.`);
                            } catch (err) {
                              setActionError(err instanceof Error ? err.message : 'Status update failed.');
                            }
                          }}
                          className="px-3 py-1.5 rounded-md bg-light-surface border border-light-outline-variant font-label text-label-sm text-light-on-surface"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await removeAppointment(adminToken, apt.id);
                              setAppointments((prev) => prev.filter((item) => item.id !== apt.id));
                              notifySaved(`Deleted ${apt.referenceCode}.`);
                            } catch (err) {
                              setActionError(err instanceof Error ? err.message : 'Delete failed.');
                            }
                          }}
                          className="px-2.5 py-1.5 rounded-md text-light-error hover:bg-light-error-container font-label text-label-sm"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filteredAppointments.length === 0 && (
              <div className="p-8 text-center font-body text-body-md text-light-on-surface-variant">
                No appointment requests match this filter.
              </div>
            )}
          </div>

          {/* Enquiries List */}
          <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-6">
            <h2 className="font-headline text-title-lg text-muted-burgundy mb-4">Contact Enquiries</h2>
            {enquiries.length === 0 ? (
              <p className="font-body text-body-md text-light-on-surface-variant">
                No contact form submissions yet. Enquiries submitted from the Contact Us page appear here.
              </p>
            ) : (
              <div className="divide-y divide-light-outline-variant">
                {enquiries.map((enq) => (
                  <div key={enq.id} className="py-4 flex flex-col gap-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-title text-title-md text-muted-burgundy">
                        {enq.name} &middot; <span className="text-light-primary">{enq.subject}</span>
                      </p>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                          {enq.phone}
                        </span>
                        <button
                          type="button"
                          onClick={async () => {
                            const nextStatus = enq.status === 'Reviewed' ? 'New' : 'Reviewed';
                            try {
                              await patchEnquiryStatus(adminToken, enq.id, nextStatus);
                              setEnquiries((prev) =>
                                prev.map((item) => (item.id === enq.id ? { ...item, status: nextStatus } : item))
                              );
                              notifySaved(`Marked enquiry from ${enq.name} as ${nextStatus}.`);
                            } catch (err) {
                              setActionError(err instanceof Error ? err.message : 'Update failed.');
                            }
                          }}
                          className={`px-3 py-1 rounded-md font-label text-label-sm ${
                            enq.status === 'Reviewed'
                              ? 'bg-success/15 text-success'
                              : 'bg-warning/15 text-warning'
                          }`}
                        >
                          {enq.status || 'New'}
                        </button>
                      </div>
                    </div>
                    <p className="font-body text-body-md text-light-on-surface">{enq.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: OPD Timetable Editor */}
      {!dashboardLoading && activeTab === 'schedule' && (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 gap-4">
            {opdSchedule.map((slot) => (
              <div
                key={slot.id}
                className="p-5 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant grid grid-cols-1 lg:grid-cols-12 gap-4 items-end"
              >
                <div className="lg:col-span-3">
                  <label className="block font-label text-label-sm text-light-on-surface-variant mb-1">
                    Session Title
                  </label>
                  <input
                    type="text"
                    value={slot.title}
                    onChange={(e) =>
                      setOpdSchedule((prev) =>
                        prev.map((s) => (s.id === slot.id ? { ...s, title: e.target.value } : s))
                      )
                    }
                    className="w-full px-3 py-2 rounded-md bg-light-surface border border-light-outline-variant font-body text-body-sm"
                  />
                </div>
                <div className="lg:col-span-3">
                  <label className="block font-label text-label-sm text-light-on-surface-variant mb-1">
                    Weekly Days
                  </label>
                  <input
                    type="text"
                    value={slot.days}
                    onChange={(e) =>
                      setOpdSchedule((prev) =>
                        prev.map((s) => (s.id === slot.id ? { ...s, days: e.target.value } : s))
                      )
                    }
                    className="w-full px-3 py-2 rounded-md bg-light-surface border border-light-outline-variant font-body text-body-sm"
                  />
                </div>
                <div className="lg:col-span-2">
                  <label className="block font-label text-label-sm text-light-on-surface-variant mb-1">Timings</label>
                  <input
                    type="text"
                    value={slot.timings}
                    onChange={(e) =>
                      setOpdSchedule((prev) =>
                        prev.map((s) => (s.id === slot.id ? { ...s, timings: e.target.value } : s))
                      )
                    }
                    className="w-full px-3 py-2 rounded-md bg-light-surface border border-light-outline-variant font-mono text-mono-sm"
                  />
                </div>
                <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      const toggled = { ...slot, isActive: !slot.isActive };
                      try {
                        const saved = await saveOpdSlot(adminToken, toggled);
                        setOpdSchedule((prev) => prev.map((s) => (s.id === saved.id ? saved : s)));
                        await onPublicDataRefresh();
                        notifySaved(`Updated ${saved.title} status.`);
                      } catch (err) {
                        setActionError(err instanceof Error ? err.message : 'Save failed.');
                      }
                    }}
                    className={`px-3 py-2 rounded-md font-label text-label-sm ${
                      slot.isActive
                        ? 'bg-success/15 text-success'
                        : 'bg-light-error-container text-light-on-error-container'
                    }`}
                  >
                    {slot.isActive ? 'Active' : 'Paused'}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        const saved = await saveOpdSlot(adminToken, slot);
                        setOpdSchedule((prev) => prev.map((s) => (s.id === saved.id ? saved : s)));
                        await onPublicDataRefresh();
                        notifySaved(`Saved ${saved.title}.`);
                      } catch (err) {
                        setActionError(err instanceof Error ? err.message : 'Save failed.');
                      }
                    }}
                    className="px-3.5 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await removeOpdSlot(adminToken, slot.id);
                        setOpdSchedule((prev) => prev.filter((s) => s.id !== slot.id));
                        await onPublicDataRefresh();
                        notifySaved(`Removed ${slot.title}.`);
                      } catch (err) {
                        setActionError(err instanceof Error ? err.message : 'Remove failed.');
                      }
                    }}
                    className="px-3 py-2 rounded-md text-light-error hover:bg-light-error-container font-label text-label-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Add New OPD Session */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                const created = await createOpdSlot(adminToken, {
                  title: newSlotTitle,
                  department: newSlotDept,
                  teamOrDoctor: newSlotDoctor,
                  days: newSlotDays,
                  timings: newSlotTimings,
                  roomOrUnit: 'OPD Chamber',
                });
                setOpdSchedule((prev) => [...prev, created]);
                setNewSlotTitle('');
                setNewSlotDoctor('');
                setNewSlotDays('');
                setNewSlotTimings('');
                await onPublicDataRefresh();
                notifySaved(`Added OPD session: ${created.title}`);
              } catch (err) {
                setActionError(err instanceof Error ? err.message : 'Could not add session.');
              }
            }}
            className="p-6 rounded-xl bg-light-surface-container-low border border-light-outline-variant grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
          >
            <div>
              <label className="block font-label text-label-sm text-muted-burgundy mb-1">New Session Title</label>
              <input
                type="text"
                required
                value={newSlotTitle}
                onChange={(e) => setNewSlotTitle(e.target.value)}
                placeholder="e.g., ENT Visiting OPD"
                className="w-full px-3 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-sm"
              />
            </div>
            <div>
              <label className="block font-label text-label-sm text-muted-burgundy mb-1">Department</label>
              <select
                value={newSlotDept}
                onChange={(e) => setNewSlotDept(e.target.value as OpdScheduleSlot['department'])}
                className="w-full px-3 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-sm"
              >
                <option value="Daily Dental OPD">Daily Dental OPD</option>
                <option value="Visiting Specialist OPD">MDS Specialist OPD</option>
              </select>
            </div>
            <div>
              <label className="block font-label text-label-sm text-muted-burgundy mb-1">Consultant / Team</label>
              <input
                type="text"
                required
                value={newSlotDoctor}
                onChange={(e) => setNewSlotDoctor(e.target.value)}
                placeholder="Dr. Name"
                className="w-full px-3 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-sm"
              />
            </div>
            <div>
              <label className="block font-label text-label-sm text-muted-burgundy mb-1">Days &amp; Timings</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={newSlotDays}
                  onChange={(e) => setNewSlotDays(e.target.value)}
                  placeholder="Fridays"
                  className="w-full px-2.5 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-sm"
                />
                <input
                  type="text"
                  required
                  value={newSlotTimings}
                  onChange={(e) => setNewSlotTimings(e.target.value)}
                  placeholder="02:00 – 05:00"
                  className="w-full px-2.5 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container"
            >
              Add OPD Session
            </button>
          </form>
        </div>
      )}

      {/* Tab 3: Visiting Specialists Editor */}
      {!dashboardLoading && activeTab === 'specialists' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visitingSpecialists.map((spec) => (
            <div
              key={spec.id}
              className="p-5 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-headline text-title-lg text-muted-burgundy">{spec.speciality}</h3>
                <button
                  type="button"
                  onClick={async () => {
                    const toggled = { ...spec, active: !spec.active };
                    try {
                      const saved = await saveVisitingSpeciality(adminToken, toggled);
                      setVisitingSpecialists((prev) => prev.map((s) => (s.id === saved.id ? saved : s)));
                      await onPublicDataRefresh();
                      notifySaved(`Updated ${saved.speciality} availability.`);
                    } catch (err) {
                      setActionError(err instanceof Error ? err.message : 'Save failed.');
                    }
                  }}
                  className={`px-3 py-1 rounded-md font-label text-label-sm ${
                    spec.active
                      ? 'bg-success/15 text-success'
                      : 'bg-light-error-container text-light-on-error-container'
                  }`}
                >
                  {spec.active ? 'Accepting Slots' : 'Paused'}
                </button>
              </div>
              <div>
                <label className="block font-label text-label-sm text-light-on-surface-variant mb-1">
                  Consultant Name
                </label>
                <input
                  type="text"
                  value={spec.consultantName}
                  onChange={(e) =>
                    setVisitingSpecialists((prev) =>
                      prev.map((s) => (s.id === spec.id ? { ...s, consultantName: e.target.value } : s))
                    )
                  }
                  className="w-full px-3 py-2 rounded-md bg-light-surface border border-light-outline-variant font-body text-body-md"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-label text-label-sm text-light-on-surface-variant mb-1">
                    Weekly Day
                  </label>
                  <input
                    type="text"
                    value={spec.weeklyDay}
                    onChange={(e) =>
                      setVisitingSpecialists((prev) =>
                        prev.map((s) => (s.id === spec.id ? { ...s, weeklyDay: e.target.value } : s))
                      )
                    }
                    className="w-full px-3 py-2 rounded-md bg-light-surface border border-light-outline-variant font-body text-body-sm"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-sm text-light-on-surface-variant mb-1">
                    OPD Timings
                  </label>
                  <input
                    type="text"
                    value={spec.timings}
                    onChange={(e) =>
                      setVisitingSpecialists((prev) =>
                        prev.map((s) => (s.id === spec.id ? { ...s, timings: e.target.value } : s))
                      )
                    }
                    className="w-full px-3 py-2 rounded-md bg-light-surface border border-light-outline-variant font-mono text-mono-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const saved = await saveVisitingSpeciality(adminToken, spec);
                      setVisitingSpecialists((prev) => prev.map((s) => (s.id === saved.id ? saved : s)));
                      await onPublicDataRefresh();
                      notifySaved(`Saved ${saved.speciality} details.`);
                    } catch (err) {
                      setActionError(err instanceof Error ? err.message : 'Save failed.');
                    }
                  }}
                  className="px-4 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container"
                >
                  Save Changes
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 4: Doctors & Services Editor */}
      {!dashboardLoading && activeTab === 'doctors-services' && (
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-4">
            <h2 className="font-headline text-title-lg text-muted-burgundy">Doctors Directory ({doctors.length})</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {doctors.map((doc) => (
                <div
                  key={doc.id}
                  className="p-5 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-sm text-light-primary">{doc.role}</span>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await removeDoctor(adminToken, doc.id);
                          setDoctors((prev) => prev.filter((d) => d.id !== doc.id));
                          await onPublicDataRefresh();
                          notifySaved(`Removed ${doc.name}.`);
                        } catch (err) {
                          setActionError(err instanceof Error ? err.message : 'Delete failed.');
                        }
                      }}
                      className="text-light-error font-label text-label-sm hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={doc.name}
                      onChange={(e) =>
                        setDoctors((prev) => prev.map((d) => (d.id === doc.id ? { ...d, name: e.target.value } : d)))
                      }
                      aria-label="Doctor name"
                      className="px-3 py-2 rounded-md bg-light-surface border border-light-outline-variant font-body text-body-sm"
                    />
                    <input
                      type="text"
                      value={doc.scheduleSummary}
                      onChange={(e) =>
                        setDoctors((prev) =>
                          prev.map((d) => (d.id === doc.id ? { ...d, scheduleSummary: e.target.value } : d))
                        )
                      }
                      aria-label="Doctor schedule"
                      className="px-3 py-2 rounded-md bg-light-surface border border-light-outline-variant font-mono text-mono-sm"
                    />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          const saved = await saveDoctor(adminToken, doc);
                          setDoctors((prev) => prev.map((d) => (d.id === saved.id ? saved : d)));
                          await onPublicDataRefresh();
                          notifySaved(`Saved ${saved.name}.`);
                        } catch (err) {
                          setActionError(err instanceof Error ? err.message : 'Save failed.');
                        }
                      }}
                      className="px-4 py-1.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm"
                    >
                      Save Doctor
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Add Doctor */}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  const created = await createDoctor(adminToken, {
                    name: newDocName,
                    role: newDocRole,
                    qualification: newDocQual,
                    speciality: newDocSpec,
                    scheduleSummary: newDocSchedule || 'Mon – Sat · By Appointment',
                    experience: 'Shija City Dental',
                    languages: ['Manipuri', 'English'],
                    imageUrl: STITCH_IMAGES.doctorFemale,
                    bio: `${newDocSpec} specialist at Shija City Dental Hospitals.`,
                  });
                  setDoctors((prev) => [...prev, created]);
                  setNewDocName('');
                  setNewDocQual('');
                  setNewDocSpec('');
                  setNewDocSchedule('');
                  await onPublicDataRefresh();
                  notifySaved(`Added ${created.name}.`);
                } catch (err) {
                  setActionError(err instanceof Error ? err.message : 'Could not add doctor.');
                }
              }}
              className="p-5 rounded-xl bg-light-surface-container-low border border-light-outline-variant grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
            >
              <input
                type="text"
                required
                value={newDocName}
                onChange={(e) => setNewDocName(e.target.value)}
                placeholder="Doctor Name"
                className="px-3 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-sm"
              />
              <select
                value={newDocRole}
                onChange={(e) => setNewDocRole(e.target.value as DoctorProfile['role'])}
                className="px-3 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-sm"
              >
                <option value="Dental Team">Dental Team (BDS / MDS)</option>
                <option value="Visiting Specialist">Specialist Consultant</option>
              </select>
              <input
                type="text"
                required
                value={newDocQual}
                onChange={(e) => setNewDocQual(e.target.value)}
                placeholder="Qualification (BDS/MDS/MD)"
                className="px-3 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-sm"
              />
              <input
                type="text"
                required
                value={newDocSpec}
                onChange={(e) => setNewDocSpec(e.target.value)}
                placeholder="Speciality"
                className="px-3 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-sm"
              />
              <input
                type="text"
                value={newDocSchedule}
                onChange={(e) => setNewDocSchedule(e.target.value)}
                placeholder="Schedule Summary"
                className="px-3 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-sm"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm"
              >
                Add Doctor
              </button>
            </form>
          </div>

          <div className="flex flex-col gap-4">
            <h2 className="font-headline text-title-lg text-muted-burgundy">
              Dental Services ({dentalServices.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {dentalServices.map((svc) => (
                <div
                  key={svc.id}
                  className="p-5 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-title text-title-md text-muted-burgundy">{svc.title}</h3>
                    <span className="font-mono text-mono-sm text-light-primary">{svc.duration}</span>
                  </div>
                  <textarea
                    rows={2}
                    value={svc.shortDescription}
                    onChange={(e) =>
                      setDentalServices((prev) =>
                        prev.map((s) => (s.id === svc.id ? { ...s, shortDescription: e.target.value } : s))
                      )
                    }
                    className="w-full px-3 py-2 rounded-md bg-light-surface border border-light-outline-variant text-body-sm"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <label className="inline-flex items-center gap-2 font-label text-label-sm text-light-on-surface">
                      <input
                        type="checkbox"
                        checked={Boolean(svc.featured)}
                        onChange={(e) =>
                          setDentalServices((prev) =>
                            prev.map((s) => (s.id === svc.id ? { ...s, featured: e.target.checked } : s))
                          )
                        }
                      />
                      <span>Featured on Home</span>
                    </label>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          const saved = await saveDentalService(adminToken, svc);
                          setDentalServices((prev) => prev.map((s) => (s.id === saved.id ? saved : s)));
                          await onPublicDataRefresh();
                          notifySaved(`Saved ${saved.title}.`);
                        } catch (err) {
                          setActionError(err instanceof Error ? err.message : 'Save failed.');
                        }
                      }}
                      className="px-4 py-1.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm"
                    >
                      Save Service
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Clinic Details Editor */}
      {!dashboardLoading && activeTab === 'clinic' && clinicDraft && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              const saved = await saveClinicInfo(adminToken, clinicDraft);
              setClinicDraft(saved);
              await onPublicDataRefresh();
              notifySaved('Clinic contact details saved.');
            } catch (err) {
              setActionError(err instanceof Error ? err.message : 'Could not save clinic details.');
            }
          }}
          className="p-6 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-4xl"
        >
          <div>
            <label className="block font-label text-label-sm text-muted-burgundy mb-1.5">Tagline</label>
            <input
              type="text"
              value={clinicDraft.tagline ?? ''}
              onChange={(e) => setClinicDraft({ ...clinicDraft, tagline: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-md bg-light-surface border border-light-outline-variant font-body text-body-md"
            />
          </div>
          <div>
            <label className="block font-label text-label-sm text-muted-burgundy mb-1.5">Registration No.</label>
            <input
              type="text"
              value={clinicDraft.registrationNo ?? ''}
              onChange={(e) => setClinicDraft({ ...clinicDraft, registrationNo: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-md bg-light-surface border border-light-outline-variant font-mono text-mono-sm"
            />
          </div>
          <div>
            <label className="block font-label text-label-sm text-muted-burgundy mb-1.5">Street Address</label>
            <input
              type="text"
              value={clinicDraft.streetAddress}
              onChange={(e) => setClinicDraft({ ...clinicDraft, streetAddress: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-md bg-light-surface border border-light-outline-variant font-body text-body-md"
            />
          </div>
          <div>
            <label className="block font-label text-label-sm text-muted-burgundy mb-1.5">Landmark</label>
            <input
              type="text"
              value={clinicDraft.landmark}
              onChange={(e) => setClinicDraft({ ...clinicDraft, landmark: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-md bg-light-surface border border-light-outline-variant font-body text-body-md"
            />
          </div>
          <div>
            <label className="block font-label text-label-sm text-muted-burgundy mb-1.5">Opening Hours</label>
            <input
              type="text"
              value={clinicDraft.openingHours}
              onChange={(e) => setClinicDraft({ ...clinicDraft, openingHours: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-md bg-light-surface border border-light-outline-variant font-body text-body-md"
            />
          </div>
          <div>
            <label className="block font-label text-label-sm text-muted-burgundy mb-1.5">Sunday OPD Hours</label>
            <input
              type="text"
              value={clinicDraft.sundayHours ?? ''}
              onChange={(e) => setClinicDraft({ ...clinicDraft, sundayHours: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-md bg-light-surface border border-light-outline-variant font-body text-body-md"
            />
          </div>
          <div>
            <label className="block font-label text-label-sm text-muted-burgundy mb-1.5">Email</label>
            <input
              type="email"
              value={clinicDraft.email}
              onChange={(e) => setClinicDraft({ ...clinicDraft, email: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-md bg-light-surface border border-light-outline-variant font-body text-body-md"
            />
          </div>
          <div>
            <label className="block font-label text-label-sm text-muted-burgundy mb-1.5">Clinic Phone</label>
            <input
              type="text"
              value={clinicDraft.phone}
              onChange={(e) => setClinicDraft({ ...clinicDraft, phone: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-md bg-light-surface border border-light-outline-variant font-mono text-mono-sm"
            />
          </div>
          <div>
            <label className="block font-label text-label-sm text-muted-burgundy mb-1.5">
              WhatsApp Number (digits)
            </label>
            <input
              type="text"
              value={clinicDraft.whatsapp}
              onChange={(e) => setClinicDraft({ ...clinicDraft, whatsapp: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-md bg-light-surface border border-light-outline-variant font-mono text-mono-sm"
            />
          </div>
          <div className="sm:col-span-2 flex justify-end pt-2">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors"
            >
              Save Clinic Details
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
