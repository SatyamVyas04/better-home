import type { FocusPhase, FocusStatus } from "./focus-timer-widget.constants";

export function formatFocusTimer(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

const FOCUS_COLOR_STOPS = [
  { at: 0, rgb: [234, 179, 8] }, // yellow-500, session starts
  { at: 0.5, rgb: [249, 115, 22] }, // orange-500, halfway
  { at: 1, rgb: [239, 68, 68] }, // red-500, time to wrap up
] as const;

function lerpChannel(a: number, b: number, ratio: number): number {
  return Math.round(a + (b - a) * ratio);
}

export function getFocusIconColor(
  phase: FocusPhase,
  remainingMs: number,
  durationMs: number
): string {
  if (phase === "break") {
    return "#10b981"; // emerald-500
  }

  const progress =
    durationMs > 0 ? Math.min(1, Math.max(0, 1 - remainingMs / durationMs)) : 0;
  const [from, to] =
    progress <= 0.5
      ? [FOCUS_COLOR_STOPS[0], FOCUS_COLOR_STOPS[1]]
      : [FOCUS_COLOR_STOPS[1], FOCUS_COLOR_STOPS[2]];
  const span = to.at - from.at;
  const ratio = span === 0 ? 0 : (progress - from.at) / span;
  const [r, g, b] = from.rgb.map((channel, index) =>
    lerpChannel(channel, to.rgb[index] ?? channel, ratio)
  );
  return `rgb(${r}, ${g}, ${b})`;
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
