import { useCallback, useEffect, useState } from 'react';
import {
  fetchPublicClinicData,
  submitAppointmentRequest,
  submitEnquiryMessage,
} from './api/clinicApi';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import {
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
import type {
  AppointmentRequest,
  BookingPrefill,
  ClinicInfo,
  DentalService,
  DoctorProfile,
  EnquiryMessage,
  OpdScheduleSlot,
  PageRoute,
  VisitingSpeciality,
} from './types/clinic';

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

  // Admin session token held strictly in React memory (never persisted in localStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const [clinicInfo, setClinicInfo] = useState<ClinicInfo>(DEFAULT_CLINIC_INFO);
  const [dentalServices, setDentalServices] = useState<DentalService[]>(DEFAULT_DENTAL_SERVICES);
  const [visitingSpecialists, setVisitingSpecialists] =
    useState<VisitingSpeciality[]>(DEFAULT_VISITING_SPECIALISTS);
  const [opdSchedule, setOpdSchedule] = useState<OpdScheduleSlot[]>(DEFAULT_OPD_SCHEDULE);
  const [doctors, setDoctors] = useState<DoctorProfile[]>(DEFAULT_DOCTORS);

  const refreshPublicData = useCallback(async () => {
    try {
      const data = await fetchPublicClinicData();
      setClinicInfo(data.clinicInfo);
      setDentalServices(data.dentalServices);
      setVisitingSpecialists(data.visitingSpecialists);
      setOpdSchedule(data.opdSchedule);
      setDoctors(data.doctors);
    } catch {
      // Keep default/current snapshot if network temporarily unavailable
    }
  }, []);

  useEffect(() => {
    refreshPublicData();
  }, [refreshPublicData]);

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

  const handleCreateAppointment = async (
    request: Omit<AppointmentRequest, 'id' | 'referenceCode' | 'status' | 'createdAt'>
  ): Promise<AppointmentRequest> => {
    return submitAppointmentRequest(request);
  };

  const handleSubmitEnquiry = async (
    enquiry: Omit<EnquiryMessage, 'id' | 'createdAt' | 'status'>
  ): Promise<void> => {
    await submitEnquiryMessage(enquiry);
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Header currentRoute={currentRoute} clinicInfo={clinicInfo} onNavigate={handleNavigate} />

      <main className="flex-1">
        {currentRoute === 'home' && (
          <HomePage
            clinicInfo={clinicInfo}
            dentalServices={dentalServices}
            visitingSpecialists={visitingSpecialists}
            opdSchedule={opdSchedule}
            doctors={doctors}
            onNavigate={handleNavigate}
          />
        )}
        {currentRoute === 'about-us' && (
          <AboutPage clinicInfo={clinicInfo} onNavigate={handleNavigate} />
        )}
        {currentRoute === 'dental-services' && (
          <DentalServicesPage dentalServices={dentalServices} onNavigate={handleNavigate} />
        )}
        {currentRoute === 'visiting-specialists' && (
          <VisitingSpecialistsPage visitingSpecialists={visitingSpecialists} onNavigate={handleNavigate} />
        )}
        {currentRoute === 'opd-schedule' && (
          <OpdSchedulePage opdSchedule={opdSchedule} onNavigate={handleNavigate} />
        )}
        {currentRoute === 'our-doctors' && (
          <OurDoctorsPage doctors={doctors} onNavigate={handleNavigate} />
        )}
        {currentRoute === 'book-appointment' && (
          <BookAppointmentPage
            clinicInfo={clinicInfo}
            dentalServices={dentalServices}
            visitingSpecialists={visitingSpecialists}
            doctors={doctors}
            prefill={bookingPrefill}
            onCreateAppointment={handleCreateAppointment}
            onNavigate={handleNavigate}
          />
        )}
        {currentRoute === 'contact-us' && (
          <ContactUsPage clinicInfo={clinicInfo} onSubmitEnquiry={handleSubmitEnquiry} />
        )}
        {currentRoute === 'admin-dashboard' && (
          <AdminDashboardPage
            adminToken={adminToken}
            onSetAdminToken={setAdminToken}
            onPublicDataRefresh={refreshPublicData}
          />
        )}
      </main>

      <Footer clinicInfo={clinicInfo} onNavigate={handleNavigate} />
    </div>
  );
}
