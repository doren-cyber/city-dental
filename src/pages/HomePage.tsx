import { STITCH_IMAGES } from '../data/clinicData';
import { BrandTitle } from '../components/BrandTitle';
import { ImageWithFallback } from '../components/ImageWithFallback';
import {
  BookingPrefill,
  ClinicInfo,
  DentalService,
  DoctorProfile,
  OpdScheduleSlot,
  PageRoute,
  VisitingSpeciality,
} from '../types/clinic';

interface HomePageProps {
  clinicInfo: ClinicInfo;
  dentalServices: DentalService[];
  visitingSpecialists: VisitingSpeciality[];
  opdSchedule: OpdScheduleSlot[];
  doctors: DoctorProfile[];
  onNavigate: (route: PageRoute, prefill?: BookingPrefill) => void;
}

export function HomePage({
  clinicInfo,
  dentalServices,
  visitingSpecialists,
  opdSchedule,
  doctors,
  onNavigate,
}: HomePageProps) {
  const featuredServices = dentalServices.filter((s) => s.featured).slice(0, 3);
  const previewDoctors = [
    doctors.find((d) => d.experience.toLowerCase().includes('senior dental surgeon')) ?? doctors[0],
    doctors.find((d) => d.qualification.includes('MDS')) ?? doctors[1],
  ].filter(Boolean) as DoctorProfile[];

  const summarySchedule = opdSchedule.slice(0, 3);

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <BrandTitle
                text="ShijaCity Dental Hospital"
                showMeiteiMayek
                className="text-[22px] sm:text-[26px]"
              />
              <div className="inline-flex items-center gap-2 self-start px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant">
                <span className="material-symbols-outlined text-title-md text-light-secondary" aria-hidden="true">
                  dentistry
                </span>
                <span className="font-label text-label-sm text-light-on-surface">
                  {clinicInfo.tagline || 'Transforming Oral Health & Aesthetics'}
                </span>
              </div>
            </div>

            <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-muted-burgundy text-balance">
              Your Smile, Our Priority
            </h1>

            <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
              Advanced Dental Care and Trusted Specialist Consultations, Closer to You.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('book-appointment')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-150 shadow-sm whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  calendar_month
                </span>
                <span className="font-label text-label-lg">Book an Appointment</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('opd-schedule')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-light-surface-container-lowest text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-150 whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  schedule
                </span>
                <span className="font-label text-label-lg">View OPD Schedule</span>
              </button>
            </div>

            {/* Two-pillar summary strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
              <button
                type="button"
                onClick={() => onNavigate('dental-services')}
                className="text-left p-4 rounded-lg bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary transition-colors duration-150"
              >
                <p className="font-label text-label-sm text-light-primary">PRIMARY FOCUS</p>
                <p className="font-title text-title-md text-muted-burgundy mt-1">Daily &amp; Sunday Dental OPD</p>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                  Mon–Sat (8:30 AM–6 PM) &amp; Sunday OPD (9:00 AM–1:00 PM).
                </p>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('visiting-specialists')}
                className="text-left p-4 rounded-lg bg-light-surface-container-low border border-light-outline-variant hover:border-light-secondary transition-colors duration-150"
              >
                <p className="font-label text-label-sm text-light-secondary">SPECIALIZED DEPARTMENTS</p>
                <p className="font-title text-title-md text-muted-burgundy mt-1">MDS Specialist Clinics</p>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                  6 specialized MDS dental clinics on scheduled weekly days.
                </p>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-xl overflow-hidden border border-light-outline-variant shadow-md bg-light-surface-container-low">
              <ImageWithFallback
                src={STITCH_IMAGES.heroClinic}
                alt="Modern dental clinic suite at Shija City Dental Hospitals"
                className="w-full h-80 lg:h-[440px] object-cover"
                fallbackIcon="local_hospital"
                fallbackTitle="Shija City Dental Hospitals Suite"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Introduction to Shija City Dental Hospitals */}
      <section className="py-12 lg:py-16 px-5 sm:px-8 lg:px-10 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-light-surface-container-lowest p-8 lg:p-10 rounded-xl border border-light-outline-variant shadow-sm">
          <div className="lg:col-span-5">
            <ImageWithFallback
              src={STITCH_IMAGES.dentalEquipment}
              alt="Modern dental equipment and digital imaging at Shija City Dental Hospitals"
              className="w-full h-64 object-cover rounded-lg border border-light-outline-variant"
              fallbackIcon="biotech"
              fallbackTitle="Digital Dental Imaging & Equipment"
            />
          </div>
          <div className="lg:col-span-7 flex flex-col gap-4">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-muted-burgundy">
              Dedicated Dental Excellence in Central Imphal
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
              {clinicInfo.name} is an independent multi-speciality dental hospital located at {clinicInfo.streetAddress},{' '}
              {clinicInfo.cityLabel}. Equipped with 10 functional operating rooms, a dedicated implant suite, and
              advanced 3D imaging, our 20 dental surgeons and MDS specialists deliver daily and scheduled care under one
              roof.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('about-us')}
                className="inline-flex items-center gap-2 font-label text-label-lg text-light-primary hover:underline"
              >
                <span>Read About Our Clinic &amp; Heritage</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Featured Dental Services */}
      <section className="py-12 lg:py-16 px-5 sm:px-8 lg:px-10 max-w-7xl mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-sm text-light-primary uppercase tracking-wider">
              Daily Dental OPD
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-muted-burgundy">
              Featured Dental Services
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
              Evidence-based dental treatments delivered daily in a calm, sterile clinical environment.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('dental-services')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-primary hover:bg-light-surface-container-low font-label text-label-lg transition-colors duration-150 whitespace-nowrap"
          >
            <span>Explore All {dentalServices.length} Dental Services</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {featuredServices.map((service) => (
            <article
              key={service.id}
              className="flex flex-col justify-between gap-4 p-6 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant shadow-sm h-full"
            >
              <div className="flex flex-col gap-4">
                <ImageWithFallback
                  src={service.imageUrl}
                  alt={service.title}
                  className="w-full h-48 object-cover rounded-md"
                  fallbackIcon={service.icon}
                  fallbackTitle={service.title}
                />
                <div>
                  <h3 className="font-headline text-title-lg text-muted-burgundy">{service.title}</h3>
                  <p className="font-body text-body-md text-light-on-surface-variant mt-1.5">
                    {service.shortDescription}
                  </p>
                </div>
              </div>
              <footer className="flex items-center justify-between gap-3 pt-4 border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => onNavigate('dental-services')}
                  className="font-label text-label-lg text-light-primary hover:underline"
                >
                  Learn More
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate('book-appointment', {
                      type: 'dental',
                      serviceOrSpeciality: service.title,
                    })
                  }
                  className="inline-flex items-center justify-center px-4 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-150 whitespace-nowrap"
                >
                  Book Dental
                </button>
              </footer>
            </article>
          ))}
        </div>
      </section>

      {/* 4. Why Choose Us */}
      <section className="py-12 lg:py-16 bg-light-surface-container-low border-y border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <div className="mb-10">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-muted-burgundy">
              Why Choose <BrandTitle text="ShijaCity Dental Hospital" />
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant mt-2 max-w-prose">
              Hospital-grade standards combined with convenient city access in Imphal.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-3">
              <div className="w-11 h-11 rounded-md bg-light-surface-container-low text-light-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  shield
                </span>
              </div>
              <h3 className="font-headline text-title-md text-muted-burgundy">10 Functional Operating Rooms</h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Full-scale dental hospital suites with a dedicated Implant Operating Room and conscious sedation.
              </p>
            </div>

            <div className="p-6 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-3">
              <div className="w-11 h-11 rounded-md bg-light-surface-container-low text-light-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  cleaning_services
                </span>
              </div>
              <h3 className="font-headline text-title-md text-muted-burgundy">10 OTs &amp; Class-B Sterilization</h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                10 operating rooms, dedicated Implant OT, CBCT/OPG/RVG imaging, and B-Class autoclave sterilization.
              </p>
            </div>

            <div className="p-6 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-3">
              <div className="w-11 h-11 rounded-md bg-light-surface-container-low text-light-secondary flex items-center justify-center">
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  medical_services
                </span>
              </div>
              <h3 className="font-headline text-title-md text-muted-burgundy">MDS Dental Specialists</h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Six dedicated MDS specialty dental departments consulting right at our Keishampat hospital.
              </p>
            </div>

            <div className="p-6 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-3">
              <div className="w-11 h-11 rounded-md bg-light-surface-container-low text-light-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  favorite
                </span>
              </div>
              <h3 className="font-headline text-title-md text-muted-burgundy">Patient-First Comfort</h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Transparent treatment explanations, gentle care, and organized OPD appointment scheduling.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. MDS Specialist Dental Clinics */}
      <section className="py-12 lg:py-16 px-5 sm:px-8 lg:px-10 max-w-7xl mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-sm text-light-secondary uppercase tracking-wider">
              Specialized Dental Departments
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-muted-burgundy">
              MDS Specialist Dental Clinics
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
              Senior MDS dental specialists lead scheduled outpatient clinics across six clinical dental specialities.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('visiting-specialists')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-primary hover:bg-light-surface-container-low font-label text-label-lg transition-colors duration-150 whitespace-nowrap"
          >
            <span>View All {visitingSpecialists.length} Specialities</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visitingSpecialists.map((spec) => {
            const singleDoctor =
              !spec.consultantName.includes('&') && !spec.consultantName.includes(',')
                ? spec.consultantName
                : undefined;
            return (
              <button
                key={spec.id}
                type="button"
                onClick={() =>
                  onNavigate('book-appointment', {
                    type: 'specialist',
                    serviceOrSpeciality: spec.speciality,
                    preferredDoctor: singleDoctor,
                  })
                }
              className="text-left p-6 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-secondary transition-colors duration-150 flex flex-col gap-2 group"
            >
              <div className="flex items-center justify-between gap-2 w-full">
                <span className="material-symbols-outlined text-headline-md text-light-secondary" aria-hidden="true">
                  {spec.icon}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                  {spec.weeklyDay}
                </span>
              </div>
              <h3 className="font-headline text-title-lg text-muted-burgundy mt-2 group-hover:text-light-primary transition-colors">
                {spec.speciality}
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">{spec.consultantName}</p>
              <p className="font-mono text-mono-sm text-light-primary tabular-nums mt-1">{spec.timings}</p>
            </button>
            );
          })}
        </div>
      </section>

      {/* 6. Upcoming OPD Schedule & Meet Our Doctors */}
      <section className="py-12 lg:py-16 px-5 sm:px-8 lg:px-10 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Upcoming OPD Schedule Summary */}
        <div className="lg:col-span-7 p-6 sm:p-8 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col justify-between gap-6">
          <div>
            <h2 className="font-headline text-headline-md text-muted-burgundy">Upcoming OPD Schedule</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
              General Dentistry runs every day; MDS Specialists consult on assigned weekly days.
            </p>
            <div className="mt-6 divide-y divide-light-outline-variant border-t border-b border-light-outline-variant">
              {summarySchedule.map((slot) => (
                <div key={slot.id} className="py-3.5 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-title text-title-md text-muted-burgundy">{slot.title}</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {slot.teamOrDoctor} &middot; {slot.days}
                    </p>
                  </div>
                  <span
                    className={`font-mono text-mono-sm tabular-nums ${
                      slot.department === 'Daily Dental OPD' ? 'text-light-primary' : 'text-light-secondary'
                    }`}
                  >
                    {slot.timings}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => onNavigate('opd-schedule')}
              className="inline-flex items-center gap-2 font-label text-label-lg text-light-primary hover:underline"
            >
              <span>View Full Weekly OPD Timetable</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_forward
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('book-appointment')}
              className="px-4 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-150 whitespace-nowrap"
            >
              Request Slot
            </button>
          </div>
        </div>

        {/* Meet Our Doctors Preview */}
        <div className="lg:col-span-5 p-6 sm:p-8 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col justify-between gap-6">
          <div>
            <h2 className="font-headline text-headline-md text-muted-burgundy">Meet Our Doctors</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
              Senior dental surgeons and MDS specialty consultants.
            </p>
            <div className="mt-6 flex flex-col gap-4">
              {previewDoctors.map((doc) => {
                const isSpecialist = doc.qualification.includes('MDS');
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() =>
                      onNavigate('book-appointment', {
                        type: isSpecialist ? 'specialist' : 'dental',
                        serviceOrSpeciality: doc.speciality,
                        preferredDoctor: doc.name,
                      })
                    }
                    className="text-left flex items-center gap-4 p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary transition-colors"
                  >
                    <ImageWithFallback
                      src={doc.imageUrl}
                      alt={doc.name}
                      className="w-14 h-14 rounded-full object-cover object-top border border-light-outline-variant shrink-0"
                      fallbackIcon="person"
                      fallbackTitle={doc.name}
                    />
                    <div>
                      <p className="font-title text-title-md text-muted-burgundy">{doc.name}</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">{doc.speciality}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('our-doctors')}
            className="inline-flex items-center gap-2 font-label text-label-lg text-light-primary hover:underline self-start"
          >
            <span>View All {doctors.length} Doctors</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>
      </section>

      {/* 7. Location and Contact Information */}
      <section className="py-12 px-5 sm:px-8 lg:px-10 max-w-7xl mx-auto">
        <div className="p-8 rounded-xl bg-light-surface-container-low text-light-on-surface border border-light-outline-variant shadow-sm grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-sm text-light-secondary uppercase tracking-wider">Visit Us</span>
            <h2 className="font-headline text-headline-md text-muted-burgundy">
              <BrandTitle text="ShijaCity Dental Hospital" showMeiteiMayek className="text-[20px] sm:text-[22px]" />
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {clinicInfo.streetAddress}, {clinicInfo.cityStateCountry}
            </p>
            {clinicInfo.registrationNo && (
              <p className="font-mono text-mono-sm text-light-on-surface-variant">
                Reg No: {clinicInfo.registrationNo}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-label text-label-sm text-light-secondary uppercase tracking-wider">
              Clinic Hours &amp; Phone
            </span>
            <p className="font-body text-body-md text-light-on-surface">{clinicInfo.openingHours}</p>
            {clinicInfo.sundayHours && (
              <p className="font-body text-body-sm text-light-secondary font-medium">{clinicInfo.sundayHours}</p>
            )}
            <a
              href={`tel:${clinicInfo.phone.replace(/[^+\d]/g, '')}`}
              className="font-mono text-mono-sm text-light-primary hover:underline tabular-nums"
            >
              {clinicInfo.phone}
            </a>
          </div>

          <div className="flex flex-wrap md:justify-end gap-3">
            <button
              type="button"
              onClick={() => onNavigate('contact-us')}
              className="px-5 py-3 rounded-md bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-label text-label-lg hover:bg-light-surface transition-colors duration-150 whitespace-nowrap"
            >
              Location &amp; Enquiry
            </button>
            <a
              href={`https://wa.me/${clinicInfo.whatsapp.replace(/[^\d]/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-150 whitespace-nowrap"
            >
              WhatsApp Us
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
