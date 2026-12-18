import { ImportBookmarksContent } from "@/components/quick-links/import-bookmarks-content";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ImportBookmarksDialogProps } from "@/types/quick-links";

export default function ImportBookmarksDialog({
  importController,
}: ImportBookmarksDialogProps) {
  return (
    <Dialog
      onOpenChange={importController.setIsImportDialogOpen}
      open={importController.isImportDialogOpen}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>import bookmarks</DialogTitle>
          <DialogDescription>
            choose bookmarks to add into quick links
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center justify-between gap-2">
          <p className="text-muted-foreground text-xs lowercase">
            {importController.bookmarkOptions.length} available
          </p>
          <div className="flex gap-1">
            <Button
              disabled={
                importController.bookmarkOptions.length === 0 ||
                importController.isImportLoading
              }
              onClick={importController.selectAllBookmarks}
              size="sm"
              type="button"
              variant="ghost"
            >
              select all
            </Button>
            <Button
              disabled={
                importController.selectedBookmarkIds.length === 0 ||
                importController.isImportLoading
              }
              onClick={importController.clearBookmarkSelection}
              size="sm"
              type="button"
              variant="ghost"
            >
              clear
            </Button>
          </div>
        </div>

        <ImportBookmarksContent
          bookmarkOptions={importController.bookmarkOptions}
          importError={importController.importError}
          isImportLoading={importController.isImportLoading}
          onToggleBookmarkSelection={importController.toggleBookmarkSelection}
          selectedBookmarkIds={importController.selectedBookmarkIds}
        />

        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="ghost">
              cancel
            </Button>
          </DialogClose>
          <Button
            disabled={
              importController.selectedBookmarkIds.length === 0 ||
              importController.isImportLoading
            }
            onClick={importController.importSelectedBookmarks}
            type="button"
          >
            import selected
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
