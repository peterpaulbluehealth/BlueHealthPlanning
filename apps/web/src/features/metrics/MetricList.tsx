import { Direction, type Metric } from "@bluehealth/shared";
import { Card, CardHeader } from "../../components/Card";
import { DeleteButton } from "../../components/DeleteButton";
import { FeedbackBadge } from "../../components/FeedbackBadge";
import { useFeedback } from "../../hooks/useFeedback";

type MetricListProps = {
  metrics: Metric[];
  onDelete: (id: string) => Promise<void>;
  date: string;
};

export function MetricList({ metrics, onDelete }: MetricListProps) {
  const { feedback, setFeedback, clearFeedback } = useFeedback();

  async function handleDelete(id: string) {
    try {
      await onDelete(id);
      setFeedback({ message: "Metric deleted.", type: "success" });
    } catch (err) {
      setFeedback({
        message: err instanceof Error ? err.message : "Failed to delete metric",
        type: "error",
      });
    }
  }

  return (
    <Card>
      <div className="p-5">
        <CardHeader title="Metrics" />
      </div>

      {feedback && (
        <div className="px-5 pb-3">
          <FeedbackBadge
            message={feedback.message}
            type={feedback.type}
            onDismiss={clearFeedback}
          />
        </div>
      )}

      {metrics.length === 0 ? (
        <p className="px-5 pb-5 text-sm text-brand-muted-fg">
          No metrics yet. Create your first metric above.
        </p>
      ) : (
        <div className="divide-y divide-brand-border">
          {metrics.map((metric) => (
            <div key={metric.id} className="py-4 px-5 min-h-[80px]">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-brand-fg font-medium">
                      {metric.name}
                    </span>
                    <span className="font-(--font-mono) text-xs text-brand-teal bg-brand-teal/10 px-2 py-0.5 rounded-full">
                      {metric.unit}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <span className="font-(--font-mono) text-xs text-status-red">
                      Red: {metric.thresholdRed}
                    </span>
                    <span className="font-(--font-mono) text-xs text-status-yellow">
                      Yellow: {metric.thresholdYellow}
                    </span>
                    <span className="font-(--font-mono) text-xs text-status-green">
                      Green: {metric.thresholdGreen}
                    </span>
                    <span className="font-(--font-mono) text-xs text-brand-muted-fg">
                      {metric.direction === Direction.HIGHER_IS_BETTER
                        ? "Higher is better"
                        : "Lower is better"}
                    </span>
                  </div>
                </div>

                <DeleteButton
                  onClick={() => handleDelete(metric.id)}
                  label="Delete metric"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
