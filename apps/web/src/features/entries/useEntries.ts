import { useState, useEffect, useCallback } from "react";
import type { EntryWithStatus } from "@bluehealth/shared";
import { api } from "../../lib/api";

export function useEntries(date: string) {
  const [entries, setEntries] = useState<EntryWithStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEntries = useCallback(() => {
    setLoading(true);
    api
      .get<EntryWithStatus[]>("/entries/daily?date=" + date)
      .then(setEntries)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [date]);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  async function logEntry(data: {
    metricId: string;
    value: number;
    loggedAt: Date;
  }): Promise<void> {
    const entry = await api.post<EntryWithStatus>("/entries", data);
    const entryDate = new Date(entry.loggedAt).toISOString().split("T")[0];
    if (entryDate === date) {
      setEntries((prev) => [entry, ...prev]);
    }
  }

  async function deleteEntry(id: string): Promise<void> {
    await api.delete("/entries/" + id);
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }

  return {
    entries,
    loading,
    error,
    logEntry,
    deleteEntry,
    refetch: fetchEntries,
  };
}
