import type { ReactNode } from "react";
import { InteractiveCalendar } from "@/components/calendar/interactive-calendar";
import { QuickLinks } from "@/components/quick-links/quick-links-widget";
import { TodoList } from "@/components/todo-list/todo-list-widget";
import type { WidgetId, WidgetRenderVariant } from "@/types/widget";

const APP_WIDGET_RENDERERS: Record<
  WidgetId,
  (variant: WidgetRenderVariant) => ReactNode
> = {
  tasks: (variant) => {
    if (variant === "full") {
      return <TodoList fullSize />;
    }

    return <TodoList />;
  },
  "quick-links": (variant) => {
    if (variant === "compact-split") {
      return <QuickLinks compactCards compactColumns={3} fullSize />;
    }

    if (variant === "compact-full") {
      return <QuickLinks compactCards compactColumns={4} fullSize />;
    }

    if (variant === "full") {
      return <QuickLinks expanded fullSize />;
    }

    if (variant === "expanded") {
      return <QuickLinks displayMode="icon-hover" expanded />;
    }

    return <QuickLinks />;
  },
  calendar: () => <InteractiveCalendar />,
};

export function renderWidget(
  widgetId: WidgetId,
  variant: WidgetRenderVariant = "default"
): ReactNode {
  return APP_WIDGET_RENDERERS[widgetId](variant);
}
