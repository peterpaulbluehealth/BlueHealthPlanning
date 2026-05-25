import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { UserPlusIcon, XMarkIcon, ExclamationTriangleIcon, CalendarDaysIcon } from '@heroicons/react/24/outline';
import type { Schedule, User, ShiftInstance, AvailabilityEntry, ShiftType } from '../../types';
import { SHIFT_COLORS, ROLE_COLORS, AVAILABILITY_COLORS } from '../../types';
import { isoDate, formatDate } from '../../lib/dates';
import { Button } from '../../components/Button';
import { Badge } from '../../components/Badge';

interface DayViewProps {
  schedule: Schedule;
  users: User[];
  availability: AvailabilityEntry[];
  selectedDate: Date;
  canEdit: boolean;
  onAssign: (shiftInstanceId: string, userId: string) => Promise<void>;
  onRemoveAssignment: (assignmentId: string) => void;
}

interface MissingRoles {
  doctors: number;
  nurses: number;
  frontDesk: number;
}

function getMissingRoles(instance: ShiftInstance): MissingRoles {
  const template = instance.shiftTemplate;
  if (!template) return { doctors: 0, nurses: 0, frontDesk: 0 };
  const assignments = (instance.assignments ?? []).filter((a) => !a.isBackup);
  const doctorCount = assignments.filter((a) => a.user?.role === 'DOCTOR').length;
  const nurseCount = assignments.filter((a) => a.user?.role === 'NURSE').length;
  const frontDeskCount = assignments.filter((a) => a.user?.role === 'FRONT_DESK').length;
  return {
    doctors: Math.max(0, template.minDoctors - doctorCount),
    nurses: Math.max(0, template.minNurses - nurseCount),
    frontDesk: Math.max(0, template.minFrontDesk - frontDeskCount),
  };
}

interface AddStaffDropdownProps {
  instance: ShiftInstance;
  users: User[];
  availability: AvailabilityEntry[];
  dateStr: string;
  shiftType: ShiftType;
  onAssign: (instanceId: string, userId: string) => Promise<void>;
  onClose: () => void;
}

