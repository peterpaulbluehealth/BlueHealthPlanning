import { useTranslation } from 'react-i18next';
import { PencilSquareIcon } from '@heroicons/react/24/outline';
import type { User } from '../../types';
import { ROLE_COLORS, CONTRACT_LABELS } from '../../types';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';

interface StaffListProps {
  users: User[];
  onEdit: (user: User) => void;
  onDeactivate: (userId: string) => void;
}

const ROLE_AVATAR_BG: Record<string, string> = {
  ADMIN: 'bg-purple-500',
  DOCTOR: 'bg-teal-500',
  NURSE: 'bg-pink-500',
  FRONT_DESK: 'bg-sky-500',
  OPS_MANAGER: 'bg-orange-500',
};

export function StaffList({ users, onEdit, onDeactivate }: StaffListProps) {
  const { t } = useTranslation();

  if (users.length === 0) {
    return (
      <div className="text-center py-12 text-brand-muted-fg">
        {t('staff.no_staff')}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-brand-border">
      <table className="min-w-full divide-y divide-brand-border">
        <thead className="bg-brand-muted/50">
          <tr>
            <th
              scope="col"
              className="px-4 py-3 text-left text-xs font-semibold text-brand-muted-fg uppercase tracking-wider"
            >
              {t('common.name')}
            </th>
            <th
              scope="col"
              className="px-4 py-3 text-left text-xs font-semibold text-brand-muted-fg uppercase tracking-wider"
            >
              {t('common.email')}
            </th>
            <th
              scope="col"
              className="px-4 py-3 text-left text-xs font-semibold text-brand-muted-fg uppercase tracking-wider"
            >
              {t('common.role')}
            </th>
            <th
              scope="col"
              className="px-4 py-3 text-left text-xs font-semibold text-brand-muted-fg uppercase tracking-wider"
            >
              {t('staff.contract_type')}
            </th>
            <th
              scope="col"
              className="px-4 py-3 text-left text-xs font-semibold text-brand-muted-fg uppercase tracking-wider"
            >
              {t('staff.max_hours_week')}
            </th>
            <th
              scope="col"
              className="px-4 py-3 text-left text-xs font-semibold text-brand-muted-fg uppercase tracking-wider"
            >
              {t('common.status')}
            </th>
            <th scope="col" className="px-4 py-3 text-right">
              <span className="sr-only">{t('common.actions')}</span>
            </th>
          </tr>
        </thead>

        <tbody className="bg-white divide-y divide-brand-border">
          {users.map((user) => {
            const avatarBg = ROLE_AVATAR_BG[user.role] ?? 'bg-gray-500';
            const roleColor = ROLE_COLORS[user.role];
            const contractLabel = user.staffProfile?.contractType
              ? CONTRACT_LABELS[user.staffProfile.contractType]
              : '—';
            const maxHours = user.staffProfile?.maxHoursPerWeek;

            return (
              <tr
                key={user.id}
                className={`transition-colors hover:bg-brand-muted/30 ${
                  !user.isActive ? 'opacity-60' : ''
                }`}
              >
                {/* Avatar + name */}
                <td className="px-4 py-3 whitespace-nowrap">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-full ${avatarBg} flex items-center justify-center shrink-0`}
                      aria-hidden="true"
                    >
                      <span className="text-white text-xs font-semibold">
                        {user.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <span className="text-sm font-semibold text-brand-fg">
                      {user.name}
                    </span>
                  </div>
                </td>

                {/* Email */}
                <td className="px-4 py-3 whitespace-nowrap">
                  <span className="text-sm text-brand-muted-fg">{user.email}</span>
                </td>

                {/* Role badge */}
                <td className="px-4 py-3 whitespace-nowrap">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${roleColor}`}>
                    {t(`roles.${user.role}`)}
                  </span>
                </td>

                {/* Contract type */}
                <td className="px-4 py-3 whitespace-nowrap">
                  <span className="text-sm text-brand-fg">{contractLabel}</span>
                </td>

                {/* Max hours */}
                <td className="px-4 py-3 whitespace-nowrap">
                  <span className="text-sm text-brand-fg tabular-nums">
                    {maxHours !== undefined ? `${maxHours}h` : '—'}
                  </span>
                </td>

                {/* Status badge */}
                <td className="px-4 py-3 whitespace-nowrap">
                  <Badge
                    variant={user.isActive ? 'available' : 'unavailable'}
                    label={user.isActive ? t('common.active') : t('common.inactive')}
                    size="sm"
                  />
                </td>

                {/* Actions */}
                <td className="px-4 py-3 whitespace-nowrap text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onEdit(user)}
                      aria-label={`${t('common.edit')} ${user.name}`}
                    >
                      <PencilSquareIcon className="w-4 h-4" />
                      {t('common.edit')}
                    </Button>
                    {user.isActive && (
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => onDeactivate(user.id)}
                        aria-label={`${t('common.deactivate')} ${user.name}`}
                      >
                        {t('common.deactivate')}
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
