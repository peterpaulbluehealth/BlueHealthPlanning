import { useState, useEffect } from "react";
import type { Metric } from "@bluehealth/shared";
import { createEntrySchema } from "@bluehealth/shared";
import { Input } from "../../components/Input";
import { FeedbackBadge } from "../../components/FeedbackBadge";
import { useFeedback } from "../../hooks/useFeedback";
import { toDateTimeLocal, withCurrentTime } from "../../lib/date";

const baseLabelClassName =
  "font-(--font-mono) text-xs text-brand-teal uppercase tracking-wide block mb-1";

type EntryFormProps = {
  metrics: Metric[];
  onLog: (metricId: string, value: number, loggedAt: Date) => Promise<void>;
};

export function EntryForm({ metrics, onLog }: EntryFormProps) {
  const [metricId, setMetricId] = useState(metrics[0]?.id ?? "");
  const [value, setValue] = useState("");
  const [dateTime, setDateTime] = useState(toDateTimeLocal(new Date()));
  const [submitting, setSubmitting] = useState(false);
  const { feedback, setFeedback, clearFeedback } = useFeedback();

  useEffect(() => {
    if (metrics.length > 0 && !metrics.some((m) => m.id === metricId)) {
      setMetricId(metrics[0].id);
    }
  }, [metrics, metricId]);

  if (metrics.length === 0) {
    return (
      <div className="bg-brand-card rounded-2xl p-5 space-y-6">
        <div className="flex items-center gap-3">
          <div className="size-2 rounded-full bg-brand-blue shrink-0" />
          <h2 className="font-(--font-display) text-xl text-brand-muted-fg">
            Log Entry
          </h2>
        </div>
        <p className="text-sm text-brand-muted-fg">
          No metrics configured. Create a metric first.
        </p>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const loggedAt = new Date(dateTime);
    const data = { metricId, value: Number(value), loggedAt };

    const result = createEntrySchema.safeParse(data);
    if (!result.success) {
      setFeedback({ message: result.error.issues[0].message, type: "error" });
      return;
    }

    setSubmitting(true);
    try {
      await onLog(metricId, Number(value), loggedAt);
      setFeedback({ message: "Entry logged.", type: "success" });
      setValue("");
      setDateTime(withCurrentTime(dateTime));
    } catch (err) {
      setFeedback({
        message: err instanceof Error ? err.message : "Failed to log entry",
        type: "error",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-brand-card rounded-2xl p-5 space-y-6"
    >
      <div className="flex items-center gap-3">
        <div className="size-2 rounded-full bg-brand-blue shrink-0" />
        <h2 className="font-(--font-display) text-xl text-brand-muted-fg">
          Log Entry
        </h2>
      </div>

      {feedback && (
        <FeedbackBadge
          message={feedback.message}
          type={feedback.type}
          onDismiss={clearFeedback}
        />
      )}

      <div>
        <label className={baseLabelClassName}>Metric</label>
        <select
          value={metricId}
          onChange={(e) => setMetricId(e.target.value)}
          className="border border-brand-border rounded-lg h-[50px] px-4 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-blue w-full"
        >
          {metrics.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name} ({m.unit})
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Value"
          type="number"
          placeholder="e.g., 2.5"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          min="0"
          step="any"
          required
        />
        <Input
          label="Date & Time"
          type="datetime-local"
          value={dateTime}
          onChange={(e) => setDateTime(e.target.value)}
          required
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="bg-brand-blue text-white rounded-full w-full p-4 text-base font-medium cursor-pointer disabled:opacity-50 hover:bg-brand-teal"
      >
        {submitting ? "Logging..." : "Log Entry"}
      </button>
    </form>
  );
}
