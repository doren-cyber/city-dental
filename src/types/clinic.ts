export type PageRoute =
  | 'home'
  | 'about-us'
  | 'dental-services'
  | 'visiting-specialists'
  | 'opd-schedule'
  | 'our-doctors'
  | 'book-appointment'
  | 'contact-us'
  | 'admin-dashboard';

export type AppointmentType = 'dental' | 'specialist';

export type AppointmentStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';

export interface ClinicInfo {
  name: string;
  shortName: string;
  cityLabel: string;
  tagline?: string;
  registrationNo?: string;
  parentOrganization: string;
  streetAddress: string;
  cityStateCountry: string;
  landmark: string;
  openingHours: string;
  sundayHours?: string;
  phone: string;
  whatsapp: string;
  email: string;
  equippedWith?: string[];
}

export interface DentalService {
  id: string;
  title: string;
  category: 'Preventive' | 'Restorative' | 'Orthodontics & Cosmetic' | 'Surgical & Diagnostics';
  shortDescription: string;
  detailedDescription: string;
  procedures: string[];
  duration: string;
  icon: string;
  imageUrl?: string;
  featured?: boolean;
}

export interface VisitingSpeciality {
  id: string;
  speciality: string;
  icon: string;
  weeklyDay: string;
  timings: string;
  consultantName: string;
  qualification: string;
  parentDepartment: string;
  focusAreas: string[];
  active: boolean;
}

export interface OpdScheduleSlot {
  id: string;
  title: string;
  department: 'Daily Dental OPD' | 'Visiting Specialist OPD';
  teamOrDoctor: string;
  days: string;
  timings: string;
  roomOrUnit: string;
  isActive: boolean;
}

export interface DoctorProfile {
  id: string;
  name: string;
  role: 'Dental Team' | 'Visiting Specialist';
  qualification: string;
  speciality: string;
  scheduleSummary: string;
  experience: string;
  languages: string[];
  imageUrl: string;
  bio: string;
}

export interface AppointmentRequest {
  id: string;
  referenceCode: string;
  type: AppointmentType;
  serviceOrSpeciality: string;
  preferredDoctor: string;
  preferredDate: string;
  preferredTimeSlot: string;
  patientName: string;
  patientAge: string;
  patientGender: 'Female' | 'Male' | 'Other';
  phone: string;
  email: string;
  notes: string;
  status: AppointmentStatus;
  createdAt: string;
}

export interface EnquiryMessage {
  id: string;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  status?: 'New' | 'Reviewed';
  createdAt: string;
}

export interface BookingPrefill {
  type?: AppointmentType;
  serviceOrSpeciality?: string;
  preferredDoctor?: string;
}
