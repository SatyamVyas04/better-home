import type { HTMLMotionProps } from "motion/react";
import type * as React from "react";
import type {
  LinkPreviewCacheEntry,
  LinkPreviewPlatform,
} from "@/lib/link-preview";

export type QuickLinksDisplayMode = "list" | "icon-hover" | "compact-cards";
export type QuickLinksCompactColumns = 2 | 3 | 4;

export interface ChromeBookmarkNode {
  children?: ChromeBookmarkNode[];
  id: string;
  title?: string;
  url?: string;
}

export interface QuickLinksProps {
  compactCards?: boolean;
  compactColumns?: QuickLinksCompactColumns;
  displayMode?: QuickLinksDisplayMode;
  expanded?: boolean;
  fullSize?: boolean;
}

export interface QuickLink {
  createdAt?: number;
  favicon: string;
  id: string;
  title: string;
  url: string;
}

export interface BookmarkImportItem {
  favicon: string;
  id: string;
  location: string;
  title: string;
  url: string;
}

export type QuickLinksSortMode =
  | "manual"
  | "recent"
  | "alphabetical-asc"
  | "alphabetical-desc";

export type QuickLinkAddFlowStage = "url" | "loading-title" | "ready-title";

export interface BuildPreviewDescriptionTextOptions {
  customTitle: string;
  description: string;
  metadataTitle: string;
  siteName: string;
  url: string;
}

export interface PreviewFallbackMediaProps {
  favicon: string;
  platform: LinkPreviewPlatform;
  title: string;
}

export interface ImportBookmarksContentProps {
  bookmarkOptions: BookmarkImportItem[];
  importError: string | null;
  isImportLoading: boolean;
  onToggleBookmarkSelection: (bookmarkId: string) => void;
  selectedBookmarkIds: string[];
}

export interface OpenFloatingPreviewOptions {
  immediate?: boolean;
}

export interface QuickLinksListProps {
  compactColumns?: QuickLinksCompactColumns;
  displayedLinks: QuickLink[];
  displayMode: QuickLinksDisplayMode;
  ensureLinkPreview: (url: string) => void;
  failedPreviewImageUrls: Record<string, true>;
  getComparableUrl: (url: string) => string;
  loadingPreviewUrls: string[];
  onCloseFloatingPreview: () => void;
  onDeleteLink: (id: string) => void;
  onMoveFloatingPreview: (x: number, y: number) => void;
  onOpenFloatingPreview: (
    link: QuickLink,
    x: number,
    y: number,
    options?: OpenFloatingPreviewOptions
  ) => void;
  onReorder: (links: QuickLink[]) => void;
  onScheduleFloatingPreviewClose: () => void;
  previewCache: Record<string, LinkPreviewCacheEntry>;
}

export interface QuickLinksPreviewCardProps {
  activePreviewDisplayTitle: string;
  activePreviewImageUrl: string;
  activePreviewLink: QuickLink | null;
  activePreviewMetadataDescriptionText: string;
  activePreviewMetadataTitleText: string;
  activePreviewPlatform: LinkPreviewPlatform;
  activePreviewUserTitleText: string;
  floatingPreviewEnabled: boolean;
  hasActivePreviewImage: boolean;
  isActivePreviewImageMarkedFailed: boolean;
  isActivePreviewLoading: boolean;
  previewContentDirection: 1 | -1;
  previewPosition: {
    x: number;
    y: number;
  };
}

export type QuickLinksInputKeyDownEvent = React.KeyboardEvent<HTMLInputElement>;

export interface CompactCardContentProps {
  isDragging?: boolean;
  isOverlay?: boolean;
  isPreviewImageMarkedFailed?: boolean;
  link: QuickLink;
  loadingPreviewUrls: string[];
  onCloseFloatingPreview: () => void;
  onDeleteLink?: (id: string) => void;
  previewEntry?: LinkPreviewCacheEntry;
  previewImageUrl?: string;
}

export interface QuickLinkDisplay {
  description: string;
  displayTitle: string;
  imageUrl: string;
  metadataTitle: string;
  platform: LinkPreviewPlatform;
  siteName: string;
}

export interface UseQuickLinksImportControllerOptions {
  ensureLinkPreview: (url: string) => void;
  getComparableUrl: (url: string) => string;
  getResolvedFavicon: (url: string) => string;
  setLinks: React.Dispatch<React.SetStateAction<QuickLink[]>>;
}

export interface UseQuickLinksImportControllerResult {
  bookmarkOptions: BookmarkImportItem[];
  clearBookmarkSelection: () => void;
  importError: string | null;
  importSelectedBookmarks: () => void;
  isImportDialogOpen: boolean;
  isImportLoading: boolean;
  openImportDialog: () => void;
  selectAllBookmarks: () => void;
  selectedBookmarkIds: string[];
  setIsImportDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  toggleBookmarkSelection: (bookmarkId: string) => void;
}

export interface ImportBookmarksDialogProps {
  importController: UseQuickLinksImportControllerResult;
}

export interface LinkIconItemProps
  extends Pick<
    QuickLinksListProps,
    | "onCloseFloatingPreview"
    | "onDeleteLink"
    | "onMoveFloatingPreview"
    | "onOpenFloatingPreview"
    | "onScheduleFloatingPreviewClose"
  > {
  link: QuickLink;
}

export interface LinkListItemProps {
  link: QuickLink;
  onDeleteLink: (id: string) => void;
}

export type LinkMotion = Pick<
  HTMLMotionProps<"div">,
  "animate" | "exit" | "initial"
> & { placeholderClassName: string };

export interface SortableLinkProps {
  children: React.ReactNode;
  id: string;
  mode: QuickLinksDisplayMode;
}
