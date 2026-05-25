import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PrinterIcon,
  PlusIcon,
} from '@heroicons/react/24/outline';
import { api } from '../lib/api';
import { useAuth } from '../features/auth/useAuth';
import { useSchedule } from '../features/planner/useSchedule';
import { WeekView } from '../features/planner/WeekView';
import { DayView } from '../features/planner/DayView';
import { MonthView } from '../features/planner/MonthView';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Spinner } from '../components/Spinner';
import type { Schedule, Location } from '../types';
import {
  isoDate,
  startOfWeek,
  addDays,
  formatDate,
  parseIso,
} from '../lib/dates';

type PlannerView = 'week' | 'month' | 'day' | 'staff';

interface CreateScheduleData {
  name: string;
  locationId: string;
  startDate: string;
  endDate: string;
  notes?: string;
}

export function PlannerPage() {
  const { t } = useTranslation();
  const { isAdmin } = useAuth();

  const [allSchedules, setAllSchedules] = useState<Schedule[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [selectedScheduleId, setSelectedScheduleId] = useState<string>('');
  const [view, setView] = useState<PlannerView>('week');
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [isCreating, setIsCreating] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showPublishConfirm, setShowPublishConfirm] = useState(false);
  const [showAutoConfirm, setShowAutoConfirm] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isAutoBuilding, setIsAutoBuilding] = useState(false);

  const [createData, setCreateData] = useState<CreateScheduleData>({
    name: '',
    locationId: '',
    startDate: '',
    endDate: '',
  });

  const {
    schedule,
    users,
    templates,
    availability,
    suggestions,
    isLoading,
    createAssignment,
    deleteAssignment,
    publishSchedule,
    autoSchedule,
    applySuggestions,
    discardSuggestions,
    weeklyHoursForUser,
    reload,
  } = useSchedule(selectedScheduleId || undefined);

  useEffect(() => {
    async function load() {
      try {
        const [schedulesData, locationsData] = await Promise.all([
          isAdmin
            ? api.get<Schedule[]>('/schedules')
            : api.get<Schedule[]>('/schedules?status=PUBLISHED'),
          api.get<Location[]>('/locations'),
        ]);
        setAllSchedules(schedulesData);
        setLocations(locationsData);
        if (schedulesData.length > 0 && !selectedScheduleId) {
          setSelectedScheduleId(schedulesData[0].id);
        }
      } catch {
        // silently fail
      }
    }
    load();
  }, [isAdmin]);

  const weekStart = startOfWeek(currentDate);

  function navigate(direction: 1 | -1) {
    if (view === 'week' || view === 'staff') {
      setCurrentDate((d) => addDays(d, direction * 7));
    } else if (view === 'month') {
      setCurrentDate((d) => {
        const next = new Date(d);
        next.setMonth(next.getMonth() + direction);
        return next;
      });
    } else {
      setCurrentDate((d) => addDays(d, direction));
    }
  }

  async function handleAssign(shiftInstanceId: string, userId: string) {
    await createAssignment(shiftInstanceId, userId);
  }

  function handleRemoveAssignment(assignmentId: string) {
    deleteAssignment(assignmentId);
  }

  async function handlePublish() {
    setIsPublishing(true);
    try {
      await publishSchedule();
      setShowPublishConfirm(false);
      // refresh schedules list
      const updated = await api.get<Schedule[]>(
        isAdmin ? '/schedules' : '/schedules?status=PUBLISHED',
      );
      setAllSchedules(updated);
    } catch {
      // silently fail
    } finally {
      setIsPublishing(false);
    }
  }

  async function handleAutoSchedule() {
    setIsAutoBuilding(true);
    try {
      await autoSchedule();
      setShowAutoConfirm(false);
    } catch {
      // silently fail
    } finally {
      setIsAutoBuilding(false);
    }
  }

  async function handleCreateSchedule() {
    setIsCreating(true);
    try {
      const created = await api.post<Schedule>('/schedules', createData);
      setAllSchedules((prev) => [created, ...prev]);
      setSelectedScheduleId(created.id);
      setShowCreateModal(false);
      setCreateData({ name: '', locationId: '', startDate: '', endDate: '' });
    } catch {
      // silently fail
    } finally {
      setIsCreating(false);
    }
  }

  const isDraft = schedule?.status === 'DRAFT';
  const canEdit = isAdmin && isDraft;

  const viewTabs: { key: PlannerView; label: string }[] = [
    { key: 'week', label: t('planner.week_view') },
    { key: 'month', label: t('planner.month_view') },
    { key: 'day', label: t('planner.day_view') },
    { key: 'staff', label: t('planner.staff_view') },
  ];

  let navLabel = '';
  if (view === 'week' || view === 'staff') {
    navLabel = `${formatDate(weekStart, 'd MMM')} – ${formatDate(addDays(weekStart, 6), 'd MMM yyyy')}`;
  } else if (view === 'month') {
    navLabel = formatDate(currentDate, 'MMMM yyyy');
  } else {
    navLabel = formatDate(currentDate, 'EEEE d MMMM yyyy');
  }

  return (
    <div className="flex flex-col h-full">
      {/* Top toolbar */}
      <div className="bg-white border-b border-brand-border px-6 py-3 flex flex-wrap items-center gap-3">
        <h1 className="text-lg font-semibold text-brand-fg">
          {t('planner.title')}
        </h1>

        {/* Schedule selector */}
        <select
          value={selectedScheduleId}
          onChange={(e) => setSelectedScheduleId(e.target.value)}
          className="px-3 py-1.5 rounded-xl border border-brand-border text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-teal min-w-[180px]"
        >
          <option value="">{t('planner.select_schedule')}</option>
          {allSchedules.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} ({s.status === 'DRAFT' ? t('status.draft') : t('status.published')})
            </option>
          ))}
        </select>

        {/* Status badge */}
        {schedule && (
          <Badge
            variant={schedule.status === 'DRAFT' ? 'draft' : 'published'}
            label={
              schedule.status === 'DRAFT'
                ? t('status.draft')
                : t('status.published')
            }
          />
        )}

        <div className="flex-1" />

        {/* View tabs */}
        <div className="flex bg-brand-muted rounded-xl p-1 gap-0.5">
          {viewTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setView(tab.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                view === tab.key
                  ? 'bg-white text-brand-fg shadow-sm'
                  : 'text-brand-muted-fg hover:text-brand-fg'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Admin actions */}
        {isAdmin && (
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setShowCreateModal(true)}
            >
              <PlusIcon className="w-4 h-4" />
              {t('planner.create_schedule')}
            </Button>

            {schedule && isDraft && (
              <>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setShowAutoConfirm(true)}
                  loading={isAutoBuilding}
                >
                  {t('planner.auto_build')}
                </Button>
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => setShowPublishConfirm(true)}
                >
                  {t('planner.publish_schedule')}
                </Button>
              </>
            )}

            <a
              href={`/print?type=weekly&scheduleId=${selectedScheduleId}`}
              target="_blank"
              className="p-1.5 rounded-lg border border-brand-border text-brand-muted-fg hover:text-brand-fg hover:bg-brand-muted transition-colors"
              title={t('common.print')}
            >
              <PrinterIcon className="w-4 h-4" />
            </a>
          </div>
        )}
      </div>

      {/* Draft warning */}
      {isAdmin && schedule?.status === 'DRAFT' && (
        <div className="bg-amber-50 border-b border-amber-200 px-6 py-2 text-sm text-amber-700">
          {t('planner.draft_warning')}
        </div>
      )}

      {/* Auto-schedule suggestions banner */}
      {suggestions && (
        <div className="bg-blue-50 border-b border-blue-200 px-6 py-2 flex items-center gap-4">
          <span className="text-sm text-blue-700">
            {t('planner.suggestions_ready')} ({suggestions.length})
          </span>
          <Button size="sm" onClick={applySuggestions}>
            {t('planner.apply_suggestions')}
          </Button>
          <Button size="sm" variant="ghost" onClick={discardSuggestions}>
            {t('planner.discard_suggestions')}
          </Button>
        </div>
      )}

      {/* Navigation bar */}
      <div className="bg-white border-b border-brand-border px-6 py-2 flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="p-1.5 rounded-lg border border-brand-border text-brand-muted-fg hover:text-brand-fg hover:bg-brand-muted"
        >
          <ChevronLeftIcon className="w-4 h-4" />
        </button>
        <span className="text-sm font-medium text-brand-fg min-w-[200px] text-center">
          {navLabel}
        </span>
        <button
          type="button"
          onClick={() => navigate(1)}
          className="p-1.5 rounded-lg border border-brand-border text-brand-muted-fg hover:text-brand-fg hover:bg-brand-muted"
        >
          <ChevronRightIcon className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setCurrentDate(new Date())}
          className="px-3 py-1.5 text-xs rounded-lg border border-brand-border text-brand-muted-fg hover:text-brand-fg hover:bg-brand-muted"
        >
          {t('common.today')}
        </button>
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-hidden">
        {isLoading && (
          <div className="flex items-center justify-center h-full">
            <Spinner size="lg" />
          </div>
        )}

        {!isLoading && !schedule && (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-center px-6">
            <CalendarDaysIcon className="w-12 h-12 text-brand-muted-fg" />
            <h3 className="text-lg font-medium text-brand-fg">
              {t('planner.no_schedule')}
            </h3>
            <p className="text-sm text-brand-muted-fg max-w-sm">
              {t('planner.no_schedule_desc')}
            </p>
            {isAdmin && (
              <Button onClick={() => setShowCreateModal(true)}>
                <PlusIcon className="w-4 h-4" />
                {t('planner.create_schedule')}
              </Button>
            )}
          </div>
        )}

        {!isLoading && schedule && (
          <>
            {(view === 'week' || view === 'staff') && (
              <WeekView
                schedule={schedule}
                users={users}
                availability={availability}
                canEdit={canEdit}
                weekStart={weekStart}
                onAssign={handleAssign}
                onRemoveAssignment={handleRemoveAssignment}
                weeklyHoursForUser={weeklyHoursForUser}
              />
            )}
            {view === 'month' && (
              <div className="h-full overflow-y-auto">
                <MonthView
                  schedule={schedule}
                  users={users}
                  year={currentDate.getFullYear()}
                  month={currentDate.getMonth()}
                  canEdit={canEdit}
                  onDayClick={(day: Date) => {
                    setCurrentDate(day);
                    setView('day');
                  }}
                />
              </div>
            )}
            {view === 'day' && (
              <div className="h-full overflow-y-auto">
                <DayView
                  schedule={schedule}
                  users={users}
                  availability={availability}
                  canEdit={canEdit}
                  selectedDate={currentDate}
                  onAssign={handleAssign}
                  onRemoveAssignment={handleRemoveAssignment}
                />
              </div>
            )}
          </>
        )}
      </div>

      {/* Create schedule modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title={t('planner.create_schedule')}
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
              {t('common.cancel')}
            </Button>
            <Button
              onClick={handleCreateSchedule}
              loading={isCreating}
              disabled={!createData.name || !createData.locationId || !createData.startDate || !createData.endDate}
            >
              {t('common.create')}
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-brand-fg mb-1">
              {t('planner.schedule_name')}
            </label>
            <input
              type="text"
              value={createData.name}
              onChange={(e) => setCreateData((d) => ({ ...d, name: e.target.value }))}
              className="w-full px-3 py-2.5 rounded-xl border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-brand-fg mb-1">
              {t('common.location')}
            </label>
            <select
              value={createData.locationId}
              onChange={(e) => setCreateData((d) => ({ ...d, locationId: e.target.value }))}
              className="w-full px-3 py-2.5 rounded-xl border border-brand-border text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-teal"
              required
            >
              <option value="">{t('common.select')}</option>
              {locations.map((l) => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-brand-fg mb-1">
                {t('common.start_date')}
              </label>
              <input
                type="date"
                value={createData.startDate}
                onChange={(e) => setCreateData((d) => ({ ...d, startDate: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-xl border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-brand-fg mb-1">
                {t('common.end_date')}
              </label>
              <input
                type="date"
                value={createData.endDate}
                min={createData.startDate}
                onChange={(e) => setCreateData((d) => ({ ...d, endDate: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-xl border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal"
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-brand-fg mb-1">
              {t('planner.schedule_notes')} ({t('common.optional')})
            </label>
            <textarea
              value={createData.notes ?? ''}
              onChange={(e) => setCreateData((d) => ({ ...d, notes: e.target.value }))}
              rows={2}
              className="w-full px-3 py-2.5 rounded-xl border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal resize-none"
            />
          </div>
        </div>
      </Modal>

      {/* Publish confirm */}
      <ConfirmDialog
        isOpen={showPublishConfirm}
        onConfirm={handlePublish}
        onCancel={() => setShowPublishConfirm(false)}
        title={t('planner.publish_schedule')}
        message={t('planner.publish_confirm')}
        confirmLabel={t('common.publish')}
        confirmVariant="primary"
        isLoading={isPublishing}
      />

      {/* Auto-build confirm */}
      <ConfirmDialog
        isOpen={showAutoConfirm}
        onConfirm={handleAutoSchedule}
        onCancel={() => setShowAutoConfirm(false)}
        title={t('planner.auto_build')}
        message={t('planner.auto_build_confirm')}
        confirmLabel={t('common.apply')}
        confirmVariant="primary"
        isLoading={isAutoBuilding}
      />
    </div>
  );
}

// Avoid import error for missing icon
function CalendarDaysIcon({ className }: { className: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5"
      />
    </svg>
  );
}
