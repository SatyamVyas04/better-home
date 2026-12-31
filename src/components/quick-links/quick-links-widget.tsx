import {
  IconArrowDown,
  IconArrowUp,
  IconHandMove,
  IconHistory,
} from "@tabler/icons-react";
import { lazy, Suspense, useRef, useState } from "react";
import { QuickLinksAddFlow } from "@/components/quick-links/quick-links-add-flow";
import { QuickLinksList } from "@/components/quick-links/quick-links-list";
import { QuickLinksPreviewCard } from "@/components/quick-links/quick-links-preview-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useQuickLinksAddFlow } from "@/hooks/use-quick-links-add-flow";
import { useQuickLinksImportController } from "@/hooks/use-quick-links-import-controller";
import { useQuickLinksPreviewController } from "@/hooks/use-quick-links-preview-controller";
import type {
  QuickLink,
  QuickLinksDisplayMode,
  QuickLinksProps,
  QuickLinksSortMode,
} from "@/types/quick-links";

const ImportBookmarksDialog = lazy(
  () => import("@/components/quick-links/import-bookmarks-dialog")
);

const getQuickLinksCardClasses = (expanded: boolean, fullSize: boolean) => {
  if (fullSize) {
    return "flex min-h-0 w-full flex-1 flex-col gap-0 border-border/50 py-2";
  }

  if (expanded) {
    return "flex min-h-0 w-full flex-1 flex-col gap-0 border-border/50 py-2 lg:w-71";
  }

  return "flex h-fit max-h-40 w-full flex-col gap-0 border-border/50 py-2 lg:max-h-none lg:w-71";
};

