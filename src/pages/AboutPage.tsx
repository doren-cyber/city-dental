import { OFFICIAL_EQUIPMENT_LIST, STITCH_IMAGES } from '../data/clinicData';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { BookingPrefill, ClinicInfo, PageRoute } from '../types/clinic';

interface AboutPageProps {
  clinicInfo: ClinicInfo;
  onNavigate: (route: PageRoute, prefill?: BookingPrefill) => void;
}

export function AboutPage({ clinicInfo, onNavigate }: AboutPageProps) {
  const equipmentList =
    clinicInfo.equippedWith && clinicInfo.equippedWith.length > 0
      ? clinicInfo.equippedWith
      : OFFICIAL_EQUIPMENT_LIST;

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-12 lg:py-16 flex flex-col gap-12">
      {/* Page Intro */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center bg-light-surface-container-lowest p-8 lg:p-12 rounded-xl border border-light-outline-variant shadow-sm">
        <div className="lg:col-span-6 flex flex-col gap-4">
          <span className="font-label text-label-sm text-light-secondary uppercase tracking-wider">
            Our Heritage &amp; Clinical Mission
          </span>
          <h1 className="font-headline text-headline-lg-mobile lg:text-display-lg text-muted-burgundy text-balance">
            Hospital-Grade Dental &amp; Specialist Care in Central Imphal
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
            {clinicInfo.name} is an independent full-service dental hospital and multi-speciality outpatient center at{' '}
            {clinicInfo.streetAddress}, {clinicInfo.cityStateCountry}.
          </p>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            Our clinical team pairs experienced general dental surgeons with MDS specialists across Oral &amp;
            Maxillofacial Surgery, Prosthodontics, Endodontics, Periodontics, Paediatric Dentistry, and Orthodontics under
            one calm roof.
          </p>
          {clinicInfo.registrationNo && (
            <p className="font-mono text-mono-sm text-light-primary">
              Reg No: {clinicInfo.registrationNo}
            </p>
          )}
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('book-appointment')}
              className="px-5 py-3 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors"
            >
              Book an Appointment
            </button>
            <button
              type="button"
              onClick={() => onNavigate('our-doctors')}
              className="px-5 py-3 rounded-md bg-light-surface-container-low text-light-primary border border-light-outline-variant font-label text-label-lg hover:bg-light-surface transition-colors"
            >
              Meet Our Team
            </button>
          </div>
        </div>
        <div className="lg:col-span-6">
          <ImageWithFallback
            src={STITCH_IMAGES.heroClinic}
            alt="Shija City Dental Hospitals Clinical Suite"
            className="w-full h-80 lg:h-96 object-cover rounded-xl border border-light-outline-variant"
            fallbackIcon="local_hospital"
            fallbackTitle="Shija City Dental Hospitals"
          />
        </div>
      </section>

      {/* Clinical Standards Grid */}
      <section className="flex flex-col gap-6">
        <div>
          <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-muted-burgundy">
            Clinical Pillars &amp; Sterilization Protocol
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1 max-w-prose">
            Every operatory follows institutional infection control, radiation safety, and transparent patient consent.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-3">
            <span className="material-symbols-outlined text-headline-md text-light-primary" aria-hidden="true">
              verified_user
            </span>
            <h3 className="font-headline text-title-lg text-muted-burgundy">Class-B Autoclave Sterilization</h3>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Every handpiece and surgical instrument undergoes ultrasonic cleaning, sealed pouching, and vacuum Class-B
              autoclave cycles with biological spore monitoring.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-3">
            <span className="material-symbols-outlined text-headline-md text-light-primary" aria-hidden="true">
              radiology
            </span>
            <h3 className="font-headline text-title-lg text-muted-burgundy">Low-Dose Digital Imaging</h3>
            <p className="font-body text-body-md text-light-on-surface-variant">
              On-site digital RVG and panoramic OPG imaging drastically reduce radiation exposure while providing instant
              chairside visual clarity for patients.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-3">
            <span className="material-symbols-outlined text-headline-md text-light-secondary" aria-hidden="true">
              hub
            </span>
            <h3 className="font-headline text-title-lg text-muted-burgundy">Multi-Speciality Coordination</h3>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Coordinated care between General Dentistry and six specialized MDS departments, conscious sedation support,
              and dedicated implant suites on-site.
            </p>
          </div>
        </div>
      </section>

      {/* Equipped With Section (Official Clinical Infrastructure) */}
      <section className="p-6 sm:p-8 lg:p-10 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-6">
        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-light-primary uppercase tracking-wider">
            Clinical Infrastructure &amp; Diagnostics
          </span>
          <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-muted-burgundy">
            Equipped With
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
            Advanced surgical, microscopic, 3D radiographic, and sterilization infrastructure at {clinicInfo.name}.
          </p>
        </div>

        <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {equipmentList.map((item, idx) => (
            <li
              key={item}
              className="p-4 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex items-start gap-3"
            >
              <span className="w-7 h-7 rounded-full bg-light-primary text-light-on-primary font-mono text-mono-sm flex items-center justify-center shrink-0 tabular-nums">
                {idx + 1}
              </span>
              <span className="font-body text-body-md text-light-on-surface">{item}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Facility Equipment Showcase */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-light-surface-container-low p-8 rounded-xl border border-light-outline-variant">
        <div className="lg:col-span-5">
          <ImageWithFallback
            src={STITCH_IMAGES.dentalEquipment}
            alt="Precision dental instrumentation and digital imaging"
            className="w-full h-64 object-cover rounded-lg border border-light-outline-variant"
            fallbackIcon="biotech"
            fallbackTitle="Modern Dental Instrumentation"
          />
        </div>
        <div className="lg:col-span-7 flex flex-col gap-4">
          <span className="font-label text-label-sm text-light-primary uppercase tracking-wider">
            Patient-Centric Environment
          </span>
          <h2 className="font-headline text-headline-md text-muted-burgundy">
            Designed to Ease Dental Anxiety
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            From warm acoustic interiors and conscious sedation support to clear pre-treatment cost and procedure
            explanations, we make sure every adult and child feels heard, comfortable, and informed throughout their visit.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant">
              <p className="font-headline text-headline-md text-light-primary tabular-nums">10</p>
              <p className="font-body text-body-sm text-light-on-surface-variant">Operating Rooms</p>
            </div>
            <div className="p-4 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant">
              <p className="font-headline text-headline-md text-light-secondary tabular-nums">8</p>
              <p className="font-body text-body-sm text-light-on-surface-variant">Dental Departments</p>
            </div>
            <div className="p-4 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant">
              <p className="font-headline text-headline-md text-muted-burgundy tabular-nums">7 Days</p>
              <p className="font-body text-body-sm text-light-on-surface-variant">Sun OPD 9 AM – 1 PM</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
