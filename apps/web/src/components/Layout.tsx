import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';
import { Sidebar } from './Sidebar';
import { useAuth } from '../features/auth/useAuth';
import i18n from '../lib/i18n';

const ROLE_BADGE_COLORS: Record<string, string> = {
  ADMIN: 'bg-purple-100 text-purple-800',
  DOCTOR: 'bg-teal-100 text-teal-800',
  NURSE: 'bg-pink-100 text-pink-800',
  FRONT_DESK: 'bg-sky-100 text-sky-800',
  OPS_MANAGER: 'bg-orange-100 text-orange-800',
};

export function Layout() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const currentLang = i18n.language.startsWith('nl') ? 'nl' : 'en';

  function toggleLang() {
    const next = currentLang === 'nl' ? 'en' : 'nl';
    i18n.changeLanguage(next);
  }

  return (
    <div className="flex h-screen bg-brand-bg overflow-hidden">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar — desktop */}
      <aside className="hidden lg:flex w-60 shrink-0 flex-col bg-white border-r border-brand-border h-screen">
        <Sidebar />
      </aside>

      {/* Sidebar — mobile drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-60 bg-white border-r border-brand-border flex flex-col transition-transform lg:hidden ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <Sidebar onClose={() => setSidebarOpen(false)} />
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="h-14 bg-white border-b border-brand-border flex items-center gap-4 px-4 shrink-0">
          <button
            type="button"
            className="lg:hidden p-1.5 rounded-lg text-brand-muted-fg hover:text-brand-fg hover:bg-brand-muted"
            onClick={() => setSidebarOpen(true)}
          >
            <Bars3Icon className="w-5 h-5" />
          </button>

          <div className="flex-1" />

          {/* Language toggle */}
          <button
            type="button"
            onClick={toggleLang}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-brand-border text-brand-muted-fg hover:text-brand-fg hover:bg-brand-muted transition-colors"
          >
            {currentLang === 'nl' ? 'EN' : 'NL'}
          </button>

          {/* User info */}
          {user && (
            <div className="flex items-center gap-2">
              <div
                className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                  ROLE_BADGE_COLORS[user.role] ?? 'bg-gray-100 text-gray-700'
                }`}
              >
                {t(`roles.${user.role}`)}
              </div>
              <span className="text-sm font-medium text-brand-fg hidden sm:block">
                {user.name}
              </span>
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
            </div>
          )}
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
