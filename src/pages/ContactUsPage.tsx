import { FormEvent, useState } from 'react';
import { BrandTitle } from '../components/BrandTitle';
import { ClinicInfo, EnquiryMessage } from '../types/clinic';

interface ContactUsPageProps {
  clinicInfo: ClinicInfo;
  onSubmitEnquiry: (enquiry: Omit<EnquiryMessage, 'id' | 'createdAt' | 'status'>) => Promise<void>;
}

export function ContactUsPage({ clinicInfo, onSubmitEnquiry }: ContactUsPageProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Dental Treatment Enquiry');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || phone.replace(/[^\d+]/g, '').length < 10 || !message.trim()) {
      setError('Please provide your name, a valid 10-digit phone number, and your message.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitEnquiry({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        subject,
        message: message.trim(),
      });
      setSubmitted(true);
      setName('');
      setPhone('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-12 lg:py-16 flex flex-col gap-10">
      <div className="flex flex-col gap-2">
        <span className="font-label text-label-sm text-light-secondary uppercase tracking-wider">
          Location &amp; Patient Support
        </span>
        <h1 className="font-headline text-headline-lg-mobile lg:text-display-lg text-muted-burgundy">
          Contact <BrandTitle text="ShijaCity Dental Hospital" />
        </h1>
        <p className="font-body text-body-lg text-light-on-surface-variant max-w-2xl">
          Reach our central Imphal clinic desk for dental OPD timings, visiting specialist confirmations, or directions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Address & Direct Contact */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="p-6 sm:p-8 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-5">
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-headline-md text-light-secondary" aria-hidden="true">
                location_on
              </span>
              <div>
                <h2 className="font-headline text-title-lg text-muted-burgundy">Clinic Address</h2>
                <p className="font-body text-body-md text-light-on-surface mt-1">{clinicInfo.streetAddress}</p>
                <p className="font-body text-body-md text-light-on-surface-variant">{clinicInfo.cityStateCountry}</p>
                {clinicInfo.registrationNo && (
                  <p className="font-mono text-mono-sm text-light-primary mt-1">
                    Reg No: {clinicInfo.registrationNo}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-start gap-3 pt-4 border-t border-light-outline-variant">
              <span className="material-symbols-outlined text-headline-md text-light-primary" aria-hidden="true">
                schedule
              </span>
              <div>
                <h3 className="font-headline text-title-md text-muted-burgundy">OPD Hours</h3>
                <p className="font-body text-body-md text-light-on-surface mt-0.5">{clinicInfo.openingHours}</p>
                <p className="font-body text-body-sm text-light-secondary font-medium">
                  {clinicInfo.sundayHours || 'Sunday OPD: 09:00 AM – 01:00 PM'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 pt-4 border-t border-light-outline-variant">
              <span className="material-symbols-outlined text-headline-md text-light-primary" aria-hidden="true">
                call
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="font-headline text-title-md text-muted-burgundy">Phone &amp; Email</h3>
                <a
                  href={`tel:${clinicInfo.phone.replace(/[^+\d]/g, '')}`}
                  className="font-mono text-mono-sm text-light-primary hover:underline tabular-nums"
                >
                  {clinicInfo.phone}
                </a>
                <a
                  href={`mailto:${clinicInfo.email}`}
                  className="font-body text-body-sm text-light-on-surface-variant hover:underline"
                >
                  {clinicInfo.email}
                </a>
              </div>
            </div>

            <div className="pt-2">
              <a
                href={`https://wa.me/${clinicInfo.whatsapp.replace(/[^\d]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  chat
                </span>
                <span>Message on WhatsApp</span>
              </a>
            </div>
          </div>

          <div className="p-6 rounded-xl bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-2">
            <p className="font-title text-title-md text-muted-burgundy">Hospital Registration &amp; Desk</p>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {clinicInfo.name}
              {clinicInfo.registrationNo ? ` (Reg No: ${clinicInfo.registrationNo})` : ''} — {clinicInfo.streetAddress},{' '}
              {clinicInfo.cityLabel}. Full-service dental operating rooms, implant center, and outpatient specialist
              care.
            </p>
          </div>
        </div>

        {/* Right: Enquiry Form */}
        <div className="lg:col-span-7">
          <div className="p-6 sm:p-8 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm">
            <h2 className="font-headline text-headline-md text-muted-burgundy">Send a General Enquiry</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-1 mb-6">
              Our reception desk typically responds within 2 working hours.
            </p>

            {submitted && (
              <div
                role="status"
                className="mb-6 p-4 rounded-lg bg-success/10 border border-success/30 text-success flex items-center gap-3"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  check_circle
                </span>
                <p className="font-body text-body-md">
                  Your enquiry has been saved for the reception desk. We will contact you shortly.
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block font-label text-label-sm text-muted-burgundy mb-1.5">
                    Your Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    required
                    className="w-full px-3.5 py-2.5 rounded-md bg-light-surface border border-light-outline-variant font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                  />
                </div>
                <div>
                  <label htmlFor="contact-phone" className="block font-label text-label-sm text-muted-burgundy mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98620 XXXXX"
                    required
                    className="w-full px-3.5 py-2.5 rounded-md bg-light-surface border border-light-outline-variant font-mono text-mono-sm text-light-on-surface focus:outline-none focus:border-light-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-email" className="block font-label text-label-sm text-muted-burgundy mb-1.5">
                    Email (Optional)
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-md bg-light-surface border border-light-outline-variant font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                  />
                </div>
                <div>
                  <label htmlFor="contact-subject" className="block font-label text-label-sm text-muted-burgundy mb-1.5">
                    Topic
                  </label>
                  <select
                    id="contact-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-md bg-light-surface border border-light-outline-variant font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                  >
                    <option value="Dental Treatment Enquiry">Dental Treatment Enquiry</option>
                    <option value="Visiting Specialist Schedule">Visiting Specialist Schedule</option>
                    <option value="Fee & Insurance Guidance">Fee &amp; Insurance Guidance</option>
                    <option value="Feedback">Feedback</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="contact-message" className="block font-label text-label-sm text-muted-burgundy mb-1.5">
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can our clinic team assist you?"
                  required
                  className="w-full px-3.5 py-2.5 rounded-md bg-light-surface border border-light-outline-variant font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                />
              </div>

              {error && (
                <p role="alert" className="font-body text-body-sm text-light-error">
                  {error}
                </p>
              )}

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60 transition-colors"
                >
                  {submitting ? 'Sending...' : 'Submit Enquiry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
