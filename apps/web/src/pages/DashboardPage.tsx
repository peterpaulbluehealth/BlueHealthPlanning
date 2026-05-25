import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  UserGroupIcon,
  CalendarDaysIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  ArrowRightIcon,
} from '@heroicons/react/24/outline';
import { api } from '../lib/api';
import { useAuth } from '../features/auth/useAuth';
import { Spinner } from '../components/Spinner';
import { Badge } from '../components/Badge';
import { HoursBar } from '../features/planner/HoursBar';
import type {
  User,
  Schedule,
  LeaveRequest,
  ShiftInstance,
  Assignment,
} from '../types';
import { ROLE_COLORS } from '../types';
import { formatDate, isoDate, startOfWeek, getWeekDays, getWeeklyHoursForUserInRange } from '../lib/dates';
import { parseISO } from 'date-fns';

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: typeof UserGroupIcon;
  color: string;
  subtitle?: string;
}

function MetricCard({ title, value, icon: Icon, color, subtitle }: MetricCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-brand-border p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-brand-muted-fg">{title}</p>
          <p className="text-2xl font-bold text-brand-fg mt-1">{value}</p>
          {subtitle && (
            <p className="text-xs text-brand-muted-fg mt-1">{subtitle}</p>
          )}
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
    </div>
  );
}

