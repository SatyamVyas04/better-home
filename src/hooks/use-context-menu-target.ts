import { type SyntheticEvent, useState } from "react";

export function useContextMenuTarget() {
  const [targetId, setTargetId] = useState<string | null>(null);

  const updateTarget = (event: SyntheticEvent) => {
    const row =
      event.target instanceof Element
        ? event.target.closest<HTMLElement>("[data-menu-target]")
        : null;
    setTargetId(row?.dataset.menuTarget ?? null);
  };

  return {
    targetId,
    triggerProps: {
      onContextMenuCapture: updateTarget,
      onPointerDownCapture: (event: React.PointerEvent) => {
        if (event.pointerType !== "mouse") {
          updateTarget(event);
        }
      },
    },
  };
}
