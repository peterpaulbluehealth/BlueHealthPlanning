interface HoursBarProps {
  planned: number;
  max: number;
  showLabels?: boolean;
  compact?: boolean;
}

export function HoursBar({ planned, max, showLabels = true, compact = false }: HoursBarProps) {
  const percentage = max > 0 ? Math.min(100, (planned / max) * 100) : 0;
  const isOver = planned > max;
  const isWarn = !isOver && percentage >= 80;

  const barColor = isOver
    ? 'bg-red-500'
    : isWarn
    ? 'bg-amber-500'
    : 'bg-brand-success';

  if (compact) {
    return (
      <div className="flex items-center gap-1.5 min-w-0">
        <div className="flex-1 h-1.5 bg-brand-muted rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${barColor}`}
            style={{ width: `${percentage}%` }}
          />
        </div>
        <span
          className={`text-xs font-medium shrink-0 ${
            isOver ? 'text-red-600' : isWarn ? 'text-amber-600' : 'text-brand-muted-fg'
          }`}
        >
          {planned}h
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {showLabels && (
        <div className="flex items-center justify-between text-xs">
          <span
            className={`font-medium ${
              isOver ? 'text-red-600' : isWarn ? 'text-amber-600' : 'text-brand-fg'
            }`}
          >
            {planned}h
          </span>
          <span className="text-brand-muted-fg">/ {max}h</span>
        </div>
      )}
      <div className="h-2 bg-brand-muted rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${barColor}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
