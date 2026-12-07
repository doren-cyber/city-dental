import { useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import {
  DEFAULT_APPOINTMENTS,
  DEFAULT_CLINIC_INFO,
  DEFAULT_DENTAL_SERVICES,
  DEFAULT_DOCTORS,
  DEFAULT_OPD_SCHEDULE,
  DEFAULT_VISITING_SPECIALISTS,
} from './data/clinicData';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { BookAppointmentPage } from './pages/BookAppointmentPage';
import { ContactUsPage } from './pages/ContactUsPage';
import { DentalServicesPage } from './pages/DentalServicesPage';
import { HomePage } from './pages/HomePage';
import { OpdSchedulePage } from './pages/OpdSchedulePage';
import { OurDoctorsPage } from './pages/OurDoctorsPage';
import { VisitingSpecialistsPage } from './pages/VisitingSpecialistsPage';
import {
  AppointmentRequest,
  AppointmentStatus,
  BookingPrefill,
  ClinicInfo,
  EnquiryMessage,
  OpdScheduleSlot,
  PageRoute,
  VisitingSpeciality,
} from './types/clinic';

const STORAGE_KEY = 'shija_city_dental_state_v1';

interface PersistedClinicState {
  clinicInfo: ClinicInfo;
  visitingSpecialists: VisitingSpeciality[];
  opdSchedule: OpdScheduleSlot[];
  appointments: AppointmentRequest[];
  enquiries: EnquiryMessage[];
}

function loadInitialState(): PersistedClinicState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedClinicState>;
      return {
        clinicInfo: parsed.clinicInfo ?? DEFAULT_CLINIC_INFO,
        visitingSpecialists: parsed.visitingSpecialists ?? DEFAULT_VISITING_SPECIALISTS,
        opdSchedule: parsed.opdSchedule ?? DEFAULT_OPD_SCHEDULE,
        appointments: parsed.appointments ?? DEFAULT_APPOINTMENTS,
        enquiries: parsed.enquiries ?? [],
      };
    }
  } catch {
    // Fallback cleanly to defaults
  }
  return {
    clinicInfo: DEFAULT_CLINIC_INFO,
    visitingSpecialists: DEFAULT_VISITING_SPECIALISTS,
    opdSchedule: DEFAULT_OPD_SCHEDULE,
    appointments: DEFAULT_APPOINTMENTS,
    enquiries: [],
  };
}

const VALID_ROUTES: PageRoute[] = [
  'home',
  'about-us',
  'dental-services',
  'visiting-specialists',
  'opd-schedule',
  'our-doctors',
  'book-appointment',
  'contact-us',
  'admin-dashboard',
];

