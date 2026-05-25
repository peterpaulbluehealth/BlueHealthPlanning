import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PrinterIcon } from '@heroicons/react/24/outline';
import { api } from '../lib/api';
import { Spinner } from '../components/Spinner';
import { formatDate, getWeekDays, startOfWeek, isoDate, getMonthDays } from '../lib/dates';
import type { Schedule, User, ShiftInstance, Assignment } from '../types';
import { parseISO, getDay, eachDayOfInterval, startOfMonth, endOfMonth } from 'date-fns';

type PrintType = 'weekly' | 'monthly' | 'staff';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getShiftLabel(shiftType: string): string {
  if (shiftType === 'MORNING') return 'M';
  if (shiftType === 'MIDDAY') return 'D';
  if (shiftType === 'EVENING') return 'E';
  return '?';
}

function getMonthGrid(startDate: Date, endDate: Date): (Date | null)[] {
  const firstDay = startOfMonth(startDate);
  const lastDay = endOfMonth(endDate);
  const days: (Date | null)[] = [];
  const startDow = getDay(firstDay);
  const leadingNulls = startDow === 0 ? 6 : startDow - 1;
  for (let i = 0; i < leadingNulls; i++) days.push(null);
  const allDays = eachDayOfInterval({ start: firstDay, end: lastDay });
  allDays.forEach((d) => days.push(d));
  while (days.length % 7 !== 0) days.push(null);
  return days;
}

// ─── Weekly View ──────────────────────────────────────────────────────────────

interface WeeklyPrintProps {
  schedule: Schedule;
  users: User[];
}

