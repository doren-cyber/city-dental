import { useState } from 'react';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { BookingPrefill, DentalService, PageRoute } from '../types/clinic';

interface DentalServicesPageProps {
  dentalServices: DentalService[];
  onNavigate: (route: PageRoute, prefill?: BookingPrefill) => void;
}

const CATEGORIES: ('All' | DentalService['category'])[] = [
  'All',
  'Preventive',
  'Restorative',
  'Orthodontics & Cosmetic',
  'Surgical & Diagnostics',
];

export function DentalServicesPage({ dentalServices, onNavigate }: DentalServicesPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | DentalService['category']>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(dentalServices[0]?.id ?? null);

  const filteredServices = dentalServices.filter((service) => {
    const matchesCategory = selectedCategory === 'All' || service.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      service.title.toLowerCase().includes(q) ||
      service.shortDescription.toLowerCase().includes(q) ||
      service.procedures.some((p) => p.toLowerCase().includes(q));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-12 lg:py-16 flex flex-col gap-10">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="flex flex-col gap-2">
          <span className="font-label text-label-sm text-light-primary uppercase tracking-wider">
            Daily Dental OPD &middot; Mon – Sat &amp; Sunday (9 AM – 1 PM)
          </span>
          <h1 className="font-headline text-headline-lg-mobile lg:text-display-lg text-muted-burgundy text-balance">
            Comprehensive Dental Services
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant max-w-2xl">
            Explore all {dentalServices.length} evidence-based dental treatments delivered daily at Shija City Dental
            Hospitals.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('book-appointment', { type: 'dental' })}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors whitespace-nowrap self-start lg:self-auto"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            calendar_month
          </span>
          <span>Book Dental Consultation</span>
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter dental services by category">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-2 rounded-md font-label text-label-sm transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-low text-light-on-surface-variant hover:text-light-primary'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72">
          <span
            className="material-symbols-outlined text-title-md text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search treatments or procedures..."
            aria-label="Search dental services"
            className="w-full pl-10 pr-4 py-2 rounded-md bg-light-surface border border-light-outline-variant font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
          />
        </div>
      </div>

      {/* Services Grid */}
      {filteredServices.length === 0 ? (
        <div className="p-12 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-4xl text-light-on-surface-variant" aria-hidden="true">
            search_off
          </span>
          <p className="font-headline text-title-lg text-muted-burgundy">No matching dental services found</p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
            }}
            className="px-4 py-2 rounded-md bg-light-surface-container-low text-light-primary font-label text-label-lg hover:bg-light-surface"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredServices.map((service) => {
            const isExpanded = expandedId === service.id;
            return (
              <article
                key={service.id}
                className="flex flex-col justify-between p-6 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm gap-4"
              >
                <div className="flex flex-col gap-4">
                  {service.imageUrl && (
                    <ImageWithFallback
                      src={service.imageUrl}
                      alt={service.title}
                      className="w-full h-48 object-cover rounded-lg border border-light-outline-variant"
                      fallbackIcon={service.icon}
                      fallbackTitle={service.title}
                    />
                  )}
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-md bg-light-surface-container-low text-light-primary flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                          {service.icon}
                        </span>
                      </div>
                      <div>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          {service.category} &middot; {service.duration}
                        </p>
                        <h2 className="font-headline text-title-lg text-muted-burgundy">{service.title}</h2>
                      </div>
                    </div>
                  </div>

                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {isExpanded ? service.detailedDescription : service.shortDescription}
                  </p>

                  {isExpanded && (
                    <div className="p-4 rounded-lg bg-light-surface-container-low border border-light-outline-variant">
                      <p className="font-label text-label-sm text-muted-burgundy mb-2">Included Procedures</p>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {service.procedures.map((proc) => (
                          <li
                            key={proc}
                            className="flex items-center gap-2 font-body text-body-sm text-light-on-surface"
                          >
                            <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                              check_circle
                            </span>
                            <span>{proc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 pt-4 border-t border-light-outline-variant">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : service.id)}
                    className="inline-flex items-center gap-1 font-label text-label-lg text-light-primary hover:underline"
                  >
                    <span>{isExpanded ? 'Show Less' : 'View Procedures'}</span>
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      {isExpanded ? 'expand_less' : 'expand_more'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onNavigate('book-appointment', {
                        type: 'dental',
                        serviceOrSpeciality: service.title,
                      })
                    }
                    className="px-4 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors whitespace-nowrap"
                  >
                    Book Dental
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
