import { useTranslation } from 'react-i18next';
import type { AvailabilityEntry, AvailabilityStatus, ShiftType } from '../../types';
import { formatDate } from '../../lib/dates';

interface AvailabilityGridProps {
  days: Date[];
  entries: AvailabilityEntry[];
  onToggle: (date: string, shiftType: ShiftType, status: AvailabilityStatus | null) => void;
  readOnly?: boolean;
}

const SHIFT_TYPES: ShiftType[] = ['MORNING', 'MIDDAY', 'EVENING'];

const STATUS_CYCLE: (AvailabilityStatus | null)[] = [
  'AVAILABLE',
  'PREFERRED',
  'UNAVAILABLE',
  null,
];

const STATUS_CELL_CLASSES: Record<AvailabilityStatus, string> = {
  AVAILABLE: 'bg-green-100 border-green-300 text-green-800 hover:bg-green-200',
  PREFERRED: 'bg-blue-100 border-blue-300 text-blue-800 hover:bg-blue-200',
  UNAVAILABLE: 'bg-red-100 border-red-300 text-red-800 hover:bg-red-200',
  ON_LEAVE: 'bg-orange-100 border-orange-300 text-orange-800',
};

const EMPTY_CELL = 'bg-brand-muted border-brand-border text-brand-muted-fg hover:bg-brand-sage/20 cursor-pointer';

export function AvailabilityGrid({
  days,
  entries,
  onToggle,
  readOnly = false,
}: AvailabilityGridProps) {
  const { t } = useTranslation();

  function getEntry(date: string, shiftType: ShiftType): AvailabilityEntry | undefined {
    return entries.find((e) => e.date === date && e.shiftType === shiftType);
  }

  function handleCellClick(date: string, shiftType: ShiftType) {
    if (readOnly) return;
    const current = getEntry(date, shiftType);
    const currentStatus = current?.status ?? null;
    const idx = STATUS_CYCLE.indexOf(currentStatus);
    const nextStatus = STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length];
    onToggle(date, shiftType, nextStatus);
  }

  const shiftLabels: Record<ShiftType, string> = {
    MORNING: t('availability.shift_morning'),
    MIDDAY: t('availability.shift_midday'),
    EVENING: t('availability.shift_evening'),
  };

  const statusLabels: Record<AvailabilityStatus, string> = {
    AVAILABLE: t('status.available'),
    PREFERRED: t('status.preferred'),
    UNAVAILABLE: t('status.unavailable'),
    ON_LEAVE: t('status.on_leave'),
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm min-w-[600px]">
        <thead>
          <tr>
            <th className="text-left px-3 py-2 text-brand-muted-fg font-medium w-28">
              {t('common.type')}
            </th>
            {days.map((day) => (
              <th
                key={day.toISOString()}
                className="px-2 py-2 text-center text-brand-muted-fg font-medium"
              >
                <div className="text-xs uppercase tracking-wide">
                  {formatDate(day, 'EEE')}
                </div>
                <div className="text-sm font-semibold text-brand-fg mt-0.5">
                  {formatDate(day, 'd')}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {SHIFT_TYPES.map((shiftType) => (
            <tr key={shiftType}>
              <td className="px-3 py-1.5 font-medium text-brand-fg">
                {shiftLabels[shiftType]}
              </td>
              {days.map((day) => {
                const dateStr = formatDate(day, 'yyyy-MM-dd');
                const entry = getEntry(dateStr, shiftType);
                const status = entry?.status;
                const isLeave = status === 'ON_LEAVE';

                return (
                  <td key={day.toISOString()} className="px-1 py-1">
                    <div
                      onClick={() => handleCellClick(dateStr, shiftType)}
                      className={`
                        h-10 rounded-lg border text-xs font-medium flex items-center justify-center transition-colors
                        ${status ? STATUS_CELL_CLASSES[status] : EMPTY_CELL}
                        ${isLeave || readOnly ? 'cursor-default' : 'cursor-pointer'}
                      `}
                      title={status ? statusLabels[status] : undefined}
                    >
                      {status && (
                        <span className="truncate px-1">
                          {statusLabels[status].charAt(0)}
                        </span>
                      )}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 mt-4 px-1">
        {Object.entries(STATUS_CELL_CLASSES).map(([status, classes]) => (
          <div key={status} className="flex items-center gap-1.5">
            <div className={`w-4 h-4 rounded border ${classes}`} />
            <span className="text-xs text-brand-muted-fg">
              {statusLabels[status as AvailabilityStatus]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
