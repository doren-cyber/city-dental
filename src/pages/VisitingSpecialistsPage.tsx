import { BookingPrefill, PageRoute, VisitingSpeciality } from '../types/clinic';

interface VisitingSpecialistsPageProps {
  visitingSpecialists: VisitingSpeciality[];
  onNavigate: (route: PageRoute, prefill?: BookingPrefill) => void;
}

export function VisitingSpecialistsPage({
  visitingSpecialists,
  onNavigate,
}: VisitingSpecialistsPageProps) {
  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-12 lg:py-16 flex flex-col gap-10">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="flex flex-col gap-2">
          <span className="font-label text-label-sm text-light-secondary uppercase tracking-wider">
            Specialized Dental Departments
          </span>
          <h1 className="font-headline text-headline-lg-mobile lg:text-display-lg text-muted-burgundy text-balance">
            MDS Specialist Clinics
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant max-w-2xl">
            Dedicated MDS dental specialist consultants hold scheduled outpatient clinics across six core clinical
            departments at ShijaCity Dental Hospital.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('opd-schedule')}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-primary hover:bg-light-surface-container-low font-label text-label-lg transition-colors whitespace-nowrap self-start lg:self-auto"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            schedule
          </span>
          <span>View Full OPD Timetable</span>
        </button>
      </div>

      {/* Speciality Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {visitingSpecialists.map((spec) => {
          const singleDoctor =
            !spec.consultantName.includes('&') && !spec.consultantName.includes(',')
              ? spec.consultantName
              : undefined;
          return (
            <article
              key={spec.id}
              className="p-6 sm:p-8 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col justify-between gap-6"
            >
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-md bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                        {spec.icon}
                      </span>
                    </div>
                    <div>
                      <h2 className="font-headline text-headline-md text-muted-burgundy">{spec.speciality}</h2>
                      <p className="font-body text-body-sm text-light-on-surface-variant">{spec.parentDepartment}</p>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                    {spec.weeklyDay}
                  </span>
                </div>

                <div className="p-4 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="font-title text-title-md text-muted-burgundy">{spec.consultantName}</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">{spec.qualification}</p>
                  </div>
                  <span className="font-mono text-mono-sm text-light-secondary tabular-nums">{spec.timings}</span>
                </div>

                <div>
                  <p className="font-label text-label-sm text-light-on-surface-variant mb-2">Clinical Focus Areas</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {spec.focusAreas.map((area) => (
                      <div key={area} className="flex items-center gap-2 font-body text-body-sm text-light-on-surface">
                        <span className="material-symbols-outlined text-title-md text-light-secondary" aria-hidden="true">
                          check
                        </span>
                        <span>{area}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 pt-4 border-t border-light-outline-variant">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  {spec.active ? 'Accepting OPD slot requests' : 'Schedule temporarily paused'}
                </span>
                <button
                  type="button"
                  disabled={!spec.active}
                  onClick={() =>
                    onNavigate('book-appointment', {
                      type: 'specialist',
                      serviceOrSpeciality: spec.speciality,
                      preferredDoctor: singleDoctor,
                    })
                  }
                  className="px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-50 font-label text-label-lg transition-colors whitespace-nowrap"
                >
                  Book Specialist Slot
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
