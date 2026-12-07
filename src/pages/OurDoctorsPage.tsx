import { useState } from 'react';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { BookingPrefill, DoctorProfile, PageRoute } from '../types/clinic';

interface OurDoctorsPageProps {
  doctors: DoctorProfile[];
  onNavigate: (route: PageRoute, prefill?: BookingPrefill) => void;
}

export function OurDoctorsPage({ doctors, onNavigate }: OurDoctorsPageProps) {
  const [roleFilter, setRoleFilter] = useState<'All' | 'Dental Team' | 'Visiting Specialist'>('All');
  const [specialityFilter, setSpecialityFilter] = useState<string>('All');

  const roleFiltered = doctors.filter((doc) => roleFilter === 'All' || doc.role === roleFilter);
  const specialities = Array.from(new Set(roleFiltered.map((d) => d.speciality)));
  const filteredDoctors = roleFiltered.filter(
    (doc) => specialityFilter === 'All' || doc.speciality === specialityFilter
  );

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-12 lg:py-16 flex flex-col gap-10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="flex flex-col gap-2">
          <span className="font-label text-label-sm text-light-primary uppercase tracking-wider">
            Clinical Leadership &amp; Consultants
          </span>
          <h1 className="font-headline text-headline-lg-mobile lg:text-display-lg text-muted-burgundy text-balance">
            Meet Our Doctors
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant max-w-2xl">
            Experienced dental clinicians and department specialists alongside visiting senior medical consultants at
            ShijaCity Dental Hospital.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 self-start">
          <div className="flex flex-wrap gap-2 p-1.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant">
            {(['All', 'Dental Team', 'Visiting Specialist'] as const).map((role) => {
              const active = roleFilter === role;
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => {
                    setRoleFilter(role);
                    setSpecialityFilter('All');
                  }}
                  className={`px-3.5 py-2 rounded-md font-label text-label-sm transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface-variant hover:text-light-primary'
                  }`}
                >
                  {role === 'All' ? `All Doctors (${doctors.length})` : role}
                </button>
              );
            })}
          </div>

          <select
            aria-label="Filter by department or speciality"
            value={specialityFilter}
            onChange={(e) => setSpecialityFilter(e.target.value)}
            className="px-3.5 py-2.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-on-surface focus:outline-none focus:border-light-primary"
          >
            <option value="All">All Departments ({roleFiltered.length})</option>
            {specialities.map((spec) => (
              <option key={spec} value={spec}>
                {spec}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDoctors.map((doc) => {
          const isDental = doc.role === 'Dental Team';
          return (
            <article
              key={doc.id}
              className="p-6 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col justify-between gap-5"
            >
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-4">
                  <ImageWithFallback
                    src={doc.imageUrl}
                    alt={doc.name}
                    className="w-20 h-20 rounded-full object-cover border border-light-outline-variant shrink-0"
                    fallbackIcon="person"
                    fallbackTitle={doc.name}
                  />
                  <div>
                    <p
                      className={`font-label text-label-sm ${
                        isDental ? 'text-light-primary' : 'text-light-secondary'
                      }`}
                    >
                      {doc.role}
                    </p>
                    <h2 className="font-headline text-title-lg text-muted-burgundy">{doc.name}</h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant">{doc.qualification}</p>
                  </div>
                </div>

                <div>
                  <p className="font-title text-title-md text-light-on-surface">{doc.speciality}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant mt-1">{doc.bio}</p>
                </div>

                <div className="p-3.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-1">
                  <p className="font-mono text-mono-sm text-light-primary tabular-nums">{doc.scheduleSummary}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {doc.experience} &middot; {doc.languages.join(', ')}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onNavigate('book-appointment', {
                    type: isDental ? 'dental' : 'specialist',
                    preferredDoctor: doc.name,
                  })
                }
                className={`w-full py-2.5 px-4 rounded-md font-label text-label-lg transition-colors ${
                  isDental
                    ? 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                    : 'bg-light-secondary text-light-on-secondary hover:bg-muted-burgundy/90'
                }`}
              >
                Book Consultation
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
