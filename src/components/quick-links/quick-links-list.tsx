import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  type DragOverEvent,
  DragOverlay,
  type DragStartEvent,
  type DropAnimation,
  defaultDropAnimationSideEffects,
  KeyboardSensor,
  PointerSensor,
  type UniqueIdentifier,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  rectSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { AnimatePresence, m } from "motion/react";
import { type ReactNode, useEffect, useState } from "react";
import {
  CompactCardContent,
  getQuickLinkDisplay,
} from "@/components/quick-links/compact-card-content";
import {
  LinkIconDragPreview,
  LinkListDragPreview,
} from "@/components/quick-links/link-drag-preview";
import { LinkIconItem } from "@/components/quick-links/link-icon-item";
import { LinkListItem } from "@/components/quick-links/link-list-item";
import { SortableLink } from "@/components/quick-links/sortable-link";
import { ScrollArea } from "@/components/ui/todo-scroll-area";
import { useMediaQuery } from "@/hooks/use-media-query";
import type {
  QuickLink,
  QuickLinksCompactColumns,
  QuickLinksDisplayMode,
  QuickLinksListProps,
} from "@/types/quick-links";

const COMPACT_PREVIEW_PRELOAD_LIMIT = 24;

const COMPACT_COLUMN_CLASSES: Record<QuickLinksCompactColumns, string> = {
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
};

const EMPTY_MESSAGE_CLASSES: Record<QuickLinksDisplayMode, string> = {
  "compact-cards": "col-span-full h-20",
  "icon-hover": "col-span-full h-8",
  list: "flex-1 py-8",
};

const dropAnimationConfig: DropAnimation = {
  duration: 220,
  easing: "cubic-bezier(0.16, 1, 0.3, 1)",
  sideEffects: defaultDropAnimationSideEffects({
    styles: { active: { opacity: "0.4" } },
  }),
};

function getCollectionClassName(
  mode: QuickLinksDisplayMode,
  compactColumns: QuickLinksCompactColumns
): string {
  if (mode === "list") {
    return "flex min-h-full flex-col space-y-0.5 pr-0";
  }

  if (mode === "compact-cards") {
    return `grid gap-2 pr-0.5 ${COMPACT_COLUMN_CLASSES[compactColumns]}`;
  }

  return "grid grid-cols-7 gap-1.5 sm:grid-cols-11 md:grid-cols-15 lg:grid-cols-7";
}

