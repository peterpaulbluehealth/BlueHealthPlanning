import { ColorStatus } from "@bluehealth/shared";

const colorMap: Record<ColorStatus, string> = {
  [ColorStatus.GREEN]: "bg-status-green",
  [ColorStatus.YELLOW]: "bg-status-yellow",
  [ColorStatus.RED]: "bg-status-red",
};

export function StatusDot({ status }: { status: ColorStatus }) {
  return (
    <span className={`inline-block w-3 h-3 rounded-full ${colorMap[status]}`} />
  );
}
