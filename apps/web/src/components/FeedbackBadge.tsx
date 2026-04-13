import { useEffect } from "react";

type FeedbackBadgeProps = {
  message: string;
  type: "success" | "error";
  onDismiss: () => void;
};

export function FeedbackBadge({
  message,
  type,
  onDismiss,
}: FeedbackBadgeProps) {
  useEffect(() => {
    if (type === "success") {
      const timer = setTimeout(onDismiss, 3000);
      return () => clearTimeout(timer);
    }
  }, [type, onDismiss]);

  return (
    <div
      className={
        type === "success"
          ? "text-sm text-brand-success bg-brand-success/10 rounded-xl px-4 py-2 border border-brand-success/20"
          : "text-sm text-brand-destructive bg-brand-destructive/10 rounded-xl px-4 py-2 border border-brand-destructive/20"
      }
    >
      {message}
    </div>
  );
}
