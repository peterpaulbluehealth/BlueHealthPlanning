import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { format, isToday, parseISO } from 'date-fns';
import type { Schedule, User, ShiftInstance, AvailabilityEntry } from '../../types';
import { ShiftSlot } from './ShiftSlot';
import { StaffPanel } from './StaffPanel';
import { isoDate, getWeekDays, formatDate } from '../../lib/dates';

interface WeekViewProps {
  schedule: Schedule;
  users: User[];
  availability: AvailabilityEntry[];
  weekStart: Date;
  canEdit: boolean;
  onAssign: (shiftInstanceId: string, userId: string) => Promise<void>;
  onRemoveAssignment: (assignmentId: string) => void;
  weeklyHoursForUser: (userId: string, weekStart: Date) => number;
}

const SHIFT_ORDER = ['MORNING', 'MIDDAY', 'EVENING'] as const;

function getInstancesForDay(shiftInstances: ShiftInstance[], date: Date): ShiftInstance[] {
  const dateStr = isoDate(date);
  return shiftInstances
    .filter((si) => si.date === dateStr)
    .sort((a, b) => {
      const aIdx = SHIFT_ORDER.indexOf(a.shiftTemplate?.shiftType ?? 'MORNING');
      const bIdx = SHIFT_ORDER.indexOf(b.shiftTemplate?.shiftType ?? 'MORNING');
      return aIdx - bIdx;
    });
}

export function WeekView({
  schedule,
  users,
  availability,
  weekStart,
  canEdit,
  onAssign,
  onRemoveAssignment,
  weeklyHoursForUser,
}: WeekViewProps) {
  const { t } = useTranslation();
  const [activeDragUserId, setActiveDragUserId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(weekStart);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  const weekDays = getWeekDays(weekStart);
  const shiftInstances = schedule.shiftInstances ?? [];

  // Build weekly hours map for StaffPanel
  const weeklyHours: Record<string, number> = {};
  for (const user of users) {
    weeklyHours[user.id] = weeklyHoursForUser(user.id, weekStart);
  }

  const handleDragStart = useCallback((event: DragStartEvent) => {
    const userId = event.active.data.current?.userId as string | undefined;
    if (userId) setActiveDragUserId(userId);
  }, []);

  const handleDragEnd = useCallback(
    async (event: DragEndEvent) => {
      setActiveDragUserId(null);
      const { active, over } = event;
      if (!over || !active.data.current?.userId) return;

      const userId = active.data.current.userId as string;
      const shiftInstanceId = over.id as string;

      const instance = shiftInstances.find((si) => si.id === shiftInstanceId);
      if (!instance) return;

      await onAssign(shiftInstanceId, userId);
    },
    [shiftInstances, onAssign],
  );

  const draggedUser = activeDragUserId
    ? users.find((u) => u.id === activeDragUserId)
    : null;

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex h-full overflow-hidden">
        {/* Staff panel */}
        <StaffPanel
          users={users}
          selectedDate={selectedDate}
          availability={availability}
          weeklyHours={weeklyHours}
          canDrag={canEdit}
        />

        {/* Week grid */}
        <div className="flex-1 overflow-auto">
          {/* Day column headers */}
          <div
            className="grid sticky top-0 z-10 bg-white border-b border-brand-border shadow-sm"
            style={{ gridTemplateColumns: `repeat(7, minmax(0, 1fr))` }}
          >
            {weekDays.map((day) => {
              const today = isToday(day);
              return (
                <button
                  key={day.toISOString()}
                  type="button"
                  onClick={() => setSelectedDate(day)}
                  className={[
                    'px-2 py-2.5 text-center border-r border-brand-border last:border-r-0',
                    'transition-colors hover:bg-brand-muted/50',
                    today ? 'bg-brand-teal/5' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <div className="text-xs uppercase tracking-wide text-brand-muted-fg font-medium">
                    {formatDate(day, 'EEE')}
                  </div>
                  <div
                    className={[
                      'text-sm font-semibold mt-0.5 w-7 h-7 rounded-full mx-auto flex items-center justify-center',
                      today
                        ? 'bg-brand-teal text-white'
                        : 'text-brand-fg',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    {format(day, 'd')}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Shift slot grid */}
          <div
            className="grid min-h-0"
            style={{ gridTemplateColumns: `repeat(7, minmax(0, 1fr))` }}
          >
            {weekDays.map((day) => {
              const instances = getInstancesForDay(shiftInstances, day);
              const today = isToday(day);

              return (
                <div
                  key={day.toISOString()}
                  className={[
                    'border-r border-b border-brand-border last:border-r-0 p-2 space-y-2 min-h-[160px]',
                    today ? 'bg-brand-teal/5' : 'bg-white',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  {instances.map((instance) => (
                    <ShiftSlot
                      key={instance.id}
                      instance={instance}
                      users={users}
                      availability={availability}
                      canEdit={canEdit}
                      onRemoveAssignment={onRemoveAssignment}
                    />
                  ))}

                  {instances.length === 0 && (
                    <div className="flex items-center justify-center h-16 text-xs text-brand-muted-fg/60 italic select-none">
                      —
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Drag overlay */}
      <DragOverlay dropAnimation={null}>
        {draggedUser && (
          <div className="px-3 py-2 bg-white border-2 border-brand-teal rounded-xl shadow-xl text-sm font-semibold text-brand-fg pointer-events-none">
            {draggedUser.name}
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
