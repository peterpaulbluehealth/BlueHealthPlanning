import { useState, useEffect, useCallback } from "react";
import type { MetricTrend } from "@bluehealth/shared";
import { api } from "../../lib/api";

export function useTrend(date: string) {
  const [trends, setTrends] = useState<MetricTrend[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTrends = useCallback(() => {
    setLoading(true);
    api
      .get<MetricTrend[]>("/trends?date=" + date)
      .then(setTrends)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [date]);

  useEffect(() => {
    fetchTrends();
  }, [fetchTrends]);

  return { trends, loading, error, refetch: fetchTrends };
}
