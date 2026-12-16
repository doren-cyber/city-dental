import { FormEvent, useEffect, useState } from 'react';
import { lookupAppointmentStatus } from '../api/clinicApi';
import {
  AppointmentRequest,
  AppointmentType,
  BookingPrefill,
  ClinicInfo,
  DentalService,
  DoctorProfile,
  PageRoute,
  VisitingSpeciality,
} from '../types/clinic';

interface BookAppointmentPageProps {
  clinicInfo: ClinicInfo;
  dentalServices: DentalService[];
  visitingSpecialists: VisitingSpeciality[];
  doctors: DoctorProfile[];
  prefill: BookingPrefill | null;
  onCreateAppointment: (
    request: Omit<AppointmentRequest, 'id' | 'referenceCode' | 'status' | 'createdAt'>
  ) => Promise<AppointmentRequest>;
  onNavigate: (route: PageRoute, prefill?: BookingPrefill) => void;
}

const TIME_SLOTS_DENTAL = [
  '09:00 AM – 10:30 AM',
  '10:30 AM – 12:00 PM',
  '12:00 PM – 01:30 PM',
  '02:30 PM – 04:00 PM',
  '04:00 PM – 05:30 PM',
];

const TIME_SLOTS_SUNDAY = [
  '09:00 AM – 10:30 AM',
  '10:30 AM – 12:00 PM',
  '12:00 PM – 01:00 PM',
];

const TIME_SLOTS_SPECIALIST = [
  '10:00 AM – 11:30 AM',
  '11:30 AM – 01:00 PM',
  '02:00 PM – 03:30 PM',
  '03:30 PM – 05:00 PM',
];

