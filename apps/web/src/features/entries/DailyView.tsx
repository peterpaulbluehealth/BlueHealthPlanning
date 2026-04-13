import { useState } from "react";
import type { EntryWithStatus, Metric, MetricTrend } from "@bluehealth/shared";
import { StatusDot } from "./StatusDot";
import { Card, CardHeader } from "../../components/Card";
import { DeleteButton } from "../../components/DeleteButton";
import { Input } from "../../components/Input";
import { FeedbackBadge } from "../../components/FeedbackBadge";
import { Sparkline } from "../../components/Sparkline";
import { groupBy } from "../../lib/groupBy";
import { useFeedback } from "../../hooks/useFeedback";

type DailyViewProps = {
  date: string;
  onDateChange: (date: string) => void;
  entries: EntryWithStatus[];
  loading: boolean;
  error: string | null;
  metrics: Metric[];
  trends: MetricTrend[];
  onDelete: (id: string) => Promise<void>;
};

export function DailyView({
  date,
  onDateChange,
  entries,
  loading,
  error,
  metrics,
  trends,
  onDelete,
}: DailyViewProps) {
  const [filterMetricId, setFilterMetricId] = useState("all");
  const { feedback, setFeedback, clearFeedback } = useFeedback();

  const filtered =
    filterMetricId === "all"
      ? entries
      : entries.filter((e) => e.metricId === filterMetricId);

  async function handleDelete(id: string) {
    try {
      await onDelete(id);
      setFeedback({ message: "Entry deleted.", type: "success" });
    } catch (err) {
      setFeedback({
        message: err instanceof Error ? err.message : "Failed to delete entry",
        type: "error",
      });
    }
  }

  return (
    <Card>
      <div className="p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <CardHeader title="Daily View" />

          <div className="flex items-center gap-2 sm:ml-auto">
            <Input
              type="date"
              value={date}
              onChange={(e) => onDateChange(e.target.value)}
              max={new Date().toISOString().split("T")[0]}
              className="border border-brand-border rounded-lg h-[36px] px-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-blue"
            />
            <select
              value={filterMetricId}
              onChange={(e) => setFilterMetricId(e.target.value)}
              className="border border-brand-border rounded-lg h-[36px] px-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-blue"
            >
              <option value="all">All metrics</option>
              {metrics.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {feedback && (
          <FeedbackBadge
            message={feedback.message}
            type={feedback.type}
            onDismiss={clearFeedback}
          />
        )}
      </div>

      {loading ? (
        <p className="px-5 pb-5 text-sm text-brand-muted-fg">
          Loading entries...
        </p>
      ) : error ? (
        <p className="px-5 pb-5 text-sm text-brand-destructive">{error}</p>
      ) : filtered.length === 0 ? (
        <p className="px-5 pb-5 text-sm text-brand-muted-fg">
          No entries for this day.
        </p>
      ) : (
        <div className="divide-y divide-brand-border overflow-hidden rounded-b-2xl">
          {groupBy(filtered, (e) => e.metricId).map(([metricId, group]) => {
            const trend = trends.find((t) => t.metricId === metricId);
            return (
              <div key={metricId}>
                <div className="flex items-center gap-3 px-5 pt-4 pb-1">
                  <span className="text-sm text-brand-fg font-medium">
                    {group[0].metric.name}
                  </span>
                  {trend && (
                    <Sparkline
                      points={trend.points}
                      colorStatus={trend.latestColorStatus}
                    />
                  )}
                </div>

                {group.map((entry) => (
                  <div
                    key={entry.id}
                    className="py-3 px-5 pl-8 flex items-center gap-3 border-t border-brand-border/40 hover:bg-brand-sage transition-colors"
                  >
                    <StatusDot status={entry.colorStatus} />

                    <div className="flex-1 min-w-0">
                      <span className="font-(--font-mono) text-xs text-brand-teal">
                        {new Date(entry.loggedAt).toLocaleTimeString("nl-NL", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>

                    <span className="font-(--font-mono) text-sm text-brand-fg">
                      {entry.value} {entry.metric.unit}
                    </span>

                    <DeleteButton
                      onClick={() => handleDelete(entry.id)}
                      label="Delete entry"
                    />
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