export function QuickLinksList({
  compactColumns = 3,
  displayMode,
  displayedLinks,
  ensureLinkPreview,
  failedPreviewImageUrls,
  getComparableUrl,
  loadingPreviewUrls,
  onCloseFloatingPreview,
  onDeleteLink,
  onMoveFloatingPreview,
  onOpenFloatingPreview,
  onReorder,
  onScheduleFloatingPreviewClose,
  previewCache,
}: QuickLinksListProps) {
  const isWideScreen = useMediaQuery("(min-width: 768px)");
  const mode =
    displayMode === "compact-cards" && !isWideScreen ? "list" : displayMode;
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [items, setItems] = useState(displayedLinks);

  useEffect(() => {
    setItems(displayedLinks);
  }, [displayedLinks]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    if (displayMode !== "compact-cards") {
      return;
    }

    for (const link of displayedLinks.slice(0, COMPACT_PREVIEW_PRELOAD_LIMIT)) {
      ensureLinkPreview(link.url);
    }
  }, [displayedLinks, displayMode, ensureLinkPreview]);

  const activeDragLink = items.find((link) => link.id === activeDragId);

  const moveLink = (
    links: QuickLink[],
    activeId: UniqueIdentifier,
    overId: UniqueIdentifier
  ): QuickLink[] => {
    const oldIndex = links.findIndex((link) => link.id === activeId);
    const newIndex = links.findIndex((link) => link.id === overId);

    if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) {
      return links;
    }

    return arrayMove(links, oldIndex, newIndex);
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveDragId(String(event.active.id));
    onCloseFloatingPreview();
  };

  const handleDragOver = ({ active, over }: DragOverEvent) => {
    if (over) {
      setItems((prevItems) => moveLink(prevItems, active.id, over.id));
    }
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    onReorder(over ? moveLink(items, active.id, over.id) : items);
    setActiveDragId(null);
  };

  const handleDragCancel = () => {
    setActiveDragId(null);
    setItems(displayedLinks);
  };

  const renderCard = (link: QuickLink, isOverlay = false) => {
    const previewEntry = previewCache[getComparableUrl(link.url)];
    const { imageUrl } = getQuickLinkDisplay(link, previewEntry);

    return (
      <CompactCardContent
        isOverlay={isOverlay}
        isPreviewImageMarkedFailed={Boolean(
          imageUrl && failedPreviewImageUrls[imageUrl]
        )}
        link={link}
        loadingPreviewUrls={loadingPreviewUrls}
        onCloseFloatingPreview={onCloseFloatingPreview}
        onDeleteLink={isOverlay ? undefined : onDeleteLink}
        previewEntry={previewEntry}
        previewImageUrl={imageUrl}
      />
    );
  };

  const renderLinkContent = (link: QuickLink): ReactNode => {
    if (mode === "compact-cards") {
      return renderCard(link);
    }

    if (mode === "list") {
      return <LinkListItem link={link} onDeleteLink={onDeleteLink} />;
    }

    return (
      <LinkIconItem
        link={link}
        onCloseFloatingPreview={onCloseFloatingPreview}
        onDeleteLink={onDeleteLink}
        onMoveFloatingPreview={onMoveFloatingPreview}
        onOpenFloatingPreview={onOpenFloatingPreview}
        onScheduleFloatingPreviewClose={onScheduleFloatingPreviewClose}
      />
    );
  };

  const renderDragPreview = (link: QuickLink): ReactNode => {
    if (mode === "compact-cards") {
      return renderCard(link, true);
    }

    return mode === "list" ? (
      <LinkListDragPreview link={link} />
    ) : (
      <LinkIconDragPreview link={link} />
    );
  };

  const collection = (
    <SortableContext
      items={items.map((link) => link.id)}
      strategy={
        mode === "list" ? verticalListSortingStrategy : rectSortingStrategy
      }
    >
      <div className={getCollectionClassName(mode, compactColumns)}>
        <AnimatePresence mode="popLayout">
          {items.map((link) => (
            <SortableLink id={link.id} key={link.id} mode={mode}>
              {renderLinkContent(link)}
            </SortableLink>
          ))}
          {items.length === 0 ? (
            <m.div
              animate={{ opacity: 1 }}
              className={`flex items-center justify-center ${EMPTY_MESSAGE_CLASSES[mode]}`}
              exit={{ opacity: 0 }}
              initial={{ opacity: 0 }}
              key="empty-message"
              transition={{ duration: 0.3 }}
            >
              <p className="text-muted-foreground text-xs lowercase">
                no links saved — add one above, or right-click to import
                bookmarks
              </p>
            </m.div>
          ) : null}
        </AnimatePresence>
      </div>
    </SortableContext>
  );

  return (
    <DndContext
      collisionDetection={closestCenter}
      onDragCancel={handleDragCancel}
      onDragEnd={handleDragEnd}
      onDragOver={handleDragOver}
      onDragStart={handleDragStart}
      sensors={sensors}
    >
      {mode === "icon-hover" ? (
        <div className="min-h-0 flex-1">{collection}</div>
      ) : (
        <ScrollArea className="min-h-0 flex-1" maskHeight={40}>
          {collection}
        </ScrollArea>
      )}

      <DragOverlay dropAnimation={dropAnimationConfig}>
        {activeDragLink ? renderDragPreview(activeDragLink) : null}
      </DragOverlay>
    </DndContext>
  );
}
