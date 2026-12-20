import type { ComponentType } from "react";
import type { WidgetSettings } from "@/types/widget-settings";

export type WidgetId = "tasks" | "quick-links" | "calendar";

export type WidgetSettingKey = Exclude<keyof WidgetSettings, "showQuotes">;

export interface WidgetManifestItem {
  description: string;
  icon: ComponentType<{ className?: string }>;
  id: WidgetId;
  label: string;
  settingKey: WidgetSettingKey;
}

export type WidgetRenderVariant =
  | "default"
  | "expanded"
  | "full"
  | "compact-split"
  | "compact-full";

export type LayoutKey =
  | "none"
  | "tasks"
  | "links"
  | "calendar"
  | "tasks-links"
  | "tasks-calendar"
  | "links-calendar"
  | "all";