function AddStaffDropdown({
  instance,
  users,
  availability,
  dateStr,
  shiftType,
  onAssign,
  onClose,
}: AddStaffDropdownProps) {
  const { t } = useTranslation();
  const [isAssigning, setIsAssigning] = useState(false);

  const assignedIds = new Set((instance.assignments ?? []).map((a) => a.userId));
  const unassigned = users.filter((u) => u.isActive && !assignedIds.has(u.id));

  async function handleClick(userId: string) {
    setIsAssigning(true);
    try {
      await onAssign(instance.id, userId);
      onClose();
    } finally {
      setIsAssigning(false);
    }
  }

  function getAvailStatus(userId: string) {
    return availability.find(
      (a) =>
        a.userId === userId &&
        a.date === dateStr &&
        (a.shiftType === shiftType || !a.shiftType),
    )?.status;
  }

  return (
    <div className="mt-3 border-t border-current/20 pt-3">
      <p className="text-xs font-semibold mb-2 opacity-75">
        {t('planner.assign_staff')}:
      </p>
      <div className="space-y-1 max-h-52 overflow-y-auto">
        {unassigned.length === 0 && (
          <p className="text-xs text-center opacity-60 py-2">{t('common.no_data')}</p>
        )}
        {unassigned.map((u) => {
          const avail = getAvailStatus(u.id);
          const roleColor = ROLE_COLORS[u.role];
          const availColor = avail ? AVAILABILITY_COLORS[avail] : '';
          return (
            <button
              key={u.id}
              type="button"
              onClick={() => handleClick(u.id)}
              disabled={isAssigning}
              className="flex items-center gap-2.5 w-full text-left px-3 py-2 rounded-xl bg-white/60 hover:bg-white/90 transition-colors disabled:opacity-50"
            >
              <div className="w-6 h-6 rounded-full bg-brand-teal flex items-center justify-center shrink-0">
                <span className="text-white text-xs font-medium">
                  {u.name.charAt(0)}
                </span>
              </div>
              <span className="flex-1 text-sm font-medium">{u.name}</span>
              <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${roleColor}`}>
                {t(`roles.${u.role}`)}
              </span>
              {avail && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${availColor}`}>
                  {t(`status.${avail.toLowerCase()}`)}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function DayView({
  schedule,
  users,
  availability,
  selectedDate,
  canEdit,
  onAssign,
  onRemoveAssignment,
}: DayViewProps) {
  const { t } = useTranslation();
  const [addingToInstance, setAddingToInstance] = useState<string | null>(null);

  const dateStr = isoDate(selectedDate);
  const dayInstances = (schedule.shiftInstances ?? []).filter(
    (si) => si.date === dateStr,
  );

  function getAvailStatus(userId: string, shiftType?: ShiftType) {
    return availability.find(
      (a) =>
        a.userId === userId &&
        a.date === dateStr &&
        (a.shiftType === shiftType || !a.shiftType),
    )?.status;
  }

  if (dayInstances.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16 text-center px-6">
        <CalendarDaysIcon className="w-10 h-10 text-brand-muted-fg/50" />
        <p className="text-brand-muted-fg text-sm">
          {t('planner.no_assignments')}
        </p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-4 max-w-3xl mx-auto">
      <h2 className="text-xl font-semibold text-brand-fg capitalize">
        {formatDate(selectedDate, 'EEEE d MMMM yyyy')}
      </h2>

      {dayInstances.map((instance) => {
        const template = instance.shiftTemplate;
        const shiftType = template?.shiftType ?? 'MORNING';
        const colorClass = SHIFT_COLORS[shiftType];
        const assignments = instance.assignments ?? [];
        const missing = getMissingRoles(instance);
        const hasMissing = missing.doctors > 0 || missing.nurses > 0 || missing.frontDesk > 0;
        const isAdding = addingToInstance === instance.id;

        return (
          <div key={instance.id} className={`rounded-2xl border-2 p-4 ${colorClass} ${hasMissing ? 'border-red-300' : 'border-transparent'}`}>
            {/* Shift header */}
            <div className="flex items-center justify-between mb-3 gap-2">
              <div className="flex items-center gap-3 flex-wrap">
                <h3 className="font-bold text-lg">
                  {t(`shift_types.${shiftType}`)}
                </h3>
                {template && (
                  <span className="text-sm opacity-70 tabular-nums">
                    {template.startTime}–{template.endTime}
                  </span>
                )}
                {hasMissing && (
                  <span className="flex items-center gap-1 text-xs text-red-700 bg-red-50 rounded-full px-2 py-0.5">
                    <ExclamationTriangleIcon className="w-3.5 h-3.5" />
                    {t('planner.missing_roles', {
                      roles: [
                        missing.doctors > 0 && `${missing.doctors} ${t('planner.doctor', { count: missing.doctors })}`,
                        missing.nurses > 0 && `${missing.nurses} ${t('planner.nurse', { count: missing.nurses })}`,
                        missing.frontDesk > 0 && `${missing.frontDesk} ${t('planner.front_desk')}`,
                      ]
                        .filter(Boolean)
                        .join(', '),
                    })}
                  </span>
                )}
              </div>

              {canEdit && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setAddingToInstance(isAdding ? null : instance.id)}
                >
                  <UserPlusIcon className="w-4 h-4" />
                  {isAdding ? t('common.close') : t('planner.assign_staff')}
                </Button>
              )}
            </div>

            {/* Staff requirements */}
            {template && (
              <div className="flex flex-wrap gap-2 mb-3">
                <span className="text-xs opacity-60 self-center">{t('planner.needs')}:</span>
                {template.minDoctors > 0 && (
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${missing.doctors > 0 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                    {template.minDoctors} {t('planner.doctors')}
                  </span>
                )}
                {template.minNurses > 0 && (
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${missing.nurses > 0 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                    {template.minNurses} {t('planner.nurses')}
                  </span>
                )}
                {template.minFrontDesk > 0 && (
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${missing.frontDesk > 0 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                    {template.minFrontDesk} {t('planner.front_desk')}
                  </span>
                )}
              </div>
            )}

            {/* Assigned staff list */}
            <div className="space-y-2">
              {assignments.length === 0 && (
                <p className="text-sm opacity-60 text-center py-2 italic">
                  {t('planner.no_assignments')}
                </p>
              )}
              {assignments.map((assignment) => {
                const assignedUser =
                  users.find((u) => u.id === assignment.userId) ?? assignment.user;
                const avail = getAvailStatus(assignment.userId, shiftType);
                const roleColor = assignedUser?.role ? ROLE_COLORS[assignedUser.role] : '';
                const availVariant = avail
                  ? (avail.toLowerCase() as 'available' | 'unavailable' | 'preferred' | 'on_leave')
                  : null;

                return (
                  <div
                    key={assignment.id}
                    className="flex items-center gap-3 bg-white/75 rounded-xl px-3 py-2.5"
                  >
                    {/* Avatar */}
                    <div className="w-8 h-8 rounded-full bg-brand-teal flex items-center justify-center shrink-0">
                      <span className="text-white text-xs font-semibold">
                        {assignedUser?.name.charAt(0) ?? '?'}
                      </span>
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-brand-fg">
                          {assignedUser?.name ?? t('common.no_data')}
                        </span>
                        {assignment.isBackup && (
                          <Badge variant="assigned" label={t('planner.backup')} size="sm" />
                        )}
                        {assignment.isTraining && (
                          <Badge variant="assigned" label={t('planner.training')} size="sm" />
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                        {assignedUser?.role && (
                          <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${roleColor}`}>
                            {t(`roles.${assignedUser.role}`)}
                          </span>
                        )}
                        {availVariant && (
                          <Badge
                            variant={availVariant}
                            label={t(`status.${availVariant}`)}
                            size="sm"
                          />
                        )}
                        {assignment.hours !== undefined && (
                          <span className="text-xs text-brand-muted-fg">
                            {assignment.hours}h
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Remove */}
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => onRemoveAssignment(assignment.id)}
                        className="p-1 rounded-lg text-brand-muted-fg hover:text-red-600 hover:bg-red-100 transition-colors shrink-0"
                        title={t('planner.remove_assignment')}
                        aria-label={t('planner.remove_assignment')}
                      >
                        <XMarkIcon className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Add staff dropdown */}
            {canEdit && isAdding && (
              <AddStaffDropdown
                instance={instance}
                users={users}
                availability={availability}
                dateStr={dateStr}
                shiftType={shiftType}
                onAssign={onAssign}
                onClose={() => setAddingToInstance(null)}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
