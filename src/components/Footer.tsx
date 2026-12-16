import scdhLogo from '../assets/scdh_logo.png';
import { BookingPrefill, ClinicInfo, PageRoute } from '../types/clinic';
import { BrandTitle } from './BrandTitle';

interface FooterProps {
  clinicInfo: ClinicInfo;
  onNavigate: (route: PageRoute, prefill?: BookingPrefill) => void;
}

export function Footer({ clinicInfo, onNavigate }: FooterProps) {
  return (
    <footer className="bg-light-surface-container-low text-light-on-surface border-t border-light-outline-variant mt-12">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2 flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/assets/aistudio/SCDH_logo_Original_6b116ddb.png"
              onError={(e) => {
                if (e.currentTarget.src !== scdhLogo) {
                  e.currentTarget.src = scdhLogo;
                }
              }}
              alt="Shija City Dental Hospitals Logo"
              className="h-11 w-auto object-contain shrink-0 rounded-md bg-white p-1 border border-light-outline-variant/50"
            />
            <BrandTitle
              text="ShijaCity Dental Hospital"
              showMeiteiMayek
              className="text-[19px] sm:text-[21px]"
            />
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant max-w-md">
            {clinicInfo.tagline
              ? `“${clinicInfo.tagline}” — `
              : ''}
            Independent multi-speciality dental hospital &amp; outpatient care center in {clinicInfo.cityLabel}.
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            {clinicInfo.streetAddress}, {clinicInfo.cityStateCountry}
            {clinicInfo.registrationNo ? ` · Reg No: ${clinicInfo.registrationNo}` : ''}
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            {clinicInfo.openingHours}
            {clinicInfo.sundayHours ? ` · ${clinicInfo.sundayHours}` : ''}
          </p>
        </div>

        <div className="flex flex-col gap-2 items-start">
          <span className="font-label text-label-lg text-muted-burgundy">Patient Links</span>
          <button
            type="button"
            onClick={() => onNavigate('dental-services')}
            className="font-body text-body-sm text-light-primary hover:underline text-left"
          >
            Dental Services
          </button>
          <button
            type="button"
            onClick={() => onNavigate('visiting-specialists')}
            className="font-body text-body-sm text-light-primary hover:underline text-left"
          >
            Specialist Clinics
          </button>
          <button
            type="button"
            onClick={() => onNavigate('opd-schedule')}
            className="font-body text-body-sm text-light-primary hover:underline text-left"
          >
            OPD Schedule
          </button>
          <button
            type="button"
            onClick={() => onNavigate('our-doctors')}
            className="font-body text-body-sm text-light-primary hover:underline text-left"
          >
            Our Doctors
          </button>
          <button
            type="button"
            onClick={() => onNavigate('book-appointment')}
            className="font-body text-body-sm text-light-primary hover:underline text-left"
          >
            Book Appointment
          </button>
        </div>

        <div className="flex flex-col gap-2 items-start">
          <span className="font-label text-label-lg text-muted-burgundy">Clinic &amp; Portal</span>
          <button
            type="button"
            onClick={() => onNavigate('about-us')}
            className="font-body text-body-sm text-light-primary hover:underline text-left"
          >
            About Us
          </button>
          <button
            type="button"
            onClick={() => onNavigate('contact-us')}
            className="font-body text-body-sm text-light-primary hover:underline text-left"
          >
            Contact Us
          </button>
          <button
            type="button"
            onClick={() => onNavigate('admin-dashboard')}
            className="font-body text-body-sm text-light-primary hover:underline mt-2 inline-flex items-center gap-1.5 text-left"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              admin_panel_settings
            </span>
            <span>IT / Admin Dashboard</span>
          </button>
        </div>
      </div>

      <div className="border-t border-light-outline-variant py-4 px-5 sm:px-8 lg:px-10 text-center font-body text-body-sm text-light-on-surface-variant">
        <span className="text-muted-burgundy font-medium">
          <BrandTitle text={clinicInfo.name} />
        </span>{' '}
        &middot; {clinicInfo.streetAddress}, {clinicInfo.cityLabel}
        {clinicInfo.registrationNo ? ` · Reg No: ${clinicInfo.registrationNo}` : ''}
      </div>
    </footer>
  );
}
