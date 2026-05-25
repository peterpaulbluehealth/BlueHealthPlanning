import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../features/auth/useAuth';
import { useAvailability } from '../features/availability/useAvailability';
import { AvailabilityGrid } from '../features/availability/AvailabilityGrid';
import { Button } from '../components/Button';
import { Spinner } from '../components/Spinner';
import type { User, AvailabilityStatus, ShiftType } from '../types';
import {
  startOfWeek,
  getWeekDays,
  addDays,
  isoDate,
  formatDate,
} from '../lib/dates';
import { api } from '../lib/api';
import { useEffect } from 'react';

export function AvailabilityPage() {
  const { t } = useTranslation();
  const { user, isAdmin } = useAuth();

  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const viewUserId = isAdmin && selectedUserId ? selectedUserId : user?.id ?? '';

  const weekDays = getWeekDays(weekStart);
  const dateFrom = isoDate(weekDays[0]);
  const dateTo = isoDate(weekDays[6]);

  const { entries, setAvailability, isLoading } = useAvailability(
    viewUserId,
    dateFrom,
    dateTo,
  );

  useEffect(() => {
    if (isAdmin) {
      api
        .get<User[]>('/users')
        .then((users) => setAllUsers(users.filter((u) => u.isActive)))
        .catch(() => undefined);
    }
  }, [isAdmin]);

  function prevWeek() {
    setWeekStart((d) => addDays(d, -7));
  }

  function nextWeek() {
    setWeekStart((d) => addDays(d, 7));
  }

  function goToday() {
    setWeekStart(startOfWeek(new Date()));
  }

  async function handleToggle(
    date: string,
    shiftType: ShiftType,
    status: AvailabilityStatus | null,
  ) {
    await setAvailability(date, shiftType, status);
    setSaveMessage(t('availability.saved'));
    setTimeout(() => setSaveMessage(null), 2000);
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-brand-fg">
          {t('availability.title')}
        </h1>

        {isAdmin && allUsers.length > 0 && (
          <div className="flex items-center gap-2">
            <label className="text-sm text-brand-muted-fg">
              {t('availability.view_user')}:
            </label>
            <select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-brand-border text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-teal"
            >
              <option value="">{t('common.select')} ({user?.name})</option>
              {allUsers.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-brand-border overflow-hidden">
        {/* Navigation */}
        <div className="px-6 py-4 border-b border-brand-border flex items-center gap-4">
          <button
            type="button"
            onClick={prevWeek}
            className="p-1.5 rounded-lg border border-brand-border text-brand-muted-fg hover:text-brand-fg hover:bg-brand-muted"
          >
            <ChevronLeftIcon className="w-4 h-4" />
          </button>
          <span className="text-sm font-medium text-brand-fg">
            {t('availability.week_range', {
              from: formatDate(weekDays[0], 'd MMM'),
              to: formatDate(weekDays[6], 'd MMM yyyy'),
            })}
          </span>
          <button
            type="button"
            onClick={nextWeek}
            className="p-1.5 rounded-lg border border-brand-border text-brand-muted-fg hover:text-brand-fg hover:bg-brand-muted"
          >
            <ChevronRightIcon className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={goToday}
            className="px-3 py-1.5 text-xs rounded-lg border border-brand-border text-brand-muted-fg hover:text-brand-fg hover:bg-brand-muted"
          >
            {t('common.today')}
          </button>

          <div className="flex-1" />

          {saveMessage && (
            <span className="text-sm text-brand-success font-medium">
              {saveMessage}
            </span>
          )}
        </div>

        {/* Grid */}
        <div className="p-6">
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Spinner />
            </div>
          ) : (
            <>
              <p className="text-sm text-brand-muted-fg mb-4">
                {t('availability.click_to_toggle')}
              </p>
              <AvailabilityGrid
                days={weekDays}
                entries={entries}
                onToggle={handleToggle}
                readOnly={isAdmin && !!selectedUserId}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
