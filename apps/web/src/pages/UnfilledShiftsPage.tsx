import { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ExclamationTriangleIcon, ArrowTopRightOnSquareIcon } from '@heroicons/react/24/outline';
import { api } from '../lib/api';
import { Spinner } from '../components/Spinner';
import { Badge } from '../components/Badge';
import { formatDate, isoDate } from '../lib/dates';
import type { Schedule, ShiftInstance, UserRole } from '../types';
import { SHIFT_COLORS } from '../types';

interface MissingRole {
  role: UserRole;
  count: number;
}

interface UnfilledEntry {
  instance: ShiftInstance;
  schedule: Schedule;
  missingRoles: MissingRole[];
}

function computeMissing(instance: ShiftInstance): MissingRole[] {
  const tmpl = instance.shiftTemplate;
  if (!tmpl) return [];
  const a = instance.assignments ?? [];
  const docs = a.filter((x) => x.user?.role === 'DOCTOR' && !x.isBackup).length;
  const nrs = a.filter((x) => x.user?.role === 'NURSE' && !x.isBackup).length;
  const fd = a.filter((x) => x.user?.role === 'FRONT_DESK' && !x.isBackup).length;

  const missing: MissingRole[] = [];
  if (docs < tmpl.minDoctors) missing.push({ role: 'DOCTOR', count: tmpl.minDoctors - docs });
  if (nrs < tmpl.minNurses) missing.push({ role: 'NURSE', count: tmpl.minNurses - nrs });
  if (fd < tmpl.minFrontDesk) missing.push({ role: 'FRONT_DESK', count: tmpl.minFrontDesk - fd });
  return missing;
}

const SHIFT_TYPE_CLASS: Record<string, string> = {
  MORNING: 'bg-amber-100 text-amber-800 border-amber-200',
  MIDDAY: 'bg-blue-100 text-blue-800 border-blue-200',
  EVENING: 'bg-indigo-100 text-indigo-800 border-indigo-200',
};

const ROLE_MISSING_CLASS: Record<UserRole, string> = {
  DOCTOR: 'bg-red-100 text-red-800 border-red-200',
  NURSE: 'bg-pink-100 text-pink-800 border-pink-200',
  FRONT_DESK: 'bg-orange-100 text-orange-800 border-orange-200',
  ADMIN: 'bg-purple-100 text-purple-800 border-purple-200',
  OPS_MANAGER: 'bg-amber-100 text-amber-800 border-amber-200',
};

export function UnfilledShiftsPage() {
  const { t } = useTranslation();

  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dateFrom, setDateFrom] = useState<string>(() => isoDate(new Date()));
  const [dateTo, setDateTo] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return isoDate(d);
  });

  useEffect(() => {
    setIsLoading(true);
    setError(null);
    api.get<Schedule[]>('/schedules')
      .then(setSchedules)
      .catch(() => setError(t('errors.load_failed')))
      .finally(() => setIsLoading(false));
  }, [t]);

  const unfilledEntries = useMemo<UnfilledEntry[]>(() => {
    const result: UnfilledEntry[] = [];
    for (const schedule of schedules) {
      for (const instance of schedule.shiftInstances ?? []) {
        if (instance.date < dateFrom || instance.date > dateTo) continue;
        const missing = computeMissing(instance);
        if (missing.length > 0) {
          result.push({ instance, schedule, missingRoles: missing });
        }
      }
    }
    return result.sort((a, b) => a.instance.date.localeCompare(b.instance.date));
  }, [schedules, dateFrom, dateTo]);

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-brand-fg">{t('unfilled.title')}</h1>
        {!isLoading && (
          <span className="text-sm text-brand-muted-fg">
            {unfilledEntries.length} {t('common.no_data', { defaultValue: 'results' })}
          </span>
        )}
      </div>

      {/* Date range filters */}
      <div className="flex flex-wrap items-center gap-3 bg-white rounded-2xl border border-brand-border px-5 py-4">
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-brand-fg">{t('unfilled.filter_date')}:</label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="px-3 py-2 rounded-xl border border-brand-border text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-teal"
          />
          <span className="text-brand-muted-fg text-sm">—</span>
          <input
            type="date"
            value={dateTo}
            min={dateFrom}
            onChange={(e) => setDateTo(e.target.value)}
            className="px-3 py-2 rounded-xl border border-brand-border text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-teal"
          />
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Spinner size="lg" />
        </div>
      ) : error ? (
        <div className="text-center py-12 text-red-600 text-sm">{error}</div>
      ) : unfilledEntries.length === 0 ? (
        <div className="bg-white rounded-2xl border border-brand-border py-16 text-center">
          <ExclamationTriangleIcon className="w-10 h-10 text-brand-muted-fg mx-auto mb-3" />
          <p className="text-brand-muted-fg text-sm">{t('unfilled.no_unfilled')}</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-brand-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-brand-muted/30 border-b border-brand-border">
              <tr>
                <th className="text-left px-5 py-3 font-medium text-brand-muted-fg">
                  {t('unfilled.shift_date')}
                </th>
                <th className="text-left px-5 py-3 font-medium text-brand-muted-fg">
                  {t('unfilled.shift_type')}
                </th>
                <th className="text-left px-5 py-3 font-medium text-brand-muted-fg">
                  {t('unfilled.schedule_name')}
                </th>
                <th className="text-left px-5 py-3 font-medium text-brand-muted-fg">
                  {t('unfilled.assigned_staff')}
                </th>
                <th className="text-left px-5 py-3 font-medium text-brand-muted-fg">
                  {t('unfilled.missing_roles')}
                </th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border">
              {unfilledEntries.map(({ instance, schedule, missingRoles }) => {
                const shiftType = instance.shiftTemplate?.shiftType ?? 'MORNING';
                const assignedCount = instance.assignments?.length ?? 0;
                const typeClass = SHIFT_TYPE_CLASS[shiftType] ?? 'bg-gray-100 text-gray-800 border-gray-200';

                return (
                  <tr key={instance.id} className="hover:bg-brand-muted/20">
                    <td className="px-5 py-3 font-medium text-brand-fg">
                      {formatDate(instance.date, 'EEE d MMM yyyy')}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${typeClass}`}
                      >
                        {t(`shift_types.${shiftType}`)}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-brand-muted-fg">
                      <div className="flex flex-col">
                        <span>{schedule.name}</span>
                        {schedule.location && (
                          <span className="text-xs text-brand-muted-fg">{schedule.location.name}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3 text-brand-muted-fg">
                      {assignedCount}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {missingRoles.map(({ role, count }) => (
                          <span
                            key={role}
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${ROLE_MISSING_CLASS[role]}`}
                          >
                            {count}× {t(`roles.${role}`)}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <Link
                        to={`/planner?scheduleId=${schedule.id}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-brand-teal hover:underline"
                      >
                        {t('unfilled.go_to_planner')}
                        <ArrowTopRightOnSquareIcon className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
