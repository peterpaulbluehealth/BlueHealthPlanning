import { useState, useCallback } from "react";

type Feedback = { message: string; type: "success" | "error" };

export function useFeedback() {
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const clearFeedback = useCallback(() => setFeedback(null), []);
  return { feedback, setFeedback, clearFeedback };
}
