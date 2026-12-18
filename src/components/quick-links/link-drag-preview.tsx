import { IconExternalLink } from "@tabler/icons-react";
import type { QuickLink } from "@/types/quick-links";

export function LinkListDragPreview({ link }: { link: QuickLink }) {
  return (
    <div className="flex cursor-grabbing select-none items-center gap-2 rounded-md border border-border/50 bg-card/90 px-1.5 py-1 shadow-xl ring-2 ring-primary/40">
      {link.favicon ? (
        <img
          alt={link.title}
          className="size-4 h-full shrink-0"
          draggable={false}
          height={16}
          src={link.favicon}
          width={16}
        />
      ) : (
        <IconExternalLink className="size-4 shrink-0 text-muted-foreground" />
      )}
      <span className="flex-1 truncate text-xs">{link.title}</span>
    </div>
  );
}

export function LinkIconDragPreview({ link }: { link: QuickLink }) {
  return (
    <span className="flex size-8 items-center justify-center rounded-md border border-border/50 bg-card shadow-2xl scale-110 ring-2 ring-primary/40">
      {link.favicon ? (
        <img
          alt={link.title}
          className="size-4"
          draggable={false}
          height={16}
          src={link.favicon}
          width={16}
        />
      ) : (
        <IconExternalLink className="size-4 text-muted-foreground" />
      )}
    </span>
  );
}
