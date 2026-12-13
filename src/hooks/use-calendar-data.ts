import { useCallback } from "react";

import { useLocalStorage } from "@/hooks/use-local-storage";
import { runTrackedUserAction } from "@/lib/session-history";
import type { CalendarData, DayEntry } from "@/types/calendar";

const DEFAULT_ENTRY: DayEntry = { mood: null, workLog: "", journal: "" };

export function useCalendarData() {
  const [calendarData, setCalendarData] = useLocalStorage<CalendarData>(
    "mood-calendar-2026-data",
    {}
  );

  const handleSaveEntry = useCallback(
    (dateKey: string, entry: DayEntry) => {
      runTrackedUserAction("update calendar entry", () => {
        setCalendarData((prev) => ({
          ...prev,
          [dateKey]: entry,
        }));
      });
    },
    [setCalendarData]
  );

  const getEntryForDate = useCallback(
    (dateKey: string): DayEntry => calendarData[dateKey] ?? DEFAULT_ENTRY,
    [calendarData]
  );

  return { calendarData, handleSaveEntry, getEntryForDate };
}
