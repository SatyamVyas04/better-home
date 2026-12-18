import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { m } from "motion/react";
import { EASE_OUT } from "@/constants/quick-links";
import type {
  LinkMotion,
  QuickLinksDisplayMode,
  SortableLinkProps,
} from "@/types/quick-links";

const LINK_MOTION: Record<QuickLinksDisplayMode, LinkMotion> = {
  "compact-cards": {
    animate: { filter: "blur(0px)", opacity: 1, scale: 1, y: 0 },
    exit: { filter: "blur(3px)", opacity: 0, scale: 0.95, y: 6 },
    initial: { filter: "blur(3px)", opacity: 0, scale: 0.95, y: 8 },
    placeholderClassName:
      "h-full min-h-[148px] w-full rounded-lg transition-colors",
  },
  "icon-hover": {
    animate: { filter: "blur(0px)", opacity: 1, scale: 1 },
    exit: { filter: "blur(4px)", opacity: 0, scale: 0.9 },
    initial: { filter: "blur(4px)", opacity: 0, scale: 0.5 },
    placeholderClassName: "size-8 rounded-md",
  },
  list: {
    animate: { filter: "blur(0px)", opacity: 1, scale: 1, x: 0 },
    exit: { filter: "blur(4px)", opacity: 0, scale: 0.95, x: 10 },
    initial: { filter: "blur(4px)", opacity: 0, scale: 0.95, x: 10 },
    placeholderClassName: "h-7 w-full rounded-md",
  },
};

export function SortableLink({ children, id, mode }: SortableLinkProps) {
  const {
    attributes,
    isDragging,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id });
  const { placeholderClassName, ...motionProps } = LINK_MOTION[mode];

  return (
    <m.div
      {...motionProps}
      className="relative"
      layout="position"
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      transition={{ duration: 0.22, ease: EASE_OUT }}
      {...attributes}
      {...listeners}
    >
      {isDragging ? (
        <div
          className={`border-2 border-primary/55 border-dashed bg-primary/10 ${placeholderClassName}`}
        />
      ) : (
        children
      )}
    </m.div>
  );
}
