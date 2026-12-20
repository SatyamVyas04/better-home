import { IconInfoCircle } from "@tabler/icons-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { TabsContent } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { SessionCheckpointSummary } from "@/lib/session-history";
import { STORAGE_AREA_LABELS } from "@/lib/storage-keys";
import type {
  HistoryTabContentProps,
  SessionArchiveItemProps,
} from "@/types/backup";
import { formatHistoryAge } from "./backup-widget.utils";

const VISIBLE_SESSION_ARCHIVE_COUNT = 3;

function toSessionAreaLabels(
  changedKeys: SessionCheckpointSummary["changedKeys"]
): string[] {
  const uniqueLabels = new Set<string>();

  for (const changedKey of changedKeys) {
    uniqueLabels.add(STORAGE_AREA_LABELS[changedKey]);
  }

  return [...uniqueLabels];
}

function SessionArchiveItem({
  index,
  isRestoring,
  onRestore,
  sessionCheckpoint,
}: SessionArchiveItemProps) {
  const areaLabels = toSessionAreaLabels(sessionCheckpoint.changedKeys);
  const visibleAreaLabels = areaLabels.slice(0, 3);
  const hiddenAreaCount = areaLabels.length - visibleAreaLabels.length;

  return (
    <div className="rounded-md border border-border/60 bg-card/60 px-2 py-2 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[11px] text-foreground">
            {index === 0 ? "last session" : `session ${index + 1}`}
          </p>
          <p className="truncate text-[10px] text-muted-foreground">
            {`${sessionCheckpoint.actionCount} change${sessionCheckpoint.actionCount === 1 ? "" : "s"} · ${formatHistoryAge(sessionCheckpoint.closedAt)}`}
          </p>
        </div>
        <Button
          disabled={isRestoring}
          onClick={() => {
            onRestore(sessionCheckpoint.id);
          }}
          size="xs"
          type="button"
          variant="outline"
        >
          {isRestoring ? "restoring..." : "restore"}
        </Button>
      </div>

      {areaLabels.length > 0 ? (
        <div className="mt-1.5 flex flex-wrap gap-1">
          {visibleAreaLabels.map((areaLabel) => (
            <span
              className="rounded border border-border/60 bg-background/60 px-1.5 py-0.5 text-[9px] text-muted-foreground"
              key={`${sessionCheckpoint.id}-${areaLabel}`}
            >
              {areaLabel}
            </span>
          ))}
          {hiddenAreaCount > 0 ? (
            <span className="rounded border border-border/60 bg-background/60 px-1.5 py-0.5 text-[9px] text-muted-foreground">
              +{hiddenAreaCount}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export function HistoryTabContent({
  handleRestoreSession,
  handleUndoSessionRestore,
  isRestoringSessionId,
  isUndoingSessionRestore,
  sessionCheckpoints,
  undoSessionRestoreHint,
}: HistoryTabContentProps) {
  const [isArchiveExpanded, setIsArchiveExpanded] = useState(false);
  const latestSession = sessionCheckpoints[0] ?? null;
  const visibleSessionCheckpoints = sessionCheckpoints.slice(
    0,
    VISIBLE_SESSION_ARCHIVE_COUNT
  );
  const hiddenSessionCheckpoints = sessionCheckpoints.slice(
    VISIBLE_SESSION_ARCHIVE_COUNT
  );
  const hasHiddenSessionCheckpoints = hiddenSessionCheckpoints.length > 0;

  return (
    <TabsContent className="space-y-2" value="history">
      <Card
        className="relative gap-2 border border-border/60 bg-muted/25 py-3 shadow-sm"
        size="sm"
      >
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(125deg,hsl(var(--primary)/0.09),transparent_58%)]" />
        <CardHeader className="relative px-3">
          <CardTitle className="font-medium text-[11px]">
            session restore
          </CardTitle>
          <CardDescription className="text-[10px]">
            sessions are saved only when this tab closes with net changes
          </CardDescription>
        </CardHeader>
        <CardContent className="relative px-3">
          {latestSession ? (
            <p className="text-[10px] text-emerald-500">
              latest session: {latestSession.actionCount} change
              {latestSession.actionCount === 1 ? "" : "s"} ·{" "}
              {formatHistoryAge(latestSession.closedAt)}
            </p>
          ) : (
            <p className="text-[10px] text-muted-foreground">
              no session saved yet because there are no net changes to restore
            </p>
          )}
        </CardContent>
      </Card>

      <div className="flex items-center justify-between gap-2">
        <span className="font-medium text-[11px] text-foreground">
          session archive
        </span>
        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                aria-label="Show undo session restore preview"
                className="h-5 w-5 p-0"
                disabled={undoSessionRestoreHint === null}
                size="xs"
                type="button"
                variant="outline"
              >
                <IconInfoCircle className="size-3" />
              </Button>
            </TooltipTrigger>
            <TooltipContent align="end" className="max-w-76" side="top">
              {undoSessionRestoreHint ? (
                <div className="space-y-1">
                  <p className="font-medium text-[10px] leading-snug">
                    {undoSessionRestoreHint.summary}
                  </p>
                  {undoSessionRestoreHint.details.map((detailLine) => (
                    <p
                      className="text-[10px] text-background/90 leading-snug"
                      key={detailLine}
                    >
                      {detailLine}
                    </p>
                  ))}
                </div>
              ) : (
                <p className="text-[10px]">No undo preview available.</p>
              )}
            </TooltipContent>
          </Tooltip>

          <Button
            className="h-5 px-2 text-[10px]"
            disabled={
              !undoSessionRestoreHint?.canUndo || isUndoingSessionRestore
            }
            onClick={handleUndoSessionRestore}
            size="xs"
            type="button"
            variant="outline"
          >
            {isUndoingSessionRestore ? "undoing..." : "undo"}
          </Button>
        </div>
      </div>

      <div className="space-y-1.5">
        {sessionCheckpoints.length === 0 ? (
          <div className="rounded-md border border-border/70 border-dashed bg-muted/20 px-2 py-2 text-[11px] text-muted-foreground">
            no restorable sessions
          </div>
        ) : (
          <>
            {visibleSessionCheckpoints.map((sessionCheckpoint, index) => (
              <SessionArchiveItem
                index={index}
                isRestoring={isRestoringSessionId === sessionCheckpoint.id}
                key={sessionCheckpoint.id}
                onRestore={handleRestoreSession}
                sessionCheckpoint={sessionCheckpoint}
              />
            ))}

            {hasHiddenSessionCheckpoints ? (
              <div className="rounded-md border border-border/60 bg-muted/20 p-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[10px] text-muted-foreground">
                    showing latest {VISIBLE_SESSION_ARCHIVE_COUNT} of{" "}
                    {sessionCheckpoints.length} sessions
                  </p>
                  <Button
                    className="h-6 px-2 text-[10px]"
                    onClick={() => {
                      setIsArchiveExpanded((previousValue) => !previousValue);
                    }}
                    size="xs"
                    type="button"
                    variant="outline"
                  >
                    {isArchiveExpanded
                      ? "show less"
                      : `show more (${hiddenSessionCheckpoints.length})`}
                  </Button>
                </div>

                {isArchiveExpanded ? (
                  <ScrollArea className="mt-2 h-44 pr-2">
                    <div className="space-y-1.5">
                      {hiddenSessionCheckpoints.map(
                        (sessionCheckpoint, hiddenIndex) => (
                          <SessionArchiveItem
                            index={hiddenIndex + VISIBLE_SESSION_ARCHIVE_COUNT}
                            isRestoring={
                              isRestoringSessionId === sessionCheckpoint.id
                            }
                            key={sessionCheckpoint.id}
                            onRestore={handleRestoreSession}
                            sessionCheckpoint={sessionCheckpoint}
                          />
                        )
                      )}
                    </div>
                  </ScrollArea>
                ) : null}
              </div>
            ) : null}
          </>
        )}
      </div>
    </TabsContent>
  );
}
