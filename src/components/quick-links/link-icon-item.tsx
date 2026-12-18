import { IconExternalLink, IconX } from "@tabler/icons-react";
import type { LinkIconItemProps } from "@/types/quick-links";

export function LinkIconItem({
  link,
  onCloseFloatingPreview,
  onDeleteLink,
  onMoveFloatingPreview,
  onOpenFloatingPreview,
  onScheduleFloatingPreviewClose,
}: LinkIconItemProps) {
  return (
    <div className="group relative w-fit">
      <a
        className="relative -m-1 block cursor-grab select-none p-1 active:cursor-grabbing"
        draggable={false}
        href={link.url}
        onBlur={onScheduleFloatingPreviewClose}
        onClick={(event) => {
          event.currentTarget.blur();
          onCloseFloatingPreview();
        }}
        onDragStart={(event) => event.preventDefault()}
        onFocus={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          onOpenFloatingPreview(link, rect.right, rect.top + rect.height / 2, {
            immediate: true,
          });
        }}
        onMouseEnter={(event) =>
          onOpenFloatingPreview(link, event.clientX, event.clientY)
        }
        onMouseLeave={onScheduleFloatingPreviewClose}
        onMouseMove={(event) =>
          onMoveFloatingPreview(event.clientX, event.clientY)
        }
        rel="noopener noreferrer"
        target="_blank"
      >
        <span className="flex size-8 items-center justify-center rounded-md border border-border/50 transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-accent/30 focus-visible:bg-accent/30 focus-visible:ring-2 focus-visible:ring-ring/30 active:scale-[0.97]">
          {link.favicon ? (
            <img
              alt={link.title}
              className="size-4"
              draggable={false}
              height={16}
              loading="lazy"
              src={link.favicon}
              width={16}
            />
          ) : (
            <IconExternalLink className="size-4 text-muted-foreground" />
          )}
        </span>
      </a>
      <button
        className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-destructive text-white opacity-0 transition-[transform,opacity,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-destructive/90 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/80 active:scale-[0.94] group-focus-within:opacity-100 group-hover:opacity-100"
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          onDeleteLink(link.id);
        }}
        onMouseEnter={(event) =>
          onOpenFloatingPreview(link, event.clientX, event.clientY)
        }
        onMouseLeave={onScheduleFloatingPreviewClose}
        onMouseMove={(event) =>
          onMoveFloatingPreview(event.clientX, event.clientY)
        }
        onPointerDown={(event) => event.stopPropagation()}
        type="button"
      >
        <IconX className="size-2" />
        <span className="sr-only">Delete {link.title}</span>
      </button>
    </div>
  );
}
