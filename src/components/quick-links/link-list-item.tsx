import { IconExternalLink, IconTrash } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import type { LinkListItemProps } from "@/types/quick-links";

export function LinkListItem({ link, onDeleteLink }: LinkListItemProps) {
  return (
    <a
      className="group flex cursor-grab select-none items-center gap-2 rounded-md border border-border/50 px-1.5 py-1 transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-accent/30 focus-visible:bg-accent/30 focus-visible:ring-2 focus-visible:ring-ring/30 active:cursor-grabbing active:scale-[0.98]"
      draggable={false}
      href={link.url}
      onDragStart={(event) => event.preventDefault()}
      rel="noopener noreferrer"
      target="_blank"
    >
      {link.favicon ? (
        <img
          alt={link.title}
          className="size-4 h-full shrink-0"
          draggable={false}
          height={16}
          loading="lazy"
          src={link.favicon}
          width={16}
        />
      ) : (
        <IconExternalLink className="size-4 shrink-0 text-muted-foreground" />
      )}
      <span className="flex-1 truncate text-xs">{link.title}</span>
      <Button
        className="size-6 opacity-0 transition-[transform,opacity] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:opacity-100 active:scale-[0.95] group-focus-within:opacity-100 group-hover:opacity-100"
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          onDeleteLink(link.id);
        }}
        onPointerDown={(event) => event.stopPropagation()}
        size="icon-sm"
        variant="ghost"
      >
        <IconTrash className="size-3.5 text-destructive" />
        <span className="sr-only">Delete {link.title}</span>
      </Button>
    </a>
  );
}
