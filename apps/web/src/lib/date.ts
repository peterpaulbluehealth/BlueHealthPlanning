export function toDateTimeLocal(date: Date): string {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);
}

export function withCurrentTime(dateTimeLocal: string): string {
  const date = new Date(dateTimeLocal);
  const now = new Date();
  date.setHours(now.getHours(), now.getMinutes());
  return toDateTimeLocal(date);
}
