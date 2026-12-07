import { useState } from 'react';
import {
  AppointmentRequest,
  AppointmentStatus,
  ClinicInfo,
  EnquiryMessage,
  OpdScheduleSlot,
  VisitingSpeciality,
} from '../types/clinic';

interface AdminDashboardPageProps {
  clinicInfo: ClinicInfo;
  appointments: AppointmentRequest[];
  enquiries: EnquiryMessage[];
  opdSchedule: OpdScheduleSlot[];
  visitingSpecialists: VisitingSpeciality[];
  onUpdateAppointmentStatus: (id: string, status: AppointmentStatus) => void;
  onUpdateOpdSlot: (slot: OpdScheduleSlot) => void;
  onUpdateVisitingSpeciality: (spec: VisitingSpeciality) => void;
  onUpdateClinicInfo: (info: ClinicInfo) => void;
  onResetDefaults: () => void;
}

type AdminTab = 'appointments' | 'schedule' | 'specialists' | 'clinic';

export function AdminDashboardPage({
  clinicInfo,
  appointments,
  enquiries,
  opdSchedule,
  visitingSpecialists,
  onUpdateAppointmentStatus,
  onUpdateOpdSlot,
  onUpdateVisitingSpeciality,
  onUpdateClinicInfo,
  onResetDefaults,
}: AdminDashboardPageProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('appointments');
  const [statusFilter, setStatusFilter] = useState<'All' | AppointmentStatus>('All');
  const [clinicDraft, setClinicDraft] = useState<ClinicInfo>(clinicInfo);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const filteredAppointments = appointments.filter(
    (a) => statusFilter === 'All' || a.status === statusFilter
  );

  const notifySaved = (msg: string) => {
    setSavedNotice(msg);
    setTimeout(() => setSavedNotice(null), 3000);
  };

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
            Manage appointment requests, weekly OPD timings, visiting specialists, and clinic contact details. Changes
            update the public pages immediately.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            onResetDefaults();
            notifySaved('Clinic dataset restored to defaults.');
          }}
          className="px-4 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:text-light-error font-label text-label-sm self-start md:self-auto"
        >
          Reset Sample Data
        </button>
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
            { id: 'specialists', label: 'Visiting Specialists' },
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

      {/* Tab 1: Appointments & Enquiries */}
      {activeTab === 'appointments' && (
        <div className="flex flex-col gap-8">
          <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
            <div className="p-5 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-headline text-title-lg text-muted-burgundy">OPD Appointment Queue</h2>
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

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                    <th className="py-3 px-4 font-label text-label-sm text-muted-burgundy">Ref ID</th>
                    <th className="py-3 px-4 font-label text-label-sm text-muted-burgundy">Patient</th>
                    <th className="py-3 px-4 font-label text-label-sm text-muted-burgundy">Department &amp; Doctor</th>
                    <th className="py-3 px-4 font-label text-label-sm text-muted-burgundy">Date &amp; Slot</th>
                    <th className="py-3 px-4 font-label text-label-sm text-muted-burgundy">Status</th>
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
                          onChange={(e) => {
                            onUpdateAppointmentStatus(apt.id, e.target.value as AppointmentStatus);
                            notifySaved(`Updated ${apt.referenceCode} to ${e.target.value}.`);
                          }}
                          className="px-3 py-1.5 rounded-md bg-light-surface border border-light-outline-variant font-label text-label-sm text-light-on-surface"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filteredAppointments.length === 0 && (
              <div className="p-8 text-center font-body text-body-md text-light-on-surface-variant">
                No appointment requests under this status filter.
              </div>
            )}
          </div>

          {/* Enquiries List */}
          <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-6">
            <h2 className="font-headline text-title-lg text-muted-burgundy mb-4">Recent Contact Enquiries</h2>
            {enquiries.length === 0 ? (
              <p className="font-body text-body-md text-light-on-surface-variant">
                No contact form submissions yet. Enquiries submitted from the Contact Us page appear here.
              </p>
            ) : (
              <div className="divide-y divide-light-outline-variant">
                {enquiries.map((enq) => (
                  <div key={enq.id} className="py-4 flex flex-col gap-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-title text-title-md text-muted-burgundy">
                        {enq.name} &middot; <span className="text-light-primary">{enq.subject}</span>
                      </p>
                      <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                        {enq.phone}
                      </span>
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
      {activeTab === 'schedule' && (
        <div className="grid grid-cols-1 gap-4">
          {opdSchedule.map((slot) => (
            <div
              key={slot.id}
              className="p-5 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant grid grid-cols-1 md:grid-cols-12 gap-4 items-center"
            >
              <div className="md:col-span-4">
                <p className="font-title text-title-md text-muted-burgundy">{slot.title}</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">{slot.department}</p>
              </div>
              <div className="md:col-span-3">
                <label className="block font-label text-label-sm text-light-on-surface-variant mb-1">Weekly Days</label>
                <input
                  type="text"
                  value={slot.days}
                  onChange={(e) => onUpdateOpdSlot({ ...slot, days: e.target.value })}
                  className="w-full px-3 py-2 rounded-md bg-light-surface border border-light-outline-variant font-body text-body-sm"
                />
              </div>
              <div className="md:col-span-3">
                <label className="block font-label text-label-sm text-light-on-surface-variant mb-1">Timings</label>
                <input
                  type="text"
                  value={slot.timings}
                  onChange={(e) => onUpdateOpdSlot({ ...slot, timings: e.target.value })}
                  className="w-full px-3 py-2 rounded-md bg-light-surface border border-light-outline-variant font-mono text-mono-sm"
                />
              </div>
              <div className="md:col-span-2 flex md:justify-end">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateOpdSlot({ ...slot, isActive: !slot.isActive });
                    notifySaved(`Updated ${slot.title} availability.`);
                  }}
                  className={`px-3.5 py-2 rounded-md font-label text-label-sm ${
                    slot.isActive
                      ? 'bg-success/15 text-success'
                      : 'bg-light-error-container text-light-on-error-container'
                  }`}
                >
                  {slot.isActive ? 'Active' : 'Paused'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Visiting Specialists Editor */}
      {activeTab === 'specialists' && (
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
                  onClick={() => onUpdateVisitingSpeciality({ ...spec, active: !spec.active })}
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
                  onChange={(e) => onUpdateVisitingSpeciality({ ...spec, consultantName: e.target.value })}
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
                    onChange={(e) => onUpdateVisitingSpeciality({ ...spec, weeklyDay: e.target.value })}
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
                    onChange={(e) => onUpdateVisitingSpeciality({ ...spec, timings: e.target.value })}
                    className="w-full px-3 py-2 rounded-md bg-light-surface border border-light-outline-variant font-mono text-mono-sm"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 4: Clinic Details Editor */}
      {activeTab === 'clinic' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onUpdateClinicInfo(clinicDraft);
            notifySaved('Clinic contact details saved.');
          }}
          className="p-6 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-4xl"
        >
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
            <label className="block font-label text-label-sm text-muted-burgundy mb-1.5">Opening Hours</label>
            <input
              type="text"
              value={clinicDraft.openingHours}
              onChange={(e) => setClinicDraft({ ...clinicDraft, openingHours: e.target.value })}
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
            <label className="block font-label text-label-sm text-muted-burgundy mb-1.5">WhatsApp Number (digits)</label>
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
