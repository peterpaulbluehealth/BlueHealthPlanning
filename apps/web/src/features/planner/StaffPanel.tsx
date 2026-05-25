import { useTranslation } from 'react-i18next';
import { useDraggable } from '@dnd-kit/core';
import type { User, AvailabilityEntry, UserRole } from '../../types';
import { ROLE_COLORS, AVAILABILITY_COLORS } from '../../types';
import { HoursBar } from './HoursBar';
import { isoDate } from '../../lib/dates';

interface StaffPanelProps {
  users: User[];
  selectedDate: Date;
  availability: AvailabilityEntry[];
  weeklyHours: Record<string, number>;
  canDrag: boolean;
}

interface DraggableCardProps {
  user: User;
  availStatus: string | undefined;
  plannedHours: number;
  canDrag: boolean;
}

const ROLE_AVATAR_COLORS: Record<UserRole, string> = {
  ADMIN: 'bg-purple-500',
  DOCTOR: 'bg-teal-500',
  NURSE: 'bg-pink-500',
  FRONT_DESK: 'bg-sky-500',
  OPS_MANAGER: 'bg-orange-500',
};

const ROLE_ORDER: UserRole[] = ['DOCTOR', 'NURSE', 'FRONT_DESK', 'ADMIN', 'OPS_MANAGER'];

function DraggableCard({ user, availStatus, plannedHours, canDrag }: DraggableCardProps) {
  const { t } = useTranslation();
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: user.id,
    data: { userId: user.id, userRole: user.role },
    disabled: !canDrag,
  });

  const maxHours = user.staffProfile?.maxHoursPerWeek ?? 40;
  const roleColor = ROLE_COLORS[user.role];
  const avatarColor = ROLE_AVATAR_COLORS[user.role];
  const availColorClass = availStatus ? AVAILABILITY_COLORS[availStatus as keyof typeof AVAILABILITY_COLORS] : '';
  const availBg = availColorClass ? availColorClass.split(' ')[0] : '';

  return (
    <div
      ref={setNodeRef}
      {...(canDrag ? { ...attributes, ...listeners } : {})}
      className={[
        'flex items-center gap-2.5 px-3 py-2 rounded-xl border border-brand-border bg-brand-card',
        'transition-all select-none',
        canDrag ? 'cursor-grab active:cursor-grabbing' : 'cursor-default',
        isDragging ? 'opacity-40 shadow-lg scale-[0.98]' : 'hover:shadow-sm hover:border-brand-teal/40',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* Avatar */}
      <div
        className={`w-8 h-8 rounded-full ${avatarColor} flex items-center justify-center shrink-0 text-white text-xs font-semibold`}
        aria-hidden="true"
      >
        {user.name.charAt(0).toUpperCase()}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 mb-0.5">
          <span className="text-xs font-semibold text-brand-fg truncate">
            {user.name}
          </span>
          {availStatus && (
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${availBg}`}
              title={t(`status.${availStatus.toLowerCase()}`)}
              aria-label={t(`status.${availStatus.toLowerCase()}`)}
            />
          )}
        </div>

        <div className="flex items-center gap-1.5 mb-1">
          <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium shrink-0 ${roleColor}`}>
            {t(`roles.${user.role}`)}
          </span>
          {user.staffProfile?.contractType && (
            <span className="text-xs text-brand-muted-fg truncate">
              {t(`contract_types.${user.staffProfile.contractType}`)}
            </span>
          )}
        </div>

        <HoursBar planned={plannedHours} max={maxHours} compact showLabels />
      </div>
    </div>
  );
}

interface RoleSectionProps {
  role: UserRole;
  users: User[];
  selectedDate: Date;
  availability: AvailabilityEntry[];
  weeklyHours: Record<string, number>;
  canDrag: boolean;
}

function RoleSection({ role, users, selectedDate, availability, weeklyHours, canDrag }: RoleSectionProps) {
  const { t } = useTranslation();
  const dateStr = isoDate(selectedDate);

  const roleUsers = users.filter((u) => u.isActive && u.role === role);
  if (roleUsers.length === 0) return null;

  function getAvailStatus(userId: string): string | undefined {
    return availability.find(
      (a) => a.userId === userId && a.date === dateStr,
    )?.status;
  }

  return (
    <div>
      <h4 className="text-xs font-semibold text-brand-muted-fg uppercase tracking-wider px-1 mb-1.5">
        {t(`roles.${role}`)}
      </h4>
      <div className="space-y-1.5">
        {roleUsers.map((user) => (
          <DraggableCard
            key={user.id}
            user={user}
            availStatus={getAvailStatus(user.id)}
            plannedHours={weeklyHours[user.id] ?? 0}
            canDrag={canDrag}
          />
        ))}
      </div>
    </div>
  );
}

export function StaffPanel({
  users,
  selectedDate,
  availability,
  weeklyHours,
  canDrag,
}: StaffPanelProps) {
  const { t } = useTranslation();

  const activeUserCount = users.filter((u) => u.isActive).length;

  return (
    <aside className="w-64 shrink-0 flex flex-col bg-white border-r border-brand-border h-full">
      {/* Header */}
      <div className="px-4 py-3 border-b border-brand-border">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-brand-fg">
            {t('planner.all_staff')}
          </h3>
          <span className="text-xs text-brand-muted-fg tabular-nums">
            {activeUserCount}
          </span>
        </div>
        <p className="text-xs text-brand-muted-fg mt-0.5">
          {canDrag ? t('planner.drag_to_assign') : t('planner.planned_hours')}
        </p>
      </div>

      {/* Grouped staff list */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {ROLE_ORDER.map((role) => (
          <RoleSection
            key={role}
            role={role}
            users={users}
            selectedDate={selectedDate}
            availability={availability}
            weeklyHours={weeklyHours}
            canDrag={canDrag}
          />
        ))}

        {activeUserCount === 0 && (
          <p className="text-sm text-brand-muted-fg text-center py-6">
            {t('common.no_data')}
          </p>
        )}
      </div>
    </aside>
  );
}