function WeeklyPrint({ schedule, users }: WeeklyPrintProps) {
  const { t } = useTranslation();
  const start = parseISO(schedule.startDate);
  const weekStart = startOfWeek(start);
  const weekDays = getWeekDays(weekStart);
  const activeUsers = users.filter((u) => u.isActive);

  function getUserShift(userId: string, day: Date): ShiftInstance | null {
    const dateStr = isoDate(day);
    return (
      (schedule.shiftInstances ?? []).find(
        (si) => si.date === dateStr && si.assignments?.some((a) => a.userId === userId),
      ) ?? null
    );
  }

  return (
    <div>
      <h2 className="text-lg font-bold mb-4">{t('print.weekly')}</h2>
      <table className="w-full border-collapse text-xs">
        <thead>
          <tr>
            <th className="border border-gray-300 px-2 py-1.5 bg-gray-50 text-left font-semibold">
              {t('common.name')}
            </th>
            {weekDays.map((day) => (
              <th
                key={day.toISOString()}
                className="border border-gray-300 px-2 py-1.5 bg-gray-50 text-center font-semibold"
              >
                <div>{formatDate(day, 'EEE')}</div>
                <div>{formatDate(day, 'd MMM')}</div>
              </th>
            ))}
            <th className="border border-gray-300 px-2 py-1.5 bg-gray-50 text-center font-semibold">
              {t('common.hours')}
            </th>
          </tr>
        </thead>
        <tbody>
          {activeUsers.map((u) => {
            let totalHours = 0;
            return (
              <tr key={u.id}>
                <td className="border border-gray-300 px-2 py-1.5 font-medium">{u.name}</td>
                {weekDays.map((day) => {
                  const si = getUserShift(u.id, day);
                  const asgn = si?.assignments?.find((a) => a.userId === u.id);
                  const hrs = asgn?.hours ?? (si ? 8 : 0);
                  if (si) totalHours += hrs;
                  return (
                    <td
                      key={day.toISOString()}
                      className="border border-gray-300 px-2 py-1.5 text-center"
                    >
                      {si ? (
                        <span>
                          {getShiftLabel(si.shiftTemplate?.shiftType ?? 'MORNING')}
                          <span className="text-gray-500"> ({hrs}h)</span>
                        </span>
                      ) : (
                        <span className="text-gray-300">—</span>
                      )}
                    </td>
                  );
                })}
                <td className="border border-gray-300 px-2 py-1.5 text-center font-medium">
                  {totalHours}h
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="mt-3 flex gap-4 text-xs text-gray-600">
        <span>M = {t('shift_types.MORNING')}</span>
        <span>D = {t('shift_types.MIDDAY')}</span>
        <span>E = {t('shift_types.EVENING')}</span>
      </div>
    </div>
  );
}

// ─── Monthly View ─────────────────────────────────────────────────────────────

interface MonthlyPrintProps {
  schedule: Schedule;
  users: User[];
}

function MonthlyPrint({ schedule, users }: MonthlyPrintProps) {
  const { t } = useTranslation();
  const start = parseISO(schedule.startDate);
  const end = parseISO(schedule.endDate);
  const grid = getMonthGrid(start, end);

  const DAY_HEADERS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  function getDayInstances(date: Date) {
    const dateStr = isoDate(date);
    return (schedule.shiftInstances ?? []).filter((si) => si.date === dateStr);
  }

  function isInSchedule(date: Date) {
    const dateStr = isoDate(date);
    return dateStr >= schedule.startDate && dateStr <= schedule.endDate;
  }

  return (
    <div>
      <h2 className="text-lg font-bold mb-4">{t('print.monthly')}</h2>
      <div className="grid grid-cols-7 gap-px bg-gray-300 border border-gray-300">
        {DAY_HEADERS.map((d) => (
          <div key={d} className="bg-gray-100 text-center text-xs font-semibold py-1">
            {d}
          </div>
        ))}
        {grid.map((day, idx) => {
          if (!day) {
            return <div key={`e-${idx}`} className="bg-white h-20" />;
          }
          const instances = isInSchedule(day) ? getDayInstances(day) : [];
          const allAssigned = instances.flatMap((si) => si.assignments ?? []);
          const uniqueUsers = new Set(allAssigned.map((a) => a.userId));
          return (
            <div key={day.toISOString()} className="bg-white p-1 h-20 overflow-hidden">
              <div className="text-xs font-bold text-gray-700">{formatDate(day, 'd')}</div>
              {instances.map((si) => (
                <div key={si.id} className="text-xs leading-tight">
                  <span className="font-medium">
                    {getShiftLabel(si.shiftTemplate?.shiftType ?? 'MORNING')}:
                  </span>{' '}
                  {si.assignments
                    ?.map((a) => {
                      const u = users.find((x) => x.id === a.userId);
                      return u ? u.name.split(' ')[0] : '?';
                    })
                    .join(', ')}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Staff View ───────────────────────────────────────────────────────────────

interface StaffPrintProps {
  schedule: Schedule;
  user: User;
}

function StaffPrint({ schedule, user }: StaffPrintProps) {
  const { t } = useTranslation();
  const start = parseISO(schedule.startDate);
  const end = parseISO(schedule.endDate);
  const grid = getMonthGrid(start, end);
  const DAY_HEADERS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  let totalHours = 0;

  function getUserInstanceForDay(date: Date): ShiftInstance | null {
    const dateStr = isoDate(date);
    return (
      (schedule.shiftInstances ?? []).find(
        (si) => si.date === dateStr && si.assignments?.some((a) => a.userId === user.id),
      ) ?? null
    );
  }

  function isInSchedule(date: Date) {
    const dateStr = isoDate(date);
    return dateStr >= schedule.startDate && dateStr <= schedule.endDate;
  }

  return (
    <div>
      <h2 className="text-lg font-bold mb-1">{t('print.staff_schedule')}</h2>
      <p className="text-sm text-gray-600 mb-4">
        {user.name} · {formatDate(schedule.startDate, 'd MMM')} – {formatDate(schedule.endDate, 'd MMM yyyy')}
      </p>
      <div className="grid grid-cols-7 gap-px bg-gray-300 border border-gray-300">
        {DAY_HEADERS.map((d) => (
          <div key={d} className="bg-gray-100 text-center text-xs font-semibold py-1">
            {d}
          </div>
        ))}
        {grid.map((day, idx) => {
          if (!day) {
            return <div key={`e-${idx}`} className="bg-white h-16" />;
          }
          const si = isInSchedule(day) ? getUserInstanceForDay(day) : null;
          const asgn = si?.assignments?.find((a) => a.userId === user.id);
          const hrs = asgn?.hours ?? (si ? 8 : 0);
          if (si) totalHours += hrs;

          return (
            <div
              key={day.toISOString()}
              className={`bg-white p-1 h-16 ${si ? 'bg-blue-50' : ''}`}
            >
              <div className="text-xs font-bold text-gray-700">{formatDate(day, 'd')}</div>
              {si && (
                <div className="text-xs mt-0.5">
                  <div className="font-medium text-blue-800">
                    {t(`shift_types.${si.shiftTemplate?.shiftType ?? 'MORNING'}`)}
                  </div>
                  <div className="text-gray-500">
                    {si.shiftTemplate?.startTime} – {si.shiftTemplate?.endTime}
                  </div>
                  <div className="text-gray-500">{hrs}h</div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-3 text-sm font-semibold">
        {t('common.hours')}: {totalHours}h
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export function PrintPage() {
  const { t } = useTranslation();
  const [params] = useSearchParams();

  const type = (params.get('type') ?? 'weekly') as PrintType;
  const scheduleId = params.get('scheduleId') ?? '';
  const userId = params.get('userId') ?? '';

  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!scheduleId) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    Promise.all([
      api.get<Schedule>(`/schedules/${scheduleId}`),
      api.get<User[]>('/users'),
    ])
      .then(([s, u]) => {
        setSchedule(s);
        setUsers(u);
      })
      .catch(() => setError(t('errors.load_failed')))
      .finally(() => setIsLoading(false));
  }, [scheduleId, t]);

  const targetUser = users.find((u) => u.id === userId) ?? null;

  const titleMap: Record<PrintType, string> = {
    weekly: t('print.weekly'),
    monthly: t('print.monthly'),
    staff: t('print.staff_schedule'),
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Print button — hidden on actual print */}
      <div className="print:hidden fixed top-4 right-4 z-10">
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2 bg-brand-teal text-white rounded-xl text-sm font-medium shadow-lg hover:bg-teal-700 transition-colors"
        >
          <PrinterIcon className="w-4 h-4" />
          {t('common.print')}
        </button>
      </div>

      <div className="p-8 max-w-[210mm] mx-auto">
        {/* Header */}
        <div className="mb-6 pb-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{t('print.title')}</h1>
              <p className="text-gray-500 text-sm mt-0.5">{titleMap[type]}</p>
            </div>
            <div className="text-right text-xs text-gray-500">
              <p>{t('print.printed_on')}: {formatDate(new Date(), 'd MMM yyyy')}</p>
              {schedule && (
                <p>
                  {t('print.schedule_period', {
                    from: formatDate(schedule.startDate, 'd MMM'),
                    to: formatDate(schedule.endDate, 'd MMM yyyy'),
                  })}
                </p>
              )}
            </div>
          </div>
          {schedule && (
            <p className="mt-2 text-sm font-medium text-gray-700">{schedule.name}</p>
          )}
        </div>

        {/* Content */}
        {isLoading && (
          <div className="flex items-center justify-center py-20">
            <Spinner size="lg" />
          </div>
        )}

        {!isLoading && error && (
          <p className="text-red-600 text-center py-12">{error}</p>
        )}

        {!isLoading && !error && !schedule && (
          <p className="text-gray-500 text-center py-12">{t('common.no_data')}</p>
        )}

        {!isLoading && !error && schedule && (
          <>
            {type === 'weekly' && <WeeklyPrint schedule={schedule} users={users} />}
            {type === 'monthly' && <MonthlyPrint schedule={schedule} users={users} />}
            {type === 'staff' && targetUser && (
              <StaffPrint schedule={schedule} user={targetUser} />
            )}
            {type === 'staff' && !targetUser && (
              <p className="text-gray-500">{t('common.no_data')}</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
