import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  HomeIcon,
  CalendarDaysIcon,
  ClockIcon,
  UserGroupIcon,
  ExclamationTriangleIcon,
  Cog6ToothIcon,
  ArrowLeftOnRectangleIcon,
  SunIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../features/auth/useAuth';
import { Badge } from './Badge';

interface NavItem {
  to: string;
  labelKey: string;
  icon: typeof HomeIcon;
  adminOnly?: boolean;
}

const navItems: NavItem[] = [
  { to: '/dashboard', labelKey: 'nav.dashboard', icon: HomeIcon },
  { to: '/planner', labelKey: 'nav.planner', icon: CalendarDaysIcon },
  { to: '/availability', labelKey: 'nav.availability', icon: ClockIcon },
  { to: '/leave', labelKey: 'nav.leave', icon: SunIcon },
  { to: '/staff', labelKey: 'nav.staff', icon: UserGroupIcon, adminOnly: true },
  { to: '/unfilled', labelKey: 'nav.unfilled_shifts', icon: ExclamationTriangleIcon },
  { to: '/settings', labelKey: 'nav.settings', icon: Cog6ToothIcon, adminOnly: true },
];

interface SidebarProps {
  onClose?: () => void;
}

export function Sidebar({ onClose }: SidebarProps) {
  const { t } = useTranslation();
  const { user, isAdmin, logout } = useAuth();

  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-brand-border/50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-brand-teal flex items-center justify-center">
            <span className="text-white font-bold text-sm">BH</span>
          </div>
          <div>
            <p className="font-semibold text-brand-fg text-sm leading-none">Blue Health</p>
            <p className="text-xs text-brand-muted-fg">Staff Planning</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          if (item.adminOnly && !isAdmin) return null;
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-brand-sage text-brand-fg'
                    : 'text-brand-muted-fg hover:text-brand-fg hover:bg-brand-muted'
                }`
              }
            >
              <Icon className="w-5 h-5 shrink-0" />
              {t(item.labelKey)}
            </NavLink>
          );
        })}
      </nav>

      {/* User section */}
      {user && (
        <div className="px-3 py-4 border-t border-brand-border/50">
          <div className="flex items-center gap-3 px-3 py-2 mb-1">
            <div className="w-8 h-8 rounded-full bg-brand-teal flex items-center justify-center shrink-0">
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="w-8 h-8 rounded-full object-cover"
                />
              ) : (
                <span className="text-white text-sm font-medium">
                  {user.name.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-brand-fg truncate">{user.name}</p>
              <p className="text-xs text-brand-muted-fg truncate">{user.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-brand-muted-fg hover:text-brand-fg hover:bg-brand-muted transition-colors"
          >
            <ArrowLeftOnRectangleIcon className="w-5 h-5 shrink-0" />
            {t('nav.logout')}
          </button>
        </div>
      )}
    </div>
  );
}