function getRouteFromHash(): PageRoute {
  const hash = window.location.hash.replace(/^#\/?/, '') as PageRoute;
  return VALID_ROUTES.includes(hash) ? hash : 'home';
}

export default function App() {
  const [currentRoute, setCurrentRoute] = useState<PageRoute>(() => getRouteFromHash());
  const [bookingPrefill, setBookingPrefill] = useState<BookingPrefill | null>(null);
  const [state, setState] = useState<PersistedClinicState>(() => loadInitialState());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentRoute(getRouteFromHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleNavigate = (route: PageRoute, prefill?: BookingPrefill) => {
    setBookingPrefill(prefill ?? null);
    setCurrentRoute(route);
    window.location.hash = route === 'home' ? '' : `#/${route}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreateAppointment = (
    request: Omit<AppointmentRequest, 'id' | 'referenceCode' | 'status' | 'createdAt'>
  ): AppointmentRequest => {
    const randomDigits = Math.floor(100 + Math.random() * 900);
    const created: AppointmentRequest = {
      ...request,
      id: `apt-${Date.now()}`,
      referenceCode: `SCDH-2612-${randomDigits}`,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      appointments: [created, ...prev.appointments],
    }));
    return created;
  };

  const handleUpdateAppointmentStatus = (id: string, status: AppointmentStatus) => {
    setState((prev) => ({
      ...prev,
      appointments: prev.appointments.map((apt) => (apt.id === id ? { ...apt, status } : apt)),
    }));
  };

  const handleUpdateOpdSlot = (updatedSlot: OpdScheduleSlot) => {
    setState((prev) => ({
      ...prev,
      opdSchedule: prev.opdSchedule.map((slot) => (slot.id === updatedSlot.id ? updatedSlot : slot)),
    }));
  };

  const handleUpdateVisitingSpeciality = (updatedSpec: VisitingSpeciality) => {
    setState((prev) => ({
      ...prev,
      visitingSpecialists: prev.visitingSpecialists.map((spec) =>
        spec.id === updatedSpec.id ? updatedSpec : spec
      ),
    }));
  };

  const handleUpdateClinicInfo = (info: ClinicInfo) => {
    setState((prev) => ({ ...prev, clinicInfo: info }));
  };

  const handleSubmitEnquiry = (enquiry: Omit<EnquiryMessage, 'id' | 'createdAt'>) => {
    const created: EnquiryMessage = {
      ...enquiry,
      id: `enq-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      enquiries: [created, ...prev.enquiries],
    }));
  };

  const handleResetDefaults = () => {
    const fresh: PersistedClinicState = {
      clinicInfo: DEFAULT_CLINIC_INFO,
      visitingSpecialists: DEFAULT_VISITING_SPECIALISTS,
      opdSchedule: DEFAULT_OPD_SCHEDULE,
      appointments: DEFAULT_APPOINTMENTS,
      enquiries: [],
    };
    setState(fresh);
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Header currentRoute={currentRoute} clinicInfo={state.clinicInfo} onNavigate={handleNavigate} />

      <main className="flex-1">
        {currentRoute === 'home' && (
          <HomePage
            clinicInfo={state.clinicInfo}
            dentalServices={DEFAULT_DENTAL_SERVICES}
            visitingSpecialists={state.visitingSpecialists}
            opdSchedule={state.opdSchedule}
            doctors={DEFAULT_DOCTORS}
            onNavigate={handleNavigate}
          />
        )}
        {currentRoute === 'about-us' && (
          <AboutPage clinicInfo={state.clinicInfo} onNavigate={handleNavigate} />
        )}
        {currentRoute === 'dental-services' && (
          <DentalServicesPage dentalServices={DEFAULT_DENTAL_SERVICES} onNavigate={handleNavigate} />
        )}
        {currentRoute === 'visiting-specialists' && (
          <VisitingSpecialistsPage
            visitingSpecialists={state.visitingSpecialists}
            onNavigate={handleNavigate}
          />
        )}
        {currentRoute === 'opd-schedule' && (
          <OpdSchedulePage opdSchedule={state.opdSchedule} onNavigate={handleNavigate} />
        )}
        {currentRoute === 'our-doctors' && (
          <OurDoctorsPage doctors={DEFAULT_DOCTORS} onNavigate={handleNavigate} />
        )}
        {currentRoute === 'book-appointment' && (
          <BookAppointmentPage
            clinicInfo={state.clinicInfo}
            dentalServices={DEFAULT_DENTAL_SERVICES}
            visitingSpecialists={state.visitingSpecialists}
            doctors={DEFAULT_DOCTORS}
            prefill={bookingPrefill}
            onCreateAppointment={handleCreateAppointment}
            onNavigate={handleNavigate}
          />
        )}
        {currentRoute === 'contact-us' && (
          <ContactUsPage clinicInfo={state.clinicInfo} onSubmitEnquiry={handleSubmitEnquiry} />
        )}
        {currentRoute === 'admin-dashboard' && (
          <AdminDashboardPage
            clinicInfo={state.clinicInfo}
            appointments={state.appointments}
            enquiries={state.enquiries}
            opdSchedule={state.opdSchedule}
            visitingSpecialists={state.visitingSpecialists}
            onUpdateAppointmentStatus={handleUpdateAppointmentStatus}
            onUpdateOpdSlot={handleUpdateOpdSlot}
            onUpdateVisitingSpeciality={handleUpdateVisitingSpeciality}
            onUpdateClinicInfo={handleUpdateClinicInfo}
            onResetDefaults={handleResetDefaults}
          />
        )}
      </main>

      <Footer clinicInfo={state.clinicInfo} onNavigate={handleNavigate} />
    </div>
  );
}
