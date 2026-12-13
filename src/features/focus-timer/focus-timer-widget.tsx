import {
  IconClock,
  IconCoffee,
  IconPlayerPause,
  IconPlayerPlay,
  IconRotateClockwise,
} from "@tabler/icons-react";
import { type KeyboardEvent, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  BREAK_DURATION_MS,
  BREAK_POPOVER_ASCII_FRAMES,
  FOCUS_PRESETS_MINUTES,
  TIMER_SPINNER_FRAMES,
} from "./focus-timer-widget.constants";
import {
  formatFocusTimer,
  getFocusStatusTone,
} from "./focus-timer-widget.utils";
import { useFocusTimer } from "./use-focus-timer";

export function FocusTimerWidget() {
  const {
    isRunning,
    remainingMs,
    reset,
    selectPhase,
    setCustomDuration,
    timer,
    togglePlayPause,
  } = useFocusTimer();

  const formatted = formatFocusTimer(remainingMs);
  const statusTone = getFocusStatusTone(timer.status, timer.phase);
  const PhaseIcon = timer.phase === "break" ? IconCoffee : IconClock;

  const [asciiFrameIndex, setAsciiFrameIndex] = useState(0);

  useEffect(() => {
    if (!isRunning) {
      setAsciiFrameIndex(0);
      return;
    }

    const intervalId = window.setInterval(
      () => {
        setAsciiFrameIndex((prev) => prev + 1);
      },
      timer.phase === "break" ? 450 : 180
    );

    return () => {
      window.clearInterval(intervalId);
    };
  }, [isRunning, timer.phase]);

  const footerSpinner =
    TIMER_SPINNER_FRAMES[asciiFrameIndex % TIMER_SPINNER_FRAMES.length];
  const popoverBreakAscii =
    BREAK_POPOVER_ASCII_FRAMES[
      asciiFrameIndex % BREAK_POPOVER_ASCII_FRAMES.length
    ];

  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const currentMinutes = Math.floor(totalSeconds / 60);
  const currentSeconds = totalSeconds % 60;
  const minutesText = String(currentMinutes).padStart(2, "0");
  const secondsText = String(currentSeconds).padStart(2, "0");

  const commitEditableSegment = (segment: "m" | "s", target: HTMLElement) => {
    const digits = (target.textContent ?? "").replace(/\D/g, "");
    if (!digits) {
      target.textContent = segment === "m" ? minutesText : secondsText;
      return;
    }

    const parsed = Number(digits);
    if (segment === "m") {
      const clampedMinutes = Math.min(180, parsed);
      target.textContent = String(clampedMinutes).padStart(2, "0");
      setCustomDuration((clampedMinutes * 60 + currentSeconds) * 1000);
      return;
    }

    const clampedSeconds = Math.min(59, parsed);
    target.textContent = String(clampedSeconds).padStart(2, "0");
    setCustomDuration((currentMinutes * 60 + clampedSeconds) * 1000);
  };

  const handleSegmentKeyDown = (
    segment: "m" | "s",
    event: KeyboardEvent<HTMLSpanElement>
  ) => {
    if (isRunning) {
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      commitEditableSegment(segment, event.currentTarget);
      event.currentTarget.blur();
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      event.currentTarget.textContent =
        segment === "m" ? minutesText : secondsText;
      event.currentTarget.blur();
      return;
    }

    const allowedKeys = new Set([
      "Backspace",
      "Delete",
      "ArrowLeft",
      "ArrowRight",
      "Home",
      "End",
      "Tab",
    ]);
    if (
      allowedKeys.has(event.key) ||
      event.metaKey ||
      event.ctrlKey ||
      /^\d$/.test(event.key)
    ) {
      return;
    }

    event.preventDefault();
  };

  return (
    <>
      <Popover>
        <Tooltip>
          <TooltipTrigger asChild>
            <PopoverTrigger asChild>
              <Button
                aria-label="focus timer"
                className="h-7 border-border px-1.5"
                size="sm"
                type="button"
                variant="ghost"
              >
                <PhaseIcon className={`size-3.5 ${statusTone}`} />
                {isRunning && (
                  <span
                    aria-hidden="true"
                    className={`w-[1ch] text-center text-[11px] leading-none ${statusTone}`}
                  >
                    {footerSpinner}
                  </span>
                )}
                <span className="font-semibold text-[11px] tabular-nums">
                  {formatted}
                </span>
              </Button>
            </PopoverTrigger>
          </TooltipTrigger>
          <TooltipContent side="top">
            <p className="text-[10px]">
              {timer.phase} timer ({timer.status})
            </p>
          </TooltipContent>
        </Tooltip>

        <PopoverContent align="end" className="w-64" side="top">
          <PopoverHeader>
            <PopoverTitle>focus timer</PopoverTitle>
            <PopoverDescription>
              {timer.completedSessions}{" "}
              {timer.completedSessions === 1 ? "session" : "sessions"} completed
            </PopoverDescription>
          </PopoverHeader>

          <div className="mt-3 space-y-2.5">
            {timer.phase === "break" && (
              <div className="rounded-md border border-border/60 bg-muted/20 py-2">
                <pre
                  aria-hidden="true"
                  className="mx-auto w-fit select-none text-left text-[10px] text-emerald-500 leading-[1.2]"
                >
                  {popoverBreakAscii}
                </pre>
              </div>
            )}

            <div className="flex items-center justify-between rounded-md border border-border/60 bg-muted/30 px-3 py-2">
              <div className="flex items-center gap-2">
                <PhaseIcon className={`size-4 ${statusTone}`} />
                <div className="flex items-center font-semibold text-lg tabular-nums">
                  <span
                    aria-label="minutes"
                    className={
                      isRunning
                        ? "px-0.5"
                        : "cursor-text rounded px-0.5 caret-primary hover:bg-accent/60 focus:bg-accent/60 focus:outline-none"
                    }
                    contentEditable={!isRunning}
                    onBlur={(event) => {
                      if (!isRunning) {
                        commitEditableSegment("m", event.currentTarget);
                      }
                    }}
                    onKeyDown={(event) => handleSegmentKeyDown("m", event)}
                    suppressContentEditableWarning
                  >
                    {minutesText}
                  </span>
                  <span className="px-0.5">:</span>
                  <span
                    aria-label="seconds"
                    className={
                      isRunning
                        ? "px-0.5"
                        : "cursor-text rounded px-0.5 caret-primary hover:bg-accent/60 focus:bg-accent/60 focus:outline-none"
                    }
                    contentEditable={!isRunning}
                    onBlur={(event) => {
                      if (!isRunning) {
                        commitEditableSegment("s", event.currentTarget);
                      }
                    }}
                    onKeyDown={(event) => handleSegmentKeyDown("s", event)}
                    suppressContentEditableWarning
                  >
                    {secondsText}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  aria-label={isRunning ? "pause timer" : "start timer"}
                  onClick={togglePlayPause}
                  size="icon-sm"
                  type="button"
                  variant="secondary"
                >
                  {isRunning ? (
                    <IconPlayerPause className="size-3.5" />
                  ) : (
                    <IconPlayerPlay className="size-3.5" />
                  )}
                </Button>
                <Button
                  aria-label="reset timer"
                  onClick={reset}
                  size="icon-sm"
                  type="button"
                  variant="ghost"
                >
                  <IconRotateClockwise className="size-3.5" />
                </Button>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="grid grid-cols-3 gap-1">
                {FOCUS_PRESETS_MINUTES.map((minutes) => {
                  const presetMs = minutes * 60_000;
                  const isActive =
                    timer.phase === "focus" && timer.durationMs === presetMs;
                  return (
                    <Button
                      className="h-7 text-[11px]"
                      key={minutes}
                      onClick={() => selectPhase("focus", presetMs)}
                      size="sm"
                      type="button"
                      variant={isActive ? "secondary" : "ghost"}
                    >
                      {minutes}m
                    </Button>
                  );
                })}
              </div>
              <Button
                className="h-7 w-full text-[11px]"
                onClick={() => selectPhase("break", BREAK_DURATION_MS)}
                size="sm"
                type="button"
                variant={timer.phase === "break" ? "secondary" : "ghost"}
              >
                <IconCoffee className="size-3" />
                5m break
              </Button>
            </div>
          </div>
        </PopoverContent>
      </Popover>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            aria-label={isRunning ? "pause focus timer" : "start focus timer"}
            className="text-muted-foreground"
            onClick={togglePlayPause}
            size="icon-sm"
            type="button"
            variant="ghost"
          >
            {isRunning ? (
              <IconPlayerPause className="size-3.5" />
            ) : (
              <IconPlayerPlay className="size-3.5" />
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent side="top">
          <p className="text-[10px]">{isRunning ? "pause" : "start"}</p>
        </TooltipContent>
      </Tooltip>
    </>
  );
}
