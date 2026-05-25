import {
  format,
  parseISO,
  isToday as dateFnsIsToday,
  startOfWeek as dateFnsStartOfWeek,
  addDays as dateFnsAddDays,
  eachDayOfInterval,
  startOfMonth,
  endOfMonth,
} from 'date-fns';
import type { Assignment } from '../types';

export function formatDate(date: string | Date, fmt = 'dd MMM yyyy'): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, fmt);
}

export function getWeekDays(weekStart: Date): Date[] {
  return Array.from({ length: 7 }, (_, i) => dateFnsAddDays(weekStart, i));
}

export function getMonthDays(year: number, month: number): Date[] {
  const start = startOfMonth(new Date(year, month, 1));
  const end = endOfMonth(start);
  return eachDayOfInterval({ start, end });
}

export function isToday(date: Date | string): boolean {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return dateFnsIsToday(d);
}

export function isoDate(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function parseIso(str: string): Date {
  return parseISO(str);
}

export function addDays(date: Date, n: number): Date {
  return dateFnsAddDays(date, n);
}

export function startOfWeek(date: Date): Date {
  return dateFnsStartOfWeek(date, { weekStartsOn: 1 });
}

export function getWeeklyHoursForUser(
  assignments: Assignment[],
  userId: string,
  weekStart: Date,
): number {
  const weekEnd = dateFnsAddDays(weekStart, 6);
  const weekStartStr = isoDate(weekStart);
  const weekEndStr = isoDate(weekEnd);

  return assignments
    .filter((a) => {
      if (a.userId !== userId) return false;
      return true;
    })
    .reduce((sum, a) => sum + (a.hours ?? 8), 0);

  // Note: filtering by date requires shiftInstance date - use the full version in hooks
  void weekStartStr;
  void weekEndStr;
}

export function getWeeklyHoursForUserInRange(
  assignments: Assignment[],
  userId: string,
  weekStart: Date,
  allInstances: { id: string; date: string }[],
): number {
  const weekEnd = dateFnsAddDays(weekStart, 6);
  const weekStartStr = isoDate(weekStart);
  const weekEndStr = isoDate(weekEnd);

  const instanceIds = new Set(
    allInstances
      .filter((si) => si.date >= weekStartStr && si.date <= weekEndStr)
      .map((si) => si.id),
  );

  return assignments
    .filter((a) => a.userId === userId && instanceIds.has(a.shiftInstanceId))
    .reduce((sum, a) => sum + (a.hours ?? 8), 0);
}
