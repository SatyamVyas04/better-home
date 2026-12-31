import { IconChevronRight } from "@tabler/icons-react";
import { AnimatePresence, m } from "motion/react";
import { BorderBeam } from "@/components/ui/border-beam";
import { getGroupColorVar } from "@/lib/todo-group-utils";
import { cn } from "@/lib/utils";
import type { TodoGroupSectionProps } from "@/types/todo";

export function TodoGroupSection({
  children,
  color,
  countLabel,
  isCollapsed,
  label,
  onToggle,
}: TodoGroupSectionProps) {
  const colorVar = color ? getGroupColorVar(color) : undefined;
  const isResolutions = label.trim().toLowerCase() === "resolutions";
  // Beam shades derive from the group's own color: darker shade into a
  // lighter tint, so it stays on-theme in every color scheme.
  const beamBaseColor = colorVar ?? "var(--primary)";
  const beamColorFrom = `color-mix(in oklab, ${beamBaseColor} 55%, black)`;
  const beamColorTo = `color-mix(in oklab, ${beamBaseColor} 65%, white)`;

  return (
    <div className="group/count relative overflow-hidden rounded-[7px] border border-border/50">
      <button
        aria-expanded={!isCollapsed}
        className="flex w-full items-start justify-between gap-2 bg-muted/20 px-2 py-1.5 text-left transition-[background-color] hover:bg-muted/35"
        onClick={onToggle}
        type="button"
      >
        <div className="flex min-w-0 items-start gap-1.5">
          <IconChevronRight
            className={cn(
              "size-4 text-muted-foreground transition-transform",
              !isCollapsed && "rotate-90"
            )}
          />
          {colorVar && (
            <span
              aria-hidden="true"
              className="mt-1 size-2 rounded-full"
              style={{ backgroundColor: colorVar }}
            />
          )}
          <div
            className="line-clamp-2 min-w-0 max-w-[24ch] text-xs"
            style={{ color: colorVar }}
          >
            {label}
          </div>
        </div>
        <span className="translate-x-6 text-[10px] text-muted-foreground opacity-0 transition-all group-focus-within/count:translate-x-0 group-focus-within/count:opacity-100 group-hover/count:translate-x-0 group-hover/count:opacity-100 group-active/count:translate-x-0 group-active/count:opacity-100">
          {countLabel}
        </span>
      </button>
      <AnimatePresence initial={false}>
        {!isCollapsed && (
          <m.div
            animate={{ height: "auto", opacity: 1 }}
            className="overflow-hidden"
            exit={{ height: 0, opacity: 0 }}
            initial={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            {children}
          </m.div>
        )}
      </AnimatePresence>
      {isResolutions && (
        <BorderBeam
          borderWidth={1}
          colorFrom={beamColorFrom}
          colorTo={beamColorTo}
          duration={6}
          size={60}
        />
      )}
    </div>
  );
}
