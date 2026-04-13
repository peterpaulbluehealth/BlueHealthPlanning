import { ColorStatus, type TrendPoint } from "@bluehealth/shared";

type SparklineProps = {
  points: TrendPoint[];
  colorStatus: ColorStatus | null;
  width?: number;
  height?: number;
};

const STROKE_COLORS: Record<ColorStatus, string> = {
  [ColorStatus.GREEN]: "var(--color-status-green)",
  [ColorStatus.YELLOW]: "var(--color-status-yellow)",
  [ColorStatus.RED]: "var(--color-status-red)",
};

const PADDING = 4;

export function Sparkline({
  points,
  colorStatus,
  width = 80,
  height = 32,
}: SparklineProps) {
  // Filter out null days, keeping index as the X position (0–6 = 7 days)
  const plotted = points
    .map((p, i) => (p.avg !== null ? { x: i, y: p.avg } : null))
    .filter((p): p is { x: number; y: number } => p !== null);

  // Less than 2 points — show a dashed placeholder line
  if (plotted.length < 2) {
    return (
      <svg width={width} height={height} aria-hidden="true">
        <line
          x1={PADDING}
          y1={height / 2}
          x2={width - PADDING}
          y2={height / 2}
          stroke="var(--color-brand-muted-fg)"
          strokeWidth={1.5}
          strokeDasharray="4 3"
        />
      </svg>
    );
  }

  const stroke = colorStatus
    ? STROKE_COLORS[colorStatus]
    : "var(--color-brand-muted-fg)";

  const values = plotted.map((p) => p.y);
  const min = Math.min(...values);
  const max = Math.max(...values);
  // Avoid division by zero when all values are equal (flat line)
  const range = max - min || 1;

  // Map day index (0–6) to horizontal pixels, values to vertical pixels
  const xScale = (width - PADDING * 2) / 6;
  const yScale = (height - PADDING * 2) / range;

  // Convert a data point to SVG coordinates (Y is inverted: higher value = higher on screen)
  function toCoord(p: { x: number; y: number }): [number, number] {
    return [PADDING + p.x * xScale, height - PADDING - (p.y - min) * yScale];
  }

  // Split into segments at null gaps so the line breaks where data is missing
  const segments: { x: number; y: number }[][] = [];
  let current: { x: number; y: number }[] = [];

  for (let i = 0; i < points.length; i++) {
    if (points[i].avg !== null) {
      current.push({ x: i, y: points[i].avg! });
    } else if (current.length > 0) {
      segments.push(current);
      current = [];
    }
  }
  if (current.length > 0) segments.push(current);

  // Dot on the most recent data point
  const last = plotted[plotted.length - 1];
  const [lastCx, lastCy] = toCoord(last);

  return (
    <svg width={width} height={height} aria-hidden="true">
      {segments.map((seg, i) => {
        if (seg.length < 2) return null;
        const d = seg.map((p) => toCoord(p).join(",")).join(" ");
        return (
          <polyline
            key={i}
            points={d}
            fill="none"
            stroke={stroke}
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        );
      })}
      <circle cx={lastCx} cy={lastCy} r={2} fill={stroke} />
    </svg>
  );
}
