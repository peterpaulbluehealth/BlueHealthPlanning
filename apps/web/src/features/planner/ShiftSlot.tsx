import { useTranslation } from 'react-i18next';
import { useDroppable } from '@dnd-kit/core';
import { XMarkIcon, ExclamationTriangleIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import type { ShiftInstance, User, AvailabilityEntry } from '../../types';
import { SHIFT_COLORS, ROLE_COLORS, AVAILABILITY_COLORS } from '../../types';

interface ShiftSlotProps {
  instance: ShiftInstance;
  users: User[];
  availability: AvailabilityEntry[];
  onRemoveAssignment: (assignmentId: string) => void;
  canEdit: boolean;
  isDropTarget?: boolean;
}

interface MissingRoleCounts {
  doctors: number;
  nurses: number;
  frontDesk: number;
}

function computeMissingRoles(instance: ShiftInstance, users: User[]): MissingRoleCounts {
  const template = instance.shiftTemplate;
  if (!template) return { doctors: 0, nurses: 0, frontDesk: 0 };

  const assignments = (instance.assignments ?? []).filter((a) => !a.isBackup);

  const doctorsAssigned = assignments.filter(
    (a) => users.find((u) => u.id === a.userId)?.role === 'DOCTOR',
  ).length;
  const nursesAssigned = assignments.filter(
    (a) => users.find((u) => u.id === a.userId)?.role === 'NURSE',
  ).length;
  const frontDeskAssigned = assignments.filter(
    (a) => users.find((u) => u.id === a.userId)?.role === 'FRONT_DESK',
  ).length;

  return {
    doctors: Math.max(0, (template.minDoctors ?? 0) - doctorsAssigned),
    nurses: Math.max(0, (template.minNurses ?? 0) - nursesAssigned),
    frontDesk: Math.max(0, (template.minFrontDesk ?? 0) - frontDeskAssigned),
  };
}

export function ShiftSlot({
  instance,
  users,
  availability,
  onRemoveAssignment,
  canEdit,
}: ShiftSlotProps) {
  const { t } = useTranslation();
  const { setNodeRef, isOver } = useDroppable({ id: instance.id });

  const template = instance.shiftTemplate;
  const shiftType = template?.shiftType ?? 'MORNING';
  const assignments = instance.assignments ?? [];
  const missing = computeMissingRoles(instance, users);
  const hasGap = missing.doctors > 0 || missing.nurses > 0 || missing.frontDesk > 0;
  const isFullyStaffed = !hasGap && assignments.length > 0;
  const colorClass = SHIFT_COLORS[shiftType];

  const missingParts: string[] = [];
  if (missing.doctors > 0) missingParts.push(`${missing.doctors} ${t('planner.doctor', { count: missing.doctors })}`);
  if (missing.nurses > 0) missingParts.push(`${missing.nurses} ${t('planner.nurse', { count: missing.nurses })}`);
  if (missing.frontDesk > 0) missingParts.push(`${missing.frontDesk} ${t('planner.front_desk')}`);

  return (
    <div
      ref={setNodeRef}
      className={[
        'rounded-xl border-2 p-2 min-h-[80px] flex flex-col transition-all duration-150',
        colorClass,
        isOver && canEdit ? 'ring-2 ring-brand-teal ring-offset-1 scale-[1.01]' : '',
        hasGap ? 'border-red-300' : isFullyStaffed ? 'border-green-300' : 'border-transparent',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-1.5 gap-1">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-xs font-bold truncate">
            {t(`shift_types.${shiftType}`)}
          </span>
          {isFullyStaffed && (
            <CheckCircleIcon className="w-3.5 h-3.5 text-green-600 shrink-0" aria-hidden="true" />
          )}
        </div>
        {template && (
          <span className="text-xs opacity-70 shrink-0 tabular-nums">
            {template.startTime}–{template.endTime}
          </span>
        )}
      </div>

      {/* Missing roles warning */}
      {hasGap && (
        <div className="flex items-start gap-1 mb-1.5 bg-red-50 text-red-700 rounded-lg px-1.5 py-1">
          <ExclamationTriangleIcon className="w-3 h-3 mt-0.5 shrink-0" aria-hidden="true" />
          <span className="text-xs font-medium leading-tight">
            {t('planner.missing_roles', { roles: missingParts.join(', ') })}
          </span>
        </div>
      )}

      {/* Assignments */}
      <div className="flex-1 space-y-1">
        {assignments.length === 0 && (
          <div className="text-xs opacity-60 py-2 text-center italic">
            {canEdit ? t('planner.drop_here') : t('planner.no_assignments')}
          </div>
        )}

        {assignments.map((assignment) => {
          const assignedUser = users.find((u) => u.id === assignment.userId) ?? assignment.user;
          const avail = availability.find(
            (a) =>
              a.userId === assignment.userId &&
              a.date === instance.date &&
              (a.shiftType === shiftType || !a.shiftType),
          );
          const roleColor = assignedUser?.role ? ROLE_COLORS[assignedUser.role] : 'bg-gray-100 text-gray-700';
          const availBg = avail ? AVAILABILITY_COLORS[avail.status].split(' ')[0] : 'bg-gray-300';

          return (
            <div
              key={assignment.id}
              className="flex items-center gap-1 bg-white/75 rounded-lg px-1.5 py-0.5 group"
            >
              {/* Availability dot */}
              <span
                className={`w-1.5 h-1.5 rounded-full shrink-0 ${availBg}`}
                title={avail ? t(`status.${avail.status.toLowerCase()}`) : undefined}
              />

              {/* Name */}
              <span className="text-xs font-medium truncate flex-1 min-w-0">
                {assignedUser?.name ?? t('common.no_data')}
              </span>

              {/* Role chip */}
              {assignedUser?.role && (
                <span className={`text-xs px-1 rounded font-medium shrink-0 ${roleColor}`}>
                  {t(`roles.${assignedUser.role}`).charAt(0)}
                </span>
              )}

              {/* Backup badge */}
              {assignment.isBackup && (
                <span className="text-xs opacity-50 shrink-0">
                  ({t('planner.backup')})
                </span>
              )}

              {/* Remove button */}
              {canEdit && (
                <button
                  type="button"
                  onClick={() => onRemoveAssignment(assignment.id)}
                  className="p-0.5 rounded opacity-0 group-hover:opacity-100 hover:bg-red-100 text-red-500 shrink-0 transition-opacity"
                  title={t('planner.remove_assignment')}
                  aria-label={t('planner.remove_assignment')}
                >
                  <XMarkIcon className="w-3 h-3" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Drop indicator overlay */}
      {isOver && canEdit && (
        <div className="mt-1.5 text-center text-xs font-semibold text-brand-teal">
          {t('planner.drop_here')}
        </div>
      )}
    </div>
  );
}
