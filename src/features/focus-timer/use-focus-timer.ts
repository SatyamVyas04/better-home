import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { FOCUS_TIMER_STORAGE_KEY } from "@/lib/storage-keys";
import {
  BREAK_DURATION_MS,
  DEFAULT_FOCUS_DURATION_MS,
  DEFAULT_FOCUS_TIMER_STATE,
  type FocusPhase,
  type FocusTimerState,
} from "./focus-timer-widget.constants";

export function useFocusTimer() {
  const [timer, setTimer] = useLocalStorage<FocusTimerState>(
    FOCUS_TIMER_STORAGE_KEY,
    DEFAULT_FOCUS_TIMER_STATE
  );
  const [now, setNow] = useState(() => Date.now());
  const handledEndAtRef = useRef<number | null>(null);

  const isRunning = timer.status === "running" && timer.endAt !== null;
  const remainingMs =
    timer.status === "running" && timer.endAt !== null
      ? Math.max(0, timer.endAt - now)
      : timer.remainingMs;

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    setNow(Date.now());
    const intervalId = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        setNow(Date.now());
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [isRunning]);

  useEffect(() => {
    if (
      timer.status !== "running" ||
      timer.endAt === null ||
      now < timer.endAt ||
      handledEndAtRef.current === timer.endAt
    ) {
      return;
    }

    const finishedEndAt = timer.endAt;
    const finishedPhase = timer.phase;
    handledEndAtRef.current = finishedEndAt;

    setTimer((prev) => {
      if (prev.status !== "running" || prev.endAt !== finishedEndAt) {
        return prev;
      }

      const nextPhase: FocusPhase = prev.phase === "focus" ? "break" : "focus";
      const nextDurationMs =
        nextPhase === "break" ? BREAK_DURATION_MS : DEFAULT_FOCUS_DURATION_MS;

      return {
        completedSessions:
          prev.phase === "focus"
            ? prev.completedSessions + 1
            : prev.completedSessions,
        durationMs: nextDurationMs,
        endAt: null,
        phase: nextPhase,
        remainingMs: nextDurationMs,
        status: "idle",
      };
    });

    if (finishedPhase === "focus") {
      toast.success("focus session complete — time for a 5m break");
    } else {
      toast("break complete — ready to focus");
    }
  }, [now, setTimer, timer.endAt, timer.phase, timer.status]);

  const togglePlayPause = () => {
    const currentNow = Date.now();
    setNow(currentNow);

    setTimer((prev) => {
      if (prev.status === "running" && prev.endAt !== null) {
        const left = Math.max(0, prev.endAt - currentNow);
        return {
          ...prev,
          endAt: null,
          remainingMs: left,
          status: "paused",
        };
      }

      const baseRemaining =
        prev.remainingMs > 0 ? prev.remainingMs : prev.durationMs;
      return {
        ...prev,
        endAt: currentNow + baseRemaining,
        remainingMs: baseRemaining,
        status: "running",
      };
    });
  };

  const reset = () => {
    setTimer((prev) => ({
      ...prev,
      endAt: null,
      remainingMs: prev.durationMs,
      status: "idle",
    }));
  };

  const selectPhase = (nextPhase: FocusPhase, durationMs?: number) => {
    const targetDuration =
      durationMs ??
      (nextPhase === "break" ? BREAK_DURATION_MS : DEFAULT_FOCUS_DURATION_MS);

    setTimer((prev) => ({
      ...prev,
      durationMs: targetDuration,
      endAt: null,
      phase: nextPhase,
      remainingMs: targetDuration,
      status: "idle",
    }));
  };

  const setCustomDuration = (durationMs: number) => {
    const clampedMs = Math.max(1000, Math.min(180 * 60_000, durationMs));
    setTimer((prev) => ({
      ...prev,
      durationMs: clampedMs,
      endAt: null,
      remainingMs: clampedMs,
      status: "idle",
    }));
  };

  return {
    isRunning,
    remainingMs,
    reset,
    selectPhase,
    setCustomDuration,
    timer,
    togglePlayPause,
  };
}
