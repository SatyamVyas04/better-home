export interface WidgetSettings {
  showCalendar: boolean;
  showQuickLinks: boolean;
  showQuotes: boolean;
  showTasks: boolean;
}

export const DEFAULT_WIDGET_SETTINGS: WidgetSettings = {
  showTasks: true,
  showQuickLinks: true,
  showCalendar: true,
  showQuotes: true,
};

export function normalizeWidgetSettings(
  settings: Partial<WidgetSettings> | null | undefined
): WidgetSettings {
  return {
    ...DEFAULT_WIDGET_SETTINGS,
    ...settings,
  };
}