export function BookAppointmentPage({
  clinicInfo,
  dentalServices,
  visitingSpecialists,
  doctors,
  prefill,
  onCreateAppointment,
  onNavigate,
}: BookAppointmentPageProps) {
  const [type, setType] = useState<AppointmentType>(prefill?.type ?? 'dental');
  const [serviceOrSpeciality, setServiceOrSpeciality] = useState<string>(
    prefill?.serviceOrSpeciality ?? dentalServices[0]?.title ?? 'General Dentistry'
  );
  const [preferredDoctor, setPreferredDoctor] = useState<string>(prefill?.preferredDoctor ?? '');
  const [preferredDate, setPreferredDate] = useState<string>(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [preferredTimeSlot, setPreferredTimeSlot] = useState<string>(TIME_SLOTS_DENTAL[1]);
  const [patientName, setPatientName] = useState('');
  const [patientAge, setPatientAge] = useState('');
  const [patientGender, setPatientGender] = useState<'Female' | 'Male' | 'Other'>('Female');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<AppointmentRequest | null>(null);

  // Patient self-service status lookup
  const [lookupRef, setLookupRef] = useState('');
  const [lookupPhoneLast4, setLookupPhoneLast4] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupResult, setLookupResult] = useState<Awaited<ReturnType<typeof lookupAppointmentStatus>> | null>(null);

  useEffect(() => {
    if (!prefill) return;
    const nextType = prefill.type ?? 'dental';
    setType(nextType);
    if (prefill.serviceOrSpeciality) {
      setServiceOrSpeciality(prefill.serviceOrSpeciality);
    } else {
      setServiceOrSpeciality(
        nextType === 'dental'
          ? dentalServices[0]?.title ?? 'General Dentistry'
          : visitingSpecialists[0]?.speciality ?? 'Oral & Maxillofacial Surgery'
      );
    }
    setPreferredDoctor(prefill.preferredDoctor ?? '');
    setPreferredTimeSlot(nextType === 'dental' ? TIME_SLOTS_DENTAL[1] : TIME_SLOTS_SPECIALIST[2]);
    setConfirmedBooking(null);
  }, [prefill, dentalServices, visitingSpecialists]);

  const handleTypeSwitch = (nextType: AppointmentType) => {
    setType(nextType);
    setPreferredDoctor('');
    if (nextType === 'dental') {
      setServiceOrSpeciality(dentalServices[0]?.title ?? 'General Dentistry');
      setPreferredTimeSlot(TIME_SLOTS_DENTAL[1]);
    } else {
      setServiceOrSpeciality(visitingSpecialists[0]?.speciality ?? 'Oral & Maxillofacial Surgery');
      setPreferredTimeSlot(TIME_SLOTS_SPECIALIST[2]);
    }
  };

  const availableDoctors =
    type === 'dental'
      ? doctors
      : doctors.filter((doc) => doc.qualification.includes('MDS'));

  const selectedSpecialistMeta =
    type === 'specialist'
      ? visitingSpecialists.find((s) => s.speciality === serviceOrSpeciality)
      : undefined;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!patientName.trim()) {
      setFormError('Please enter the patient full name.');
      return;
    }
    const cleanPhone = phone.replace(/[^\d+]/g, '');
    if (cleanPhone.length < 10) {
      setFormError('Please enter a valid 10-digit mobile or phone number.');
      return;
    }
    if (!preferredDate) {
      setFormError('Please choose a preferred appointment date.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await onCreateAppointment({
        type,
        serviceOrSpeciality,
        preferredDoctor:
          preferredDoctor ||
          selectedSpecialistMeta?.consultantName ||
          (type === 'dental' ? 'Any Available Dental Surgeon' : 'Visiting Consultant'),
        preferredDate,
        preferredTimeSlot,
        patientName: patientName.trim(),
        patientAge: patientAge.trim() || 'Not specified',
        patientGender,
        phone: phone.trim(),
        email: email.trim(),
        notes: notes.trim(),
      });
      setConfirmedBooking(created);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to submit appointment request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookup = async (e: FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    setLookupResult(null);
    if (!lookupRef.trim() || lookupPhoneLast4.replace(/[^\d]/g, '').length !== 4) {
      setLookupError('Enter your Reference ID and the last 4 digits of your phone number.');
      return;
    }
    setLookupLoading(true);
    try {
      const result = await lookupAppointmentStatus(lookupRef, lookupPhoneLast4);
      setLookupResult(result);
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : 'No matching booking found.');
    } finally {
      setLookupLoading(false);
    }
  };

  const isSundayDate = Boolean(preferredDate && new Date(`${preferredDate}T00:00:00`).getDay() === 0);
  const timeSlots = isSundayDate
    ? TIME_SLOTS_SUNDAY
    : type === 'dental'
      ? TIME_SLOTS_DENTAL
      : TIME_SLOTS_SPECIALIST;

  useEffect(() => {
    if (!timeSlots.includes(preferredTimeSlot)) {
      setPreferredTimeSlot(timeSlots[0]);
    }
  }, [isSundayDate, type]);

  if (confirmedBooking) {
    return (
      <div className="max-w-3xl mx-auto px-5 sm:px-8 lg:px-10 py-12 lg:py-16">
        <div className="p-6 sm:p-10 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-success/15 text-success flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                check_circle
              </span>
            </div>
            <div>
              <p className="font-label text-label-sm text-success uppercase tracking-wider">
                Appointment Request Saved
              </p>
              <h1 className="font-headline text-headline-md text-muted-burgundy">
                Thank you, {confirmedBooking.patientName}
              </h1>
            </div>
          </div>

          <p className="font-body text-body-md text-light-on-surface-variant">
            Your OPD appointment request has been saved to the reception system at {clinicInfo.name}. Save your
            Reference ID below to check confirmation status anytime.
          </p>

          <div className="p-5 sm:p-6 rounded-lg bg-light-surface-container-low border border-light-outline-variant grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="font-label text-label-sm text-light-on-surface-variant">Reference ID</p>
              <p className="font-mono text-title-md text-light-primary tabular-nums">
                {confirmedBooking.referenceCode}
              </p>
            </div>
            <div>
              <p className="font-label text-label-sm text-light-on-surface-variant">OPD Department</p>
              <p className="font-title text-title-md text-muted-burgundy">
                {confirmedBooking.type === 'dental' ? 'Daily Dental OPD' : 'MDS Specialist Clinic'}
              </p>
            </div>
            <div>
              <p className="font-label text-label-sm text-light-on-surface-variant">Service / Speciality</p>
              <p className="font-body text-body-md text-light-on-surface">{confirmedBooking.serviceOrSpeciality}</p>
            </div>
            <div>
              <p className="font-label text-label-sm text-light-on-surface-variant">Consultant / Doctor</p>
              <p className="font-body text-body-md text-light-on-surface">{confirmedBooking.preferredDoctor}</p>
            </div>
            <div>
              <p className="font-label text-label-sm text-light-on-surface-variant">Preferred Date &amp; Time</p>
              <p className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                {confirmedBooking.preferredDate} &middot; {confirmedBooking.preferredTimeSlot}
              </p>
            </div>
            <div>
              <p className="font-label text-label-sm text-light-on-surface-variant">Status</p>
              <p className="font-label text-label-lg text-warning">{confirmedBooking.status}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <button
              type="button"
              onClick={() => {
                setConfirmedBooking(null);
                setPatientName('');
                setPatientAge('');
                setPhone('');
                setEmail('');
                setNotes('');
              }}
              className="px-5 py-2.5 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-primary font-label text-label-lg hover:bg-light-surface"
            >
              Book Another Appointment
            </button>

            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10">
      <div className="lg:col-span-8">
        <div className="mb-8">
          <span className="font-label text-label-sm text-light-primary uppercase tracking-wider">
            Online OPD Slot Request
          </span>
          <h1 className="font-headline text-headline-lg-mobile lg:text-display-lg text-muted-burgundy mt-1">
            Book an Appointment
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant mt-2">
            Request a Daily Dental OPD visit or schedule a consultation with an MDS Dental Specialist.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-6 sm:p-8 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-6"
        >
          {/* Step 1: OPD Type */}
          <div>
            <label className="block font-label text-label-lg text-muted-burgundy mb-3">
              1. Select Consultation Type
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleTypeSwitch('dental')}
                className={`p-4 rounded-lg border text-left transition-colors flex items-start gap-3 ${
                  type === 'dental'
                    ? 'bg-light-surface-container-low border-light-primary'
                    : 'bg-light-surface border-light-outline-variant hover:bg-light-surface-container-low/60'
                }`}
              >
                <span className="material-symbols-outlined text-headline-md text-light-primary" aria-hidden="true">
                  dentistry
                </span>
                <div>
                  <p className="font-title text-title-md text-muted-burgundy">Daily Dental OPD</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Mon – Sat (8:30 AM – 6 PM) &amp; Sun (9 AM – 1 PM)
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleTypeSwitch('specialist')}
                className={`p-4 rounded-lg border text-left transition-colors flex items-start gap-3 ${
                  type === 'specialist'
                    ? 'bg-light-secondary-container/40 border-light-secondary'
                    : 'bg-light-surface border-light-outline-variant hover:bg-light-surface-container-low/60'
                }`}
              >
                <span className="material-symbols-outlined text-headline-md text-light-secondary" aria-hidden="true">
                  medical_services
                </span>
                <div>
                  <p className="font-title text-title-md text-muted-burgundy">MDS Specialist Clinics</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Scheduled Specialist Dental Consultants
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* Step 2: Service / Speciality & Doctor */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="service-select" className="block font-label text-label-sm text-muted-burgundy mb-1.5">
                {type === 'dental' ? 'Dental Service' : 'Specialist Department'}
              </label>
              <select
                id="service-select"
                value={serviceOrSpeciality}
                onChange={(e) => {
                  const val = e.target.value;
                  setServiceOrSpeciality(val);
                  if (type === 'specialist') {
                    const matched = visitingSpecialists.find((s) => s.speciality === val);
                    if (matched && !matched.consultantName.includes('&') && !matched.consultantName.includes(',')) {
                      setPreferredDoctor(matched.consultantName);
                    } else {
                      setPreferredDoctor('');
                    }
                  }
                }}
                className="w-full px-3.5 py-2.5 rounded-md bg-light-surface border border-light-outline-variant font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
              >
                {type === 'dental'
                  ? dentalServices.map((s) => (
                      <option key={s.id} value={s.title}>
                        {s.title}
                      </option>
                    ))
                  : visitingSpecialists.map((s) => (
                      <option key={s.id} value={s.speciality}>
                        {s.speciality} ({s.weeklyDay})
                      </option>
                    ))}
              </select>
            </div>

            <div>
              <label htmlFor="doctor-select" className="block font-label text-label-sm text-muted-burgundy mb-1.5">
                Preferred Doctor
              </label>
              <select
                id="doctor-select"
                value={preferredDoctor}
                onChange={(e) => setPreferredDoctor(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-md bg-light-surface border border-light-outline-variant font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
              >
                <option value="">Any Available Clinician</option>
                {availableDoctors.map((doc) => (
                  <option key={doc.id} value={doc.name}>
                    {doc.name} — {doc.speciality}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {selectedSpecialistMeta && (
            <div className="p-4 rounded-lg bg-light-secondary-container/40 border border-light-outline-variant flex items-center justify-between gap-3">
              <div>
                <p className="font-title text-title-md text-muted-burgundy">
                  {selectedSpecialistMeta.consultantName}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Visits on <strong>{selectedSpecialistMeta.weeklyDay}</strong> &middot; {selectedSpecialistMeta.timings}
                </p>
              </div>
              <span className="material-symbols-outlined text-headline-md text-light-secondary" aria-hidden="true">
                event_available
              </span>
            </div>
          )}

          {/* Step 3: Date & Slot */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="preferred-date" className="block font-label text-label-sm text-muted-burgundy mb-1.5">
                Preferred Date (Mon – Sun)
              </label>
              <input
                id="preferred-date"
                type="date"
                value={preferredDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setPreferredDate(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-md bg-light-surface border border-light-outline-variant font-mono text-mono-sm text-light-on-surface focus:outline-none focus:border-light-primary"
              />
            </div>

            <div>
              <label htmlFor="preferred-slot" className="block font-label text-label-sm text-muted-burgundy mb-1.5">
                Preferred Time Window
              </label>
              <select
                id="preferred-slot"
                value={preferredTimeSlot}
                onChange={(e) => setPreferredTimeSlot(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-md bg-light-surface border border-light-outline-variant font-mono text-mono-sm text-light-on-surface focus:outline-none focus:border-light-primary"
              >
                {timeSlots.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {isSundayDate && (
            <div className="p-3.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex items-center gap-2.5 font-body text-body-sm text-light-secondary">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                schedule
              </span>
              <span>Sunday OPD timing is 9:00 AM to 1:00 PM (General Dentistry &amp; acute dental care).</span>
            </div>
          )}

          {/* Step 4: Patient Details */}
          <div className="pt-2 border-t border-light-outline-variant flex flex-col gap-4">
            <p className="font-label text-label-lg text-muted-burgundy">2. Patient Contact Details</p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor="patient-name" className="block font-label text-label-sm text-muted-burgundy mb-1.5">
                  Patient Full Name *
                </label>
                <input
                  id="patient-name"
                  type="text"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="e.g., Laishram Priya Devi"
                  required
                  className="w-full px-3.5 py-2.5 rounded-md bg-light-surface border border-light-outline-variant font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="patient-age" className="block font-label text-label-sm text-muted-burgundy mb-1.5">
                    Age
                  </label>
                  <input
                    id="patient-age"
                    type="number"
                    min={0}
                    max={120}
                    value={patientAge}
                    onChange={(e) => setPatientAge(e.target.value)}
                    placeholder="34"
                    className="w-full px-3 py-2.5 rounded-md bg-light-surface border border-light-outline-variant font-mono text-mono-sm text-light-on-surface focus:outline-none focus:border-light-primary"
                  />
                </div>
                <div>
                  <label htmlFor="patient-gender" className="block font-label text-label-sm text-muted-burgundy mb-1.5">
                    Gender
                  </label>
                  <select
                    id="patient-gender"
                    value={patientGender}
                    onChange={(e) => setPatientGender(e.target.value as 'Female' | 'Male' | 'Other')}
                    className="w-full px-2.5 py-2.5 rounded-md bg-light-surface border border-light-outline-variant font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="patient-phone" className="block font-label text-label-sm text-muted-burgundy mb-1.5">
                  Mobile / WhatsApp Number *
                </label>
                <input
                  id="patient-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98620 XXXXX"
                  required
                  className="w-full px-3.5 py-2.5 rounded-md bg-light-surface border border-light-outline-variant font-mono text-mono-sm text-light-on-surface focus:outline-none focus:border-light-primary"
                />
              </div>

              <div>
                <label htmlFor="patient-email" className="block font-label text-label-sm text-muted-burgundy mb-1.5">
                  Email Address (Optional)
                </label>
                <input
                  id="patient-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="patient@example.com"
                  className="w-full px-3.5 py-2.5 rounded-md bg-light-surface border border-light-outline-variant font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                />
              </div>
            </div>

            <div>
              <label htmlFor="patient-notes" className="block font-label text-label-sm text-muted-burgundy mb-1.5">
                Symptoms or Clinical Notes (Optional)
              </label>
              <textarea
                id="patient-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Briefly describe toothache, follow-up reason, or specialist referral notes..."
                className="w-full px-3.5 py-2.5 rounded-md bg-light-surface border border-light-outline-variant font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
              />
            </div>
          </div>

          {formError && (
            <div
              role="alert"
              className="p-3.5 rounded-md bg-light-error-container text-light-on-error-container font-body text-body-sm flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                error
              </span>
              <span>{formError}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              No online payment required. Registration completed at clinic desk.
            </span>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60 transition-colors shadow-sm"
            >
              {submitting ? 'Submitting...' : 'Confirm Appointment Request'}
            </button>
          </div>
        </form>
      </div>

      {/* Right Summary Sidebar */}
      <aside className="lg:col-span-4 flex flex-col gap-6">
        {/* Check Booking Status */}
        <div className="p-6 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-4">
          <div>
            <h2 className="font-headline text-title-lg text-muted-burgundy">Check Booking Status</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
              Already booked? Enter your Reference ID and last 4 digits of your phone.
            </p>
          </div>
          <form onSubmit={handleLookup} className="flex flex-col gap-3">
            <input
              type="text"
              value={lookupRef}
              onChange={(e) => setLookupRef(e.target.value)}
              placeholder="Reference ID (e.g. SCDH-2612-104)"
              aria-label="Booking Reference ID"
              className="w-full px-3.5 py-2 rounded-md bg-light-surface border border-light-outline-variant font-mono text-mono-sm text-light-on-surface focus:outline-none focus:border-light-primary"
            />
            <input
              type="text"
              maxLength={4}
              value={lookupPhoneLast4}
              onChange={(e) => setLookupPhoneLast4(e.target.value.replace(/[^\d]/g, ''))}
              placeholder="Last 4 digits of phone"
              aria-label="Last 4 digits of phone"
              className="w-full px-3.5 py-2 rounded-md bg-light-surface border border-light-outline-variant font-mono text-mono-sm text-light-on-surface focus:outline-none focus:border-light-primary"
            />
            <button
              type="submit"
              disabled={lookupLoading}
              className="px-4 py-2.5 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-primary font-label text-label-lg hover:bg-light-surface transition-colors"
            >
              {lookupLoading ? 'Checking...' : 'Check Status'}
            </button>
          </form>

          {lookupError && (
            <p role="alert" className="font-body text-body-sm text-light-error">
              {lookupError}
            </p>
          )}

          {lookupResult && (
            <div className="p-4 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                  {lookupResult.referenceCode}
                </span>
                <span className="font-label text-label-sm text-muted-burgundy">{lookupResult.status}</span>
              </div>
              <p className="font-title text-title-md text-muted-burgundy">{lookupResult.patientName}</p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {lookupResult.serviceOrSpeciality} &middot; {lookupResult.preferredDoctor}
              </p>
              <p className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                {lookupResult.preferredDate} &middot; {lookupResult.preferredTimeSlot}
              </p>
            </div>
          )}
        </div>

        <div className="p-6 rounded-xl bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-4">
          <h2 className="font-headline text-title-lg text-muted-burgundy">OPD Desk Assistance</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Need urgent same-day dental pain relief or help confirming a specialist consultant&rsquo;s availability?
          </p>
          <div className="flex flex-col gap-2 pt-1">
            <a
              href={`tel:${clinicInfo.phone.replace(/[^+\d]/g, '')}`}
              className="inline-flex items-center gap-2 font-mono text-mono-sm text-light-primary hover:underline tabular-nums"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                call
              </span>
              <span>{clinicInfo.phone}</span>
            </a>
            <a
              href={`https://wa.me/${clinicInfo.whatsapp.replace(/[^\d]/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-label text-label-lg text-light-primary hover:underline"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                chat
              </span>
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>
      </aside>
    </div>
  );
}
