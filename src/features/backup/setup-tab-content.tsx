import {
  IconDeviceFloppy,
  IconFolderOpen,
  IconUpload,
} from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { TabsContent } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { SetupTabContentProps } from "@/types/backup";

export function SetupTabContent({
  backupLocationStatus,
  handleSaveNow,
  handleRestoreFileClick,
  handleSelectBackupLocation,
  handleUploadBackup,
  isBackingUp,
  isBackupLocationReady,
  isSelectingBackupLocation,
  lastSuccessfulWriteAge,
  restoreFileInputRef,
  isReauthorizing,
  handleReauthorize,
}: SetupTabContentProps) {
  const needsReauthorization =
    backupLocationStatus.configured &&
    backupLocationStatus.needsReauthorization;
  let guidanceMessage: string | null = null;

  if (backupLocationStatus.lastWriteErrorMessage) {
    guidanceMessage = backupLocationStatus.lastWriteErrorMessage;
  } else if (needsReauthorization) {
    guidanceMessage =
      "Brave is blocking file editing for this backup location. Save now still works as a manual download, and you can also enable File System Access API at brave://flags/#file-system-access-api.";
  }

  return (
    <TabsContent className="space-y-2" value="options">
      <div className="rounded-md border border-border/60 bg-muted/30 p-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex w-full items-center justify-between">
            <span className="truncate font-medium text-[11px] text-foreground">
              {backupLocationStatus.fileName ?? "no folder chosen"}
            </span>
            {isBackupLocationReady ? (
              <span className="text-[10px] text-emerald-500">ready</span>
            ) : (
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    className="inline-flex items-center rounded-full border border-destructive/30 px-1 py-0.5 text-[10px] text-destructive transition-colors hover:bg-destructive/10"
                    type="button"
                  >
                    not ready
                  </button>
                </TooltipTrigger>
                <TooltipContent side="top">
                  <div className="max-w-56 space-y-1 text-[11px]">
                    <p>Brave can block the file picker or file editing API.</p>
                    <p>
                      Enable{" "}
                      <span className="font-medium">
                        File System Access API
                      </span>{" "}
                      in{" "}
                      <span className="underline">
                        brave://flags/#file-system-access-api
                      </span>
                      , or use Save now to download a backup manually.
                    </p>
                  </div>
                </TooltipContent>
              </Tooltip>
            )}
          </div>
        </div>
        <p className="mt-1 text-[10px] text-muted-foreground">
          last saved: {lastSuccessfulWriteAge}
        </p>
        {guidanceMessage ? (
          <p className="mt-1 text-[10px] text-destructive">{guidanceMessage}</p>
        ) : null}
      </div>

      <div className="space-y-2">
        {needsReauthorization && handleReauthorize ? (
          <Button
            className="w-full"
            disabled={isReauthorizing}
            onClick={handleReauthorize}
            size="sm"
            type="button"
            variant="outline"
          >
            <IconFolderOpen className="size-3.5" />
            {isReauthorizing ? "requesting..." : "request permission"}
          </Button>
        ) : null}

        <Button
          className="w-full"
          disabled={isSelectingBackupLocation || needsReauthorization}
          onClick={handleSelectBackupLocation}
          size="sm"
          type="button"
          variant="outline"
        >
          <IconFolderOpen className="size-3.5" />
          {isSelectingBackupLocation ? "choosing..." : "choose folder"}
        </Button>

        <div className="flex items-center gap-2">
          <Button
            className="flex-1"
            disabled={isBackingUp}
            onClick={handleSaveNow}
            size="sm"
            type="button"
            variant="outline"
          >
            <IconDeviceFloppy className="size-3.5" />
            {isBackingUp ? "saving..." : "save now"}
          </Button>
          <Button
            className="flex-1"
            onClick={handleRestoreFileClick}
            size="sm"
            type="button"
            variant="outline"
          >
            <IconUpload className="size-3.5" />
            load file
          </Button>
        </div>

        <input
          accept=".json"
          className="hidden"
          onChange={handleUploadBackup}
          ref={restoreFileInputRef}
          type="file"
        />
      </div>
    </TabsContent>
  );
}
