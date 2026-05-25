import { useTranslation } from 'react-i18next';
import { getDay, eachDayOfInterval, isToday, format } from 'date-fns';
import type { Schedule, User } from '../../types';
import { isoDate, formatDate } from '../../lib/dates';

interface MonthViewProps {
  schedule: Schedule;
  // Users is passed for future extensibility; staffing status is derived from shiftInstances
  users: User[];
  year: number;
  month: number; // 0-11
  onDayClick: (date: Date) => void;
  canEdit: boolean;
}

type StaffingStatus = 'full' | 'partial' | 'gap' | 'empty';

const STATUS_DOT: Record<StaffingStatus, string> = {
  full: 'bg-green-500',
  partial: 'bg-amber-400',
  gap: 'bg-red-500',
  empty: 'bg-gray-300',
};

const STATUS_BORDER: Record<StaffingStatus, string> = {
  full: 'border-green-200',
  partial: 'border-amber-200',
  gap: 'border-red-200',
  empty: 'border-brand-border',
};

function buildMonthGrid(year: number, month: number): (Date | null)[] {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const grid: (Date | null)[] = [];

  // Mon=1…Sun=0 → leading blanks
  const startDow = getDay(firstDay);
  const leading = startDow === 0 ? 6 : startDow - 1;
  for (let i = 0; i < leading; i++) grid.push(null);

  eachDayOfInterval({ start: firstDay, end: lastDay }).forEach((d) => grid.push(d));

  while (grid.length % 7 !== 0) grid.push(null);
  return grid;
}

const DAY_HEADERS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

export function MonthView({ schedule, year, month, onDayClick }: MonthViewProps) {
  const { t } = useTranslation();
  const grid = buildMonthGrid(year, month);
  const shiftInstances = schedule.shiftInstances ?? [];

  function getDayStatus(date: Date): StaffingStatus {
    const dateStr = isoDate(date);
    const instances = shiftInstances.filter((si) => si.date === dateStr);
    if (instances.length === 0) return 'empty';

    let allFull = true;
    let anyFull = false;

    for (const si of instances) {
      const template = si.shiftTemplate;
      if (!template) continue;
      const assignments = (si.assignments ?? []).filter((a) => !a.isBackup);
      const doctors = assignments.filter((a) => a.user?.role === 'DOCTOR').length;
      const nurses = assignments.filter((a) => a.user?.role === 'NURSE').length;
      const frontDesk = assignments.filter((a) => a.user?.role === 'FRONT_DESK').length;
      const isFull =
        doctors >= template.minDoctors &&
        nurses >= template.minNurses &&
        frontDesk >= template.minFrontDesk;
      if (isFull) anyFull = true;
      else allFull = false;
    }

    if (allFull && anyFull) return 'full';
    if (anyFull) return 'partial';
    return 'gap';
  }

  function getAssignedNames(date: Date): string[] {
    const dateStr = isoDate(date);
    const instances = shiftInstances.filter((si) => si.date === dateStr);
    const nameSet = new Set<string>();
    instances.forEach((si) => {
      si.assignments?.forEach((a) => {
        const name = a.user?.name;
        if (name) nameSet.add(name.split(' ')[0]); // first name only
      });
    });
    return Array.from(nameSet);
  }

  function getLeaveCount(date: Date): number {
    const dateStr = isoDate(date);
    let count = 0;
    shiftInstances.forEach((si) => {
      if (si.date === dateStr) {
        si.assignments?.forEach((a) => {
          if (a.user) count++; // placeholder: in real app track leave separately
        });
      }
    });
    return 0; // leave tracking via availability prop - simplified here
  }

  function isInSchedule(date: Date): boolean {
    const dateStr = isoDate(date);
    return dateStr >= schedule.startDate && dateStr <= schedule.endDate;
  }

  return (
    <div className="p-4 max-w-4xl mx-auto">
      {/* Month title */}
      <h2 className="text-base font-semibold text-brand-fg mb-4 capitalize">
        {formatDate(new Date(year, month, 1), 'MMMM yyyy')}
      </h2>

      {/* Day-of-week headers */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {DAY_HEADERS.map((d) => (
          <div
            key={d}
            className="text-center text-xs font-semibold text-brand-muted-fg py-1 uppercase tracking-wide"
          >
            {d}
          </div>
        ))}
      </div>

      {/* Calendar cells */}
      <div className="grid grid-cols-7 gap-1">
        {grid.map((day, idx) => {
          if (!day) {
            return (
              <div
                key={`blank-${idx}`}
                className="h-24 rounded-xl bg-brand-muted/20"
              />
            );
          }

          const inSchedule = isInSchedule(day);
          const status = inSchedule ? getDayStatus(day) : 'empty';
          const names = inSchedule ? getAssignedNames(day) : [];
          const today = isToday(day);
          const shown = names.slice(0, 2);
          const overflow = names.length - shown.length;

          return (
            <button
              key={day.toISOString()}
              type="button"
              onClick={() => onDayClick(day)}
              disabled={!inSchedule}
              className={[
                'h-24 rounded-xl border-2 p-1.5 text-left flex flex-col transition-all',
                inSchedule
                  ? `bg-white hover:shadow-md hover:scale-[1.02] cursor-pointer ${STATUS_BORDER[status]}`
                  : 'bg-brand-muted/30 border-brand-border/30 opacity-40 cursor-default',
                today ? 'ring-2 ring-brand-teal ring-offset-1' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {/* Date number + dot */}
              <div className="flex items-center justify-between mb-1">
                <span
                  className={[
                    'text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center',
                    today
                      ? 'bg-brand-teal text-white'
                      : 'text-brand-fg',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  {format(day, 'd')}
                </span>
                {inSchedule && (
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${STATUS_DOT[status]}`}
                    title={t(`status.${status}`)}
                    aria-label={t(`status.${status}`)}
                  />
                )}
              </div>

              {/* Assigned names */}
              <div className="flex-1 flex flex-col gap-0.5 min-h-0 overflow-hidden">
                {shown.map((name) => (
                  <span key={name} className="text-xs text-brand-muted-fg truncate leading-tight">
                    {name}
                  </span>
                ))}
                {overflow > 0 && (
                  <span className="text-xs text-brand-muted-fg/70 leading-tight">
                    +{overflow}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-5 mt-4 flex-wrap">
        {(Object.entries(STATUS_DOT) as [StaffingStatus, string][]).map(([status, cls]) => (
          <div key={status} className="flex items-center gap-1.5">
            <span className={`w-3 h-3 rounded-full ${cls}`} />
            <span className="text-xs text-brand-muted-fg">{t(`status.${status}`)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
