import type { FocusPhase, FocusStatus } from "./focus-timer-widget.constants";

export function formatFocusTimer(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function getFocusStatusTone(
  status: FocusStatus,
  phase: FocusPhase
): string {
  if (status === "running") {
    return phase === "break" ? "text-emerald-500" : "text-primary";
  }

  if (status === "paused") {
    return "text-amber-500";
  }

  return "text-muted-foreground";
}
