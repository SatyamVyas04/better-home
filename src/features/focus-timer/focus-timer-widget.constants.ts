export type FocusPhase = "focus" | "break";
export type FocusStatus = "idle" | "running" | "paused";

export interface FocusTimerState {
  completedSessions: number;
  durationMs: number;
  endAt: number | null;
  phase: FocusPhase;
  remainingMs: number;
  status: FocusStatus;
}

export const FOCUS_PRESETS_MINUTES = [15, 25, 45] as const;
export const BREAK_DURATION_MS = 5 * 60_000;
export const DEFAULT_FOCUS_DURATION_MS = 25 * 60_000;

export const DEFAULT_FOCUS_TIMER_STATE: FocusTimerState = {
  completedSessions: 0,
  durationMs: DEFAULT_FOCUS_DURATION_MS,
  endAt: null,
  phase: "focus",
  remainingMs: DEFAULT_FOCUS_DURATION_MS,
  status: "idle",
};

export const TIMER_SPINNER_FRAMES = ["|", "/", "-", "\\"] as const;

export const BREAK_POPOVER_ASCII_FRAMES = [
  [
    "   ( (     ",
    "    ) )    ",
    "  .-----.  ",
    "  |     |-]",
    "  \\     /  ",
    "   `---'   ",
  ].join("\n"),
  [
    "    ) )    ",
    "   ( (     ",
    "  .-----.  ",
    "  |     |-]",
    "  \\     /  ",
    "   `---'   ",
  ].join("\n"),
] as const;
