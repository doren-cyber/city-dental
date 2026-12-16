import { useState } from 'react';
import { BookingPrefill, OpdScheduleSlot, PageRoute } from '../types/clinic';

interface OpdSchedulePageProps {
  opdSchedule: OpdScheduleSlot[];
  onNavigate: (route: PageRoute, prefill?: BookingPrefill) => void;
}

const DAY_FILTERS = [
  'All Days',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;

function matchesSlotDay(slotDays: string, targetDay: (typeof DAY_FILTERS)[number]): boolean {
  if (targetDay === 'All Days') return true;
  const d = slotDays.toLowerCase();

  if (targetDay === 'Sunday') {
    return d.includes('sunday') || d === 'all days';
  }

  if (targetDay === 'Friday' && (d.includes('friday off') || d.includes('fri off'))) return false;
  if (targetDay === 'Thursday' && (d.includes('thur off') || d.includes('thursday off'))) return false;
  if (targetDay === 'Tuesday' && (d.includes('tues off') || d.includes('tuesday off'))) return false;
  if (targetDay === 'Saturday' && (d.includes('sat off') || d.includes('saturday off'))) return false;

  if (
    d.includes('all days') ||
    d.includes('mon to sat') ||
    d.includes('mon – sat') ||
    d.includes('monday – saturday')
  ) {
    return true;
  }

  if (d.includes('mon to fri')) {
    return targetDay !== 'Saturday';
  }

  const shortToken = targetDay.slice(0, 3).toLowerCase();
  return d.includes(targetDay.toLowerCase()) || d.includes(shortToken);
}

export function OpdSchedulePage({ opdSchedule, onNavigate }: OpdSchedulePageProps) {
  const [departmentFilter, setDepartmentFilter] = useState<'All' | 'Daily Dental OPD' | 'Visiting Specialist OPD'>(
    'All'
  );
  const [dayFilter, setDayFilter] = useState<(typeof DAY_FILTERS)[number]>('All Days');

  const filteredSlots = opdSchedule.filter((slot) => {
    const matchesDept = departmentFilter === 'All' || slot.department === departmentFilter;
    const matchesDay = matchesSlotDay(slot.days, dayFilter);
    return matchesDept && matchesDay;
  });

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-12 lg:py-16 flex flex-col gap-10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="flex flex-col gap-2">
          <span className="font-label text-label-sm text-light-primary uppercase tracking-wider">
            Weekly Outpatient Timetable
          </span>
          <h1 className="font-headline text-headline-lg-mobile lg:text-display-lg text-muted-burgundy text-balance">
            OPD Schedule
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant max-w-2xl">
            General Dentistry runs all days (Mon–Sat: 8:30 AM–6:00 PM; Sunday OPD: 9:00 AM–1:00 PM). Specialist MDS
            dental departments consult on scheduled weekly days.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('book-appointment')}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors whitespace-nowrap self-start lg:self-auto"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            calendar_month
          </span>
          <span>Request Appointment Slot</span>
        </button>
      </div>

      {/* Filters */}
      <div className="p-4 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by OPD department">
          {(['All', 'Daily Dental OPD', 'Visiting Specialist OPD'] as const).map((dept) => {
            const active = departmentFilter === dept;
            const label = dept === 'Visiting Specialist OPD' ? 'MDS Specialist OPD' : dept;
            return (
              <button
                key={dept}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setDepartmentFilter(dept)}
                className={`px-3.5 py-2 rounded-md font-label text-label-sm transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-low text-light-on-surface-variant hover:text-light-primary'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {DAY_FILTERS.map((day) => {
            const active = dayFilter === day;
            return (
              <button
                key={day}
                type="button"
                onClick={() => setDayFilter(day)}
                className={`px-3 py-1.5 rounded-md font-label text-label-sm transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-light-secondary text-light-on-secondary'
                    : 'bg-light-surface text-light-on-surface-variant border border-light-outline-variant hover:text-light-secondary'
                }`}
              >
                {day === 'All Days' ? 'All Days' : day.slice(0, 3)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Schedule Table */}
      <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                <th className="py-3.5 px-5 font-label text-label-sm text-muted-burgundy">OPD Clinic / Session</th>
                <th className="py-3.5 px-5 font-label text-label-sm text-muted-burgundy">Team / Consultant</th>
                <th className="py-3.5 px-5 font-label text-label-sm text-muted-burgundy">Weekly Days</th>
                <th className="py-3.5 px-5 font-label text-label-sm text-muted-burgundy">Timings</th>
                <th className="py-3.5 px-5 font-label text-label-sm text-muted-burgundy">Chamber</th>
                <th className="py-3.5 px-5 font-label text-label-sm text-muted-burgundy text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filteredSlots.map((slot) => {
                const isDental = slot.department === 'Daily Dental OPD';
                return (
                  <tr key={slot.id} className="hover:bg-light-surface-container-low/50 transition-colors">
                    <td className="py-4 px-5">
                      <p className="font-title text-title-md text-muted-burgundy">{slot.title}</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {isDental ? 'Daily Dental OPD' : 'MDS Specialist OPD'}
                      </p>
                    </td>
                    <td className="py-4 px-5 font-body text-body-md text-light-on-surface">{slot.teamOrDoctor}</td>
                    <td className="py-4 px-5 font-body text-body-md text-light-on-surface">{slot.days}</td>
                    <td className="py-4 px-5 font-mono text-mono-sm tabular-nums whitespace-nowrap">
                      <span className={isDental ? 'text-light-primary' : 'text-light-secondary'}>{slot.timings}</span>
                    </td>
                    <td className="py-4 px-5 font-body text-body-sm text-light-on-surface-variant">
                      {slot.roomOrUnit}
                    </td>
                    <td className="py-4 px-5 text-right">
                      <button
                        type="button"
                        disabled={!slot.isActive}
                        onClick={() =>
                          onNavigate('book-appointment', {
                            type: isDental ? 'dental' : 'specialist',
                            serviceOrSpeciality: isDental
                              ? 'General Dentistry'
                              : slot.title.replace(' OPD', ''),
                            preferredDoctor:
                              isDental || slot.teamOrDoctor.includes('&') || slot.teamOrDoctor.includes('·')
                                ? undefined
                                : slot.teamOrDoctor,
                          })
                        }
                        className="px-3.5 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container disabled:opacity-40 transition-colors whitespace-nowrap"
                      >
                        {slot.isActive ? 'Request Slot' : 'Unavailable'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filteredSlots.length === 0 && (
          <div className="p-8 text-center font-body text-body-md text-light-on-surface-variant">
            No OPD sessions match the selected day and department filter.
          </div>
        )}
      </div>

      <p className="font-body text-body-sm text-light-on-surface-variant">
        Sunday OPD timing: 9:00 AM to 1:00 PM (General Dentistry &amp; acute dental care). For urgent surgical or dental
        assistance during hospital hours, please call our front desk directly.
      </p>
    </div>
  );
}
