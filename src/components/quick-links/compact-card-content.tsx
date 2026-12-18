import { IconExternalLink, IconLoader2, IconX } from "@tabler/icons-react";
import { PreviewFallbackMedia } from "@/components/quick-links/preview-fallback-media";
import {
  getPreviewPlatform,
  type LinkPreviewCacheEntry,
} from "@/lib/link-preview";
import { buildPreviewDescriptionText } from "@/lib/quick-links-preview-utils";
import type {
  CompactCardContentProps,
  QuickLink,
  QuickLinkDisplay,
} from "@/types/quick-links";

const WWW_PREFIX_REGEX = /^www\./i;

const getDomainLabel = (url: string): string => {
  try {
    return new URL(url).hostname.replace(WWW_PREFIX_REGEX, "");
  } catch {
    return url;
  }
};

export function getQuickLinkDisplay(
  link: QuickLink,
  previewEntry?: LinkPreviewCacheEntry
): QuickLinkDisplay {
  const siteName = previewEntry?.siteName || getDomainLabel(link.url);
  const metadataTitle = previewEntry?.title || siteName || "bookmark";
  const displayTitle = link.title || metadataTitle || "saved link";
  const description = previewEntry?.description || "";
  const imageUrl = previewEntry?.imageDataUrl || previewEntry?.imageUrl || "";
  const platform = previewEntry?.platform || getPreviewPlatform(link.url);

  return {
    description,
    displayTitle,
    imageUrl,
    metadataTitle,
    platform,
    siteName,
  };
}

export function CompactCardContent({
  isDragging = false,
  isOverlay = false,
  isPreviewImageMarkedFailed = false,
  link,
  loadingPreviewUrls,
  onCloseFloatingPreview,
  onDeleteLink,
  previewEntry,
  previewImageUrl,
}: CompactCardContentProps) {
  const linkDisplay = getQuickLinkDisplay(link, previewEntry);
  const previewDescriptionText = buildPreviewDescriptionText({
    customTitle: link.title,
    description: linkDisplay.description,
    metadataTitle: linkDisplay.metadataTitle,
    siteName: linkDisplay.siteName,
    url: link.url,
  });
  const hasPreviewImage = Boolean(previewImageUrl);
  const isPreviewLoading = loadingPreviewUrls.includes(link.url.toLowerCase());

  return (
    <article
      className={`group relative overflow-hidden rounded-lg border border-border/50 bg-card/65 select-none transition-shadow duration-150 ease-out ${
        isOverlay
          ? "cursor-grabbing shadow-2xl ring-2 ring-primary/40"
          : isDragging
            ? "opacity-0"
            : "cursor-grab active:cursor-grabbing shadow-[0_14px_30px_-24px_hsl(var(--foreground)/0.6)]"
      }`}
    >
      <a
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        draggable={false}
        href={link.url}
        onClick={onCloseFloatingPreview}
        onDragStart={(event) => event.preventDefault()}
        rel="noopener noreferrer"
        target="_blank"
      >
        <div className="relative aspect-[1.91/1] overflow-hidden border-border/35 border-b bg-muted/25">
          {hasPreviewImage && !isPreviewImageMarkedFailed ? (
            <img
              alt={linkDisplay.displayTitle}
              className="h-full w-full object-cover object-center"
              decoding="async"
              draggable={false}
              fetchPriority="high"
              height={188}
              loading="eager"
              src={previewImageUrl}
              width={360}
            />
          ) : (
            <PreviewFallbackMedia
              favicon={link.favicon}
              platform={linkDisplay.platform}
              title={linkDisplay.displayTitle}
            />
          )}

          <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/30 via-black/6 to-transparent" />

          {isPreviewLoading ? (
            <div className="absolute inset-0 flex items-center justify-center bg-black/22 backdrop-blur-[1px]">
              <IconLoader2 className="size-4 animate-spin text-white motion-reduce:animate-pulse" />
            </div>
          ) : null}

          <p className="absolute right-1.5 bottom-1.5 left-1.5 truncate rounded bg-black/42 px-1.5 py-0.5 text-[9px] text-white/92 normal-case backdrop-blur-[1px]">
            {linkDisplay.siteName}
          </p>
        </div>

        <div className="space-y-1.5 px-2.5 pt-2 pb-2.5">
          <div className="flex items-center gap-1.5">
            {link.favicon ? (
              <img
                alt={linkDisplay.displayTitle}
                className="size-3.5 shrink-0"
                draggable={false}
                height={14}
                loading="lazy"
                src={link.favicon}
                width={14}
              />
            ) : (
              <IconExternalLink className="size-3.5 shrink-0 text-muted-foreground" />
            )}
            <p className="min-w-0 flex-1 overflow-hidden text-[11px] normal-case leading-3.5 tracking-tight [-webkit-box-orient:vertical] [-webkit-line-clamp:1] [display:-webkit-box]">
              {linkDisplay.displayTitle}
            </p>
          </div>
          <p className="h-7 min-w-0 overflow-hidden text-[10px] text-muted-foreground/80 normal-case leading-3.5 tracking-normal [-webkit-box-orient:vertical] [-webkit-line-clamp:2] [display:-webkit-box]">
            {previewDescriptionText}
          </p>
        </div>
      </a>

      {onDeleteLink && !isOverlay && (
        <button
          className="absolute top-1.5 right-1.5 flex size-5 items-center justify-center rounded-full bg-destructive/95 text-white opacity-0 transition-[transform,opacity,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-destructive focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/85 active:scale-[0.94] group-focus-within:opacity-100 group-hover:opacity-100"
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            onDeleteLink(link.id);
          }}
          onPointerDown={(event) => event.stopPropagation()}
          type="button"
        >
          <IconX className="size-2.5" />
          <span className="sr-only">Delete {link.title}</span>
        </button>
      )}
    </article>
  );
}
