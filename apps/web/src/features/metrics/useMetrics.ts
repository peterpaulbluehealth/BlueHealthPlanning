import { useState, useEffect } from "react";
import type { Metric, CreateMetric } from "@bluehealth/shared";
import { api } from "../../lib/api";

export function useMetrics() {
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<Metric[]>("/metrics")
      .then(setMetrics)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function createMetric(data: CreateMetric): Promise<Metric> {
    const metric = await api.post<Metric>("/metrics", data);
    setMetrics((prev) => [metric, ...prev]);
    return metric;
  }

  async function deleteMetric(id: string): Promise<void> {
    await api.delete("/metrics/" + id);
    setMetrics((prev) => prev.filter((m) => m.id !== id));
  }

  return { metrics, loading, error, createMetric, deleteMetric };
}