export function QuickLinks({
  compactCards = false,
  compactColumns,
  displayMode,
  expanded = false,
  fullSize = false,
}: QuickLinksProps) {
  const [links, setLinks] = useLocalStorage<QuickLink[]>(
    "better-home-quick-links",
    [
      {
        favicon: "https://www.google.com/s2/favicons?domain=youtube.com&sz=64",
        id: "default-start-softly",
        title: "all of a sudden, everything becomes alright",
        url: "https://www.youtube.com/watch?v=ANkxRGvl1VY",
      },
      {
        favicon: "https://www.google.com/s2/favicons?domain=youtube.com&sz=64",
        id: "default-tech-gifts",
        title: "12 tech gifts I'd actually recommend",
        url: "https://www.youtube.com/watch?v=gpDiuo-GsW4",
      },
      {
        favicon:
          "https://www.google.com/s2/favicons?domain=developer.mozilla.org&sz=64",
        id: "default-mdn",
        title: "MDN Web Docs",
        url: "https://developer.mozilla.org",
      },
      {
        favicon:
          "https://www.google.com/s2/favicons?domain=wikipedia.org&sz=64",
        id: "default-wikipedia",
        title: "Wikipedia",
        url: "https://www.wikipedia.org",
      },
    ]
  );

  const previewController = useQuickLinksPreviewController({
    links,
    setLinks,
  });
  const importController = useQuickLinksImportController({
    ensureLinkPreview: previewController.ensureLinkPreview,
    getComparableUrl: previewController.getComparableUrl,
    getResolvedFavicon: previewController.getResolvedFavicon,
    setLinks,
  });
  const [hasOpenedImport, setHasOpenedImport] = useState(false);
  const urlInputRef = useRef<HTMLInputElement | null>(null);
  const titleInputRef = useRef<HTMLInputElement | null>(null);
  const addFlowController = useQuickLinksAddFlow({
    clearStagedTitlePreview: previewController.clearStagedTitlePreview,
    ensureLinkPreview: previewController.ensureLinkPreview,
    getResolvedFavicon: previewController.getResolvedFavicon,
    setLinks,
    stageResolvedTitlePreview: previewController.stageResolvedTitlePreview,
    titleInputRef,
    urlInputRef,
  });

  let resolvedDisplayMode: QuickLinksDisplayMode = displayMode || "icon-hover";

  if (!displayMode) {
    if (compactCards) {
      resolvedDisplayMode = "compact-cards";
    } else if (expanded) {
      resolvedDisplayMode = "list";
    }
  }
  const isFloatingPreviewEnabled = resolvedDisplayMode === "icon-hover";

  return (
    <>
      <ContextMenu>
        <ContextMenuTrigger asChild>
          <Card className={getQuickLinksCardClasses(expanded, fullSize)}>
            <CardHeader className="px-3 pb-1">
              <CardTitle className="font-medium text-xs lowercase">
                quick links
              </CardTitle>
            </CardHeader>
            <CardContent
              className={`flex flex-col gap-1.5 px-3 pt-1 ${expanded || fullSize || resolvedDisplayMode === "compact-cards" ? "min-h-0 flex-1" : ""}`}
            >
              <QuickLinksList
                compactColumns={compactColumns}
                displayedLinks={previewController.displayedLinks}
                displayMode={resolvedDisplayMode}
                ensureLinkPreview={previewController.ensureLinkPreview}
                failedPreviewImageUrls={
                  previewController.failedPreviewImageUrls
                }
                getComparableUrl={previewController.getComparableUrl}
                loadingPreviewUrls={previewController.loadingPreviewUrls}
                onCloseFloatingPreview={previewController.closeFloatingPreview}
                onDeleteLink={previewController.deleteLink}
                onMoveFloatingPreview={previewController.moveFloatingPreview}
                onOpenFloatingPreview={previewController.openFloatingPreview}
                onReorder={previewController.handleReorder}
                onScheduleFloatingPreviewClose={
                  previewController.scheduleFloatingPreviewClose
                }
                previewCache={previewController.previewCache}
              />

              <QuickLinksAddFlow
                controller={addFlowController}
                titleInputRef={titleInputRef}
                urlInputRef={urlInputRef}
              />
            </CardContent>
          </Card>
        </ContextMenuTrigger>

        <ContextMenuContent className="w-56 bg-card/50 backdrop-blur-lg">
          <ContextMenuRadioGroup
            onValueChange={(value) =>
              previewController.setSortMode(value as QuickLinksSortMode)
            }
            value={previewController.sortMode}
          >
            <ContextMenuItem className="text-xs lowercase" disabled>
              sorting
            </ContextMenuItem>
            <ContextMenuRadioItem className="text-xs lowercase" value="manual">
              <IconHandMove className="size-3.5" />
              manual order
            </ContextMenuRadioItem>
            <ContextMenuRadioItem
              className="text-xs lowercase"
              value="alphabetical-asc"
            >
              <IconArrowDown className="size-3.5" />
              alphabetical (a-z)
            </ContextMenuRadioItem>
            <ContextMenuRadioItem
              className="text-xs lowercase"
              value="alphabetical-desc"
            >
              <IconArrowUp className="size-3.5" />
              alphabetical (z-a)
            </ContextMenuRadioItem>
            <ContextMenuRadioItem className="text-xs lowercase" value="recent">
              <IconHistory className="size-3.5" />
              default (recency)
            </ContextMenuRadioItem>
          </ContextMenuRadioGroup>

          <ContextMenuSeparator />
          <ContextMenuItem className="text-xs lowercase" disabled>
            actions
          </ContextMenuItem>
          <ContextMenuItem
            className="text-xs lowercase"
            onSelect={() => {
              setHasOpenedImport(true);
              importController.openImportDialog();
            }}
          >
            import bookmarks
          </ContextMenuItem>
          <ContextMenuItem
            className="text-xs lowercase"
            disabled={!previewController.hasDuplicates}
            onSelect={previewController.deleteDuplicateLinks}
          >
            delete duplicates
          </ContextMenuItem>
          <ContextMenuItem
            className="text-xs lowercase"
            disabled={!previewController.hasPreviewCacheEntries}
            onSelect={previewController.clearQuickLinksPreviewCache}
          >
            clear preview cache
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>

      {hasOpenedImport && (
        <Suspense fallback={null}>
          <ImportBookmarksDialog importController={importController} />
        </Suspense>
      )}

      <QuickLinksPreviewCard
        activePreviewDisplayTitle={previewController.activePreviewDisplayTitle}
        activePreviewImageUrl={previewController.activePreviewImageUrl}
        activePreviewLink={previewController.activePreviewLink}
        activePreviewMetadataDescriptionText={
          previewController.activePreviewMetadataDescriptionText
        }
        activePreviewMetadataTitleText={
          previewController.activePreviewMetadataTitleText
        }
        activePreviewPlatform={previewController.activePreviewPlatform}
        activePreviewUserTitleText={
          previewController.activePreviewUserTitleText
        }
        floatingPreviewEnabled={isFloatingPreviewEnabled}
        hasActivePreviewImage={previewController.hasActivePreviewImage}
        isActivePreviewImageMarkedFailed={
          previewController.isActivePreviewImageMarkedFailed
        }
        isActivePreviewLoading={previewController.isActivePreviewLoading}
        previewContentDirection={previewController.previewContentDirection}
        previewPosition={previewController.previewPosition}
      />
    </>
  );
}
