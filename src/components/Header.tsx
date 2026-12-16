import { useState } from 'react';
import scdhLogo from '../assets/scdh_logo.png';
import { BookingPrefill, ClinicInfo, PageRoute } from '../types/clinic';
import { BrandTitle } from './BrandTitle';

interface HeaderProps {
  currentRoute: PageRoute;
  clinicInfo: ClinicInfo;
  onNavigate: (route: PageRoute, prefill?: BookingPrefill) => void;
}

const NAV_ITEMS: { route: PageRoute; label: string }[] = [
  { route: 'home', label: 'Home' },
  { route: 'about-us', label: 'About Us' },
  { route: 'dental-services', label: 'Dental Services' },
  { route: 'visiting-specialists', label: 'Specialist Clinics' },
  { route: 'opd-schedule', label: 'OPD Schedule' },
  { route: 'our-doctors', label: 'Our Doctors' },
  { route: 'contact-us', label: 'Contact Us' },
];

export function Header({ currentRoute, clinicInfo, onNavigate }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (route: PageRoute, prefill?: BookingPrefill) => {
    setMobileMenuOpen(false);
    onNavigate(route, prefill);
  };

  return (
    <>
      {/* Top Utility Bar */}
      <div className="bg-light-surface-container-low text-light-on-surface py-2.5 px-5 sm:px-8 lg:px-10 border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-body-sm">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                verified
              </span>
              <span>
                {clinicInfo.tagline || 'Transforming Oral Health & Aesthetics'} &middot;{' '}
                {clinicInfo.registrationNo ? `Reg No: ${clinicInfo.registrationNo}` : clinicInfo.cityLabel}
              </span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href={`tel:${clinicInfo.phone.replace(/[^+\d]/g, '')}`}
              className="inline-flex items-center gap-1.5 text-light-primary hover:underline transition-colors duration-150 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                call
              </span>
              <span className="font-mono text-mono-sm tabular-nums">{clinicInfo.phone}</span>
            </a>
            <a
              href={`https://wa.me/${clinicInfo.whatsapp.replace(/[^\d]/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-light-primary hover:underline transition-colors duration-150 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                chat
              </span>
              <span className="font-label text-label-sm">WhatsApp Enquiry</span>
            </a>
          </div>
        </div>
      </div>

      {/* Primary Navigation Header */}
      <header className="sticky top-0 z-40 bg-light-surface-container-lowest border-b border-light-outline-variant shadow-sm">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 h-20 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-3 shrink-0 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary rounded-md"
          >
            <img
              src="/assets/aistudio/SCDH_logo_Original_6b116ddb.png"
              onError={(e) => {
                if (e.currentTarget.src !== scdhLogo) {
                  e.currentTarget.src = scdhLogo;
                }
              }}
              alt="Shija City Dental Hospitals Logo"
              className="h-12 w-auto object-contain shrink-0"
            />
            <div className="flex flex-col">
              <BrandTitle
                text={clinicInfo.shortName}
                showMeiteiMayek
                className="text-[14px] sm:text-[16px] xl:text-[17px]"
              />
              <span className="font-label text-[11px] text-light-primary leading-tight mt-0.5 whitespace-nowrap">
                {clinicInfo.cityLabel}
              </span>
            </div>
          </button>

          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-0.5 xl:gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = currentRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNavClick(item.route)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-2.5 xl:px-3 py-2 rounded-md font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                    isActive
                      ? 'bg-light-surface-container-low text-light-primary'
                      : 'text-light-on-surface-variant hover:text-light-primary hover:bg-light-surface-container-low'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleNavClick('book-appointment')}
              className="hidden sm:inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-150 shadow-sm whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                calendar_month
              </span>
              <span className="font-label text-label-lg">Book Appointment</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle Menu"
              aria-expanded={mobileMenuOpen}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-md border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low transition-colors"
            >
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-light-surface-container-lowest border-t border-light-outline-variant px-5 py-5 shadow-md">
            <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive = currentRoute === item.route;
                return (
                  <button
                    key={item.route}
                    type="button"
                    onClick={() => handleNavClick(item.route)}
                    className={`w-full text-left px-3 py-2.5 rounded-md font-label text-label-lg transition-colors ${
                      isActive
                        ? 'bg-light-surface-container-low text-light-primary'
                        : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => handleNavClick('book-appointment')}
                className="mt-2 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  calendar_month
                </span>
                <span>Book an Appointment</span>
              </button>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
