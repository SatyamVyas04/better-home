import {
  IconCalendarHeart,
  IconChecklist,
  IconLink,
} from "@tabler/icons-react";
import type { WidgetManifestItem } from "@/types/widget";

export const WIDGET_MANIFEST: WidgetManifestItem[] = [
  {
    description: "tasks",
    icon: IconChecklist,
    id: "tasks",
    label: "tasks",
    settingKey: "showTasks",
  },
  {
    description: "quick links",
    icon: IconLink,
    id: "quick-links",
    label: "quick links",
    settingKey: "showQuickLinks",
  },
  {
    description: "mood calendar",
    icon: IconCalendarHeart,
    id: "calendar",
    label: "mood calendar",
    settingKey: "showCalendar",
  },
];
