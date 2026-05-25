import { useState, useEffect, useCallback } from 'react';
import { api } from '../../lib/api';
import type { AvailabilityEntry, AvailabilityStatus, ShiftType } from '../../types';

export function useAvailability(userId?: string, dateFrom?: string, dateTo?: string) {
  const [entries, setEntries] = useState<AvailabilityEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!userId || !dateFrom || !dateTo) return;
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        userId,
        dateFrom,
        dateTo,
      });
      const data = await api.get<AvailabilityEntry[]>(`/availability?${params}`);
      setEntries(data);
    } catch {
      setError('Failed to load availability');
    } finally {
      setIsLoading(false);
    }
  }, [userId, dateFrom, dateTo]);

  useEffect(() => {
    load();
  }, [load]);

  const setAvailability = useCallback(
    async (date: string, shiftType: ShiftType, status: AvailabilityStatus | null) => {
      if (!userId) return;

      const existing = entries.find(
        (e) => e.date === date && e.shiftType === shiftType,
      );

      // Optimistic update
      if (status === null) {
        setEntries((prev) => prev.filter((e) => e.id !== existing?.id));
      } else if (existing) {
        setEntries((prev) =>
          prev.map((e) => (e.id === existing.id ? { ...e, status } : e)),
        );
      } else {
        const optimistic: AvailabilityEntry = {
          id: `temp-${date}-${shiftType}`,
          userId,
          date,
          shiftType,
          status,
        };
        setEntries((prev) => [...prev, optimistic]);
      }

      try {
        if (status === null && existing) {
          await api.delete(`/availability/${existing.id}`);
          // reload to get fresh data
          await load();
          return;
        }

        if (!status) return;

        if (existing) {
          const updated = await api.patch<AvailabilityEntry>(
            `/availability/${existing.id}`,
            { status },
          );
          setEntries((prev) =>
            prev.map((e) => (e.id === existing.id || e.id === `temp-${date}-${shiftType}` ? updated : e)),
          );
        } else {
          const created = await api.post<AvailabilityEntry>('/availability', {
            userId,
            date,
            shiftType,
            status,
          });
          setEntries((prev) =>
            prev.map((e) =>
              e.id === `temp-${date}-${shiftType}` ? created : e,
            ),
          );
        }
      } catch {
        // Revert optimistic update on error
        await load();
      }
    },
    [userId, entries, load],
  );

  return { entries, setAvailability, isLoading, error, reload: load };
}
