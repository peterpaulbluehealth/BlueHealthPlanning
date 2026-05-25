import { useState, useEffect, useCallback } from 'react';
import { api } from '../../lib/api';
import type {
  Schedule,
  User,
  ShiftTemplate,
  AvailabilityEntry,
  Assignment,
  ShiftInstance,
  SuggestedAssignment,
} from '../../types';
import { isoDate, startOfWeek, addDays, getWeeklyHoursForUserInRange } from '../../lib/dates';
import { parseISO } from 'date-fns';

interface CreateAssignmentData {
  isBackup?: boolean;
  isTraining?: boolean;
  hours?: number;
  overrideWarning?: boolean;
}

interface AssignmentWarnings {
  assignment: Assignment;
  warnings: string[];
}

export function useSchedule(scheduleId?: string) {
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [templates, setTemplates] = useState<ShiftTemplate[]>([]);
  const [availability, setAvailability] = useState<AvailabilityEntry[]>([]);
  const [suggestions, setSuggestions] = useState<SuggestedAssignment[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSchedule = useCallback(async () => {
    if (!scheduleId) return;
    setIsLoading(true);
    setError(null);
    try {
      const [schedData, usersData, templatesData] = await Promise.all([
        api.get<Schedule>(`/schedules/${scheduleId}`),
        api.get<User[]>('/users'),
        api.get<ShiftTemplate[]>('/shift-templates'),
      ]);

      setSchedule(schedData);
      setUsers(usersData);
      setTemplates(templatesData);

      // Load availability for schedule date range
      if (schedData.startDate && schedData.endDate) {
        const params = new URLSearchParams({
          dateFrom: schedData.startDate,
          dateTo: schedData.endDate,
        });
        const availData = await api.get<AvailabilityEntry[]>(
          `/availability?${params}`,
        );
        setAvailability(availData);
      }
    } catch {
      setError('Failed to load schedule');
    } finally {
      setIsLoading(false);
    }
  }, [scheduleId]);

  useEffect(() => {
    loadSchedule();
  }, [loadSchedule]);

  const createAssignment = useCallback(
    async (
      shiftInstanceId: string,
      userId: string,
      data: CreateAssignmentData = {},
    ): Promise<AssignmentWarnings> => {
      const result = await api.post<AssignmentWarnings>('/assignments', {
        shiftInstanceId,
        userId,
        ...data,
      });

      // Update schedule instances optimistically
      setSchedule((prev) => {
        if (!prev?.shiftInstances) return prev;
        return {
          ...prev,
          shiftInstances: prev.shiftInstances.map((si) => {
            if (si.id !== shiftInstanceId) return si;
            return {
              ...si,
              assignments: [...(si.assignments ?? []), result.assignment],
            };
          }),
        };
      });

      return result;
    },
    [],
  );

  const deleteAssignment = useCallback(async (assignmentId: string) => {
    await api.delete(`/assignments/${assignmentId}`);
    setSchedule((prev) => {
      if (!prev?.shiftInstances) return prev;
      return {
        ...prev,
        shiftInstances: prev.shiftInstances.map((si) => ({
          ...si,
          assignments: si.assignments?.filter((a) => a.id !== assignmentId),
        })),
      };
    });
  }, []);

  const publishSchedule = useCallback(async () => {
    if (!scheduleId) return;
    const updated = await api.post<Schedule>(`/schedules/${scheduleId}/publish`);
    setSchedule(updated);
  }, [scheduleId]);

  const autoSchedule = useCallback(async () => {
    if (!scheduleId) return;
    const suggested = await api.post<SuggestedAssignment[]>('/auto-scheduler/build', {
      scheduleId,
    });
    setSuggestions(suggested);
    return suggested;
  }, [scheduleId]);

  const applySuggestions = useCallback(async () => {
    if (!scheduleId || !suggestions) return;
    await api.post('/auto-scheduler/apply', {
      scheduleId,
      assignments: suggestions,
    });
    setSuggestions(null);
    await loadSchedule();
  }, [scheduleId, suggestions, loadSchedule]);

  const discardSuggestions = useCallback(() => {
    setSuggestions(null);
  }, []);

  const weeklyHoursForUser = useCallback(
    (userId: string, weekStart: Date): number => {
      if (!schedule?.shiftInstances) return 0;
      const allAssignments = schedule.shiftInstances.flatMap(
        (si) => si.assignments ?? [],
      );
      const allInstances = schedule.shiftInstances.map((si) => ({
        id: si.id,
        date: si.date,
      }));
      return getWeeklyHoursForUserInRange(
        allAssignments,
        userId,
        weekStart,
        allInstances,
      );
    },
    [schedule],
  );

  return {
    schedule,
    users,
    templates,
    availability,
    suggestions,
    isLoading,
    error,
    createAssignment,
    deleteAssignment,
    publishSchedule,
    autoSchedule,
    applySuggestions,
    discardSuggestions,
    weeklyHoursForUser,
    reload: loadSchedule,
  };
}
