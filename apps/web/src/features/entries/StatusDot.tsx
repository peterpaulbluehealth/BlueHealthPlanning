import type { ColorStatus } from "@bluehealth/shared";

const colorMap: Record<ColorStatus, string> = {
  green: "bg-status-green",
  yellow: "bg-status-yellow",
  red: "bg-status-red",
};

export function StatusDot({ status }: { status: ColorStatus }) {
  return (
    <span className={`inline-block w-3 h-3 rounded-full ${colorMap[status]}`} />
  );
}
