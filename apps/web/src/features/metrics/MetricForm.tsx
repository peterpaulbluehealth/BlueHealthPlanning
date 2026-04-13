import { useState } from "react";
import type { CreateMetric, Direction } from "@bluehealth/shared";
import { createMetricSchema } from "@bluehealth/shared";
import { Input } from "../../components/Input";
import { FeedbackBadge } from "../../components/FeedbackBadge";
import { useFeedback } from "../../hooks/useFeedback";

const baseLabelClassName =
  "font-(--font-mono) text-xs text-brand-teal uppercase tracking-wide block mb-1";

type MetricFormProps = {
  onCreateMetric: (data: CreateMetric) => Promise<unknown>;
};

export function MetricForm({ onCreateMetric }: MetricFormProps) {
  const [name, setName] = useState("");
  const [unit, setUnit] = useState("");
  const [direction, setDirection] = useState<Direction>("HIGHER_IS_BETTER");
  const [thresholdRed, setThresholdRed] = useState("");
  const [thresholdYellow, setThresholdYellow] = useState("");
  const [thresholdGreen, setThresholdGreen] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { feedback, setFeedback, clearFeedback } = useFeedback();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const data = {
      name,
      unit,
      direction,
      thresholdRed: Number(thresholdRed),
      thresholdYellow: Number(thresholdYellow),
      thresholdGreen: Number(thresholdGreen),
    };

    const result = createMetricSchema.safeParse(data);
    if (!result.success) {
      setFeedback({ message: result.error.issues[0].message, type: "error" });
      return;
    }

    setSubmitting(true);
    try {
      await onCreateMetric(result.data);
      setFeedback({ message: "Metric created.", type: "success" });
      setName("");
      setUnit("");
      setDirection("HIGHER_IS_BETTER");
      setThresholdRed("");
      setThresholdYellow("");
      setThresholdGreen("");
    } catch (err) {
      setFeedback({
        message: err instanceof Error ? err.message : "Failed to create metric",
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
          Create Metric
        </h2>
      </div>

      {feedback && (
        <FeedbackBadge
          message={feedback.message}
          type={feedback.type}
          onDismiss={clearFeedback}
        />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Name"
          placeholder="e.g., Water Intake"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <Input
          label="Unit"
          placeholder="e.g., L, kg, bpm"
          value={unit}
          onChange={(e) => setUnit(e.target.value)}
          required
        />
      </div>

      <div>
        <label className={baseLabelClassName}>Direction</label>
        <select
          value={direction}
          onChange={(e) => setDirection(e.target.value as Direction)}
          className="border border-brand-border rounded-lg h-[50px] px-4 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-blue w-full"
        >
          <option value="HIGHER_IS_BETTER">Higher is better</option>
          <option value="LOWER_IS_BETTER">Lower is better</option>
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Input
          label="Threshold Red"
          labelClassName="font-(--font-mono) text-xs text-status-red uppercase tracking-wide block mb-1"
          type="number"
          placeholder="e.g., 1"
          value={thresholdRed}
          onChange={(e) => setThresholdRed(e.target.value)}
          min="0"
          step="any"
          required
        />
        <Input
          label="Threshold Yellow"
          labelClassName="font-(--font-mono) text-xs text-status-yellow uppercase tracking-wide block mb-1"
          type="number"
          placeholder="e.g., 1.5"
          value={thresholdYellow}
          onChange={(e) => setThresholdYellow(e.target.value)}
          min="0"
          step="any"
          required
        />
        <Input
          label="Threshold Green"
          labelClassName="font-(--font-mono) text-xs text-status-green uppercase tracking-wide block mb-1"
          type="number"
          placeholder="e.g., 2"
          value={thresholdGreen}
          onChange={(e) => setThresholdGreen(e.target.value)}
          min="0"
          step="any"
          required
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="bg-brand-blue text-white rounded-full w-full p-4 text-base font-medium cursor-pointer disabled:opacity-50 hover:bg-brand-teal"
      >
        {submitting ? "Creating..." : "Create Metric"}
      </button>
    </form>
  );
}