export function DashboardPage() {
  const { t } = useTranslation();
  const { isAdmin } = useAuth();

  const [users, setUsers] = useState<User[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [usersData, schedulesData, leaveData] = await Promise.all([
          api.get<User[]>('/users'),
          api.get<Schedule[]>('/schedules?status=PUBLISHED'),
          api.get<LeaveRequest[]>('/leave'),
        ]);
        setUsers(usersData);
        setSchedules(schedulesData);
        setLeaveRequests(leaveData);
      } catch {
        // silently fail
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  const weekStart = startOfWeek(new Date());
  const weekDays = getWeekDays(weekStart);
  const weekStartStr = isoDate(weekStart);
  const weekEndStr = isoDate(weekDays[6]);

  // Active staff
  const activeUsers = users.filter((u) => u.isActive);

  // All shift instances this week across schedules
  const weekInstances: ShiftInstance[] = schedules.flatMap(
    (s) =>
      (s.shiftInstances ?? []).filter(
        (si) => si.date >= weekStartStr && si.date <= weekEndStr,
      ),
  );

  // Staffing gap count
  const daysWithGaps = new Set<string>();
  weekInstances.forEach((si) => {
    const template = si.shiftTemplate;
    if (!template) return;
    const assignments = si.assignments ?? [];
    const doctors = assignments.filter((a) => a.user?.role === 'DOCTOR').length;
    const nurses = assignments.filter((a) => a.user?.role === 'NURSE').length;
    const frontDesk = assignments.filter((a) => a.user?.role === 'FRONT_DESK').length;
    if (
      doctors < template.minDoctors ||
      nurses < template.minNurses ||
      frontDesk < template.minFrontDesk
    ) {
      daysWithGaps.add(si.date);
    }
  });

  // Pending leave
  const pendingLeave = leaveRequests.filter((r) => r.status === 'PENDING');

  // Shifts this week
  const filledInstances = weekInstances.filter((si) => {
    const template = si.shiftTemplate;
    if (!template) return false;
    const assignments = si.assignments ?? [];
    const doctors = assignments.filter((a) => a.user?.role === 'DOCTOR').length;
    const nurses = assignments.filter((a) => a.user?.role === 'NURSE').length;
    const frontDesk = assignments.filter((a) => a.user?.role === 'FRONT_DESK').length;
    return (
      doctors >= template.minDoctors &&
      nurses >= template.minNurses &&
      frontDesk >= template.minFrontDesk
    );
  });

  // Upcoming leave in next 14 days
  const today = isoDate(new Date());
  const in14Days = isoDate(new Date(Date.now() + 14 * 24 * 60 * 60 * 1000));
  const upcomingLeave = leaveRequests.filter(
    (r) =>
      r.status === 'APPROVED' &&
      r.startDate >= today &&
      r.startDate <= in14Days,
  );

  // All assignments for weekly hours calc
  const allAssignments: Assignment[] = schedules.flatMap((s) =>
    (s.shiftInstances ?? []).flatMap((si) => si.assignments ?? []),
  );
  const allInstances = schedules.flatMap((s) =>
    (s.shiftInstances ?? []).map((si) => ({ id: si.id, date: si.date })),
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <h1 className="text-2xl font-semibold text-brand-fg">
        {t('dashboard.title')}
      </h1>

      {/* Metric cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title={t('dashboard.total_staff')}
          value={activeUsers.length}
          icon={UserGroupIcon}
          color="bg-brand-teal"
        />
        <MetricCard
          title={t('dashboard.shifts_this_week')}
          value={`${filledInstances.length}/${weekInstances.length}`}
          icon={CalendarDaysIcon}
          color="bg-blue-500"
          subtitle={`${t('dashboard.filled')} / ${t('dashboard.needed')}`}
        />
        <MetricCard
          title={t('dashboard.pending_leave')}
          value={pendingLeave.length}
          icon={ClockIcon}
          color="bg-amber-500"
        />
        <MetricCard
          title={t('dashboard.staffing_gaps')}
          value={daysWithGaps.size}
          icon={ExclamationTriangleIcon}
          color={daysWithGaps.size > 0 ? 'bg-red-500' : 'bg-green-500'}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly overview */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-brand-border overflow-hidden">
          <div className="px-5 py-4 border-b border-brand-border flex items-center justify-between">
            <h2 className="font-semibold text-brand-fg">{t('dashboard.weekly_overview')}</h2>
            <span className="text-xs text-brand-muted-fg">
              {formatDate(weekStart, 'd MMM')} – {formatDate(weekDays[6], 'd MMM yyyy')}
            </span>
          </div>
          <div className="divide-y divide-brand-border">
            {activeUsers.slice(0, 10).map((user) => {
              const planned = getWeeklyHoursForUserInRange(
                allAssignments,
                user.id,
                weekStart,
                allInstances,
              );
              const max = user.staffProfile?.maxHoursPerWeek ?? 40;
              const roleColor = ROLE_COLORS[user.role] ?? 'bg-gray-100 text-gray-700';

              return (
                <div key={user.id} className="flex items-center gap-4 px-5 py-3">
                  <div className="w-8 h-8 rounded-full bg-brand-teal flex items-center justify-center shrink-0">
                    <span className="text-white text-xs font-medium">
                      {user.name.charAt(0)}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium text-brand-fg truncate">
                        {user.name}
                      </span>
                      <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${roleColor}`}>
                        {t(`roles.${user.role}`)}
                      </span>
                    </div>
                    <HoursBar planned={planned} max={max} />
                  </div>
                  <span className="text-xs text-brand-muted-fg shrink-0">
                    {t('dashboard.planned_vs_max', { planned, max })}
                  </span>
                </div>
              );
            })}
            {activeUsers.length === 0 && (
              <div className="px-5 py-8 text-center text-brand-muted-fg text-sm">
                {t('common.no_data')}
              </div>
            )}
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Unfilled shifts */}
          <div className="bg-white rounded-2xl border border-brand-border overflow-hidden">
            <div className="px-5 py-4 border-b border-brand-border flex items-center justify-between">
              <h2 className="font-semibold text-brand-fg">{t('dashboard.unfilled_shifts')}</h2>
              <Link
                to="/unfilled"
                className="text-xs text-brand-teal hover:underline flex items-center gap-1"
              >
                {t('common.view_all', { defaultValue: 'View all' })}
                <ArrowRightIcon className="w-3 h-3" />
              </Link>
            </div>
            <div className="divide-y divide-brand-border max-h-48 overflow-y-auto">
              {weekInstances
                .filter((si) => {
                  const template = si.shiftTemplate;
                  if (!template) return false;
                  const assignments = si.assignments ?? [];
                  const doctors = assignments.filter((a) => a.user?.role === 'DOCTOR').length;
                  const nurses = assignments.filter((a) => a.user?.role === 'NURSE').length;
                  const frontDesk = assignments.filter((a) => a.user?.role === 'FRONT_DESK').length;
                  return (
                    doctors < template.minDoctors ||
                    nurses < template.minNurses ||
                    frontDesk < template.minFrontDesk
                  );
                })
                .slice(0, 5)
                .map((si) => (
                  <div key={si.id} className="px-5 py-3 flex items-center gap-3">
                    <ExclamationTriangleIcon className="w-4 h-4 text-red-500 shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-brand-fg">
                        {formatDate(si.date, 'd MMM')} —{' '}
                        {t(`shift_types.${si.shiftTemplate?.shiftType ?? 'MORNING'}`)}
                      </p>
                    </div>
                  </div>
                ))}
              {weekInstances.filter((si) => {
                const template = si.shiftTemplate;
                if (!template) return false;
                const assignments = si.assignments ?? [];
                return (
                  assignments.filter((a) => a.user?.role === 'DOCTOR').length < template.minDoctors ||
                  assignments.filter((a) => a.user?.role === 'NURSE').length < template.minNurses ||
                  assignments.filter((a) => a.user?.role === 'FRONT_DESK').length < template.minFrontDesk
                );
              }).length === 0 && (
                <div className="px-5 py-4 text-sm text-brand-muted-fg text-center">
                  {t('dashboard.no_unfilled_shifts')}
                </div>
              )}
            </div>
          </div>

          {/* Upcoming leave */}
          <div className="bg-white rounded-2xl border border-brand-border overflow-hidden">
            <div className="px-5 py-4 border-b border-brand-border">
              <h2 className="font-semibold text-brand-fg">{t('dashboard.upcoming_leave')}</h2>
            </div>
            <div className="divide-y divide-brand-border max-h-48 overflow-y-auto">
              {upcomingLeave.slice(0, 5).map((req) => {
                const user = users.find((u) => u.id === req.userId);
                return (
                  <div key={req.id} className="px-5 py-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-brand-fg">
                        {user?.name ?? req.userId}
                      </p>
                      <Badge variant="approved" label={t(`leave_types.${req.type}`)} size="sm" />
                    </div>
                    <p className="text-xs text-brand-muted-fg mt-0.5">
                      {formatDate(req.startDate, 'd MMM')} –{' '}
                      {formatDate(req.endDate, 'd MMM')}
                    </p>
                  </div>
                );
              })}
              {upcomingLeave.length === 0 && (
                <div className="px-5 py-4 text-sm text-brand-muted-fg text-center">
                  {t('dashboard.no_upcoming_leave')}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
