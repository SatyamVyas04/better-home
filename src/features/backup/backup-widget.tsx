import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { UnicodeSpinner } from "@/components/ui/unicode-spinner";
import { useLocalStorage } from "@/hooks/use-local-storage";
import {
  type BackupLocationStatus,
  type BackupStatus,
  backupNow,
  createBackup,
  downloadBackup,
  ensureDailyAutoBackup,
  loadBackupFromFilePicker,
  parseBackupFile,
  readBackupLocationStatus,
  restoreBackup,
  selectBackupLocation,
} from "@/lib/backup-utils";
import {
  readSessionCheckpointSummaries,
  readUndoSessionRestoreHint,
  restoreSessionCheckpoint,
  type SessionCheckpointSummary,
  type SessionRestoreUndoHint,
  undoLatestSessionRestore,
} from "@/lib/session-history";
import type { BackupTabKey } from "@/types/backup";
import {
  BACKUP_VISIBLE_STATUS_MIN_SAVING_MS,
  DEFAULT_BACKUP_LOCATION_STATUS,
  DEFAULT_BACKUP_STATUS,
} from "./backup-widget.constants";
import {
  formatHistoryAge,
  getBackupStatusTone,
  getFooterBackupLabel,
  getFooterLoaderName,
  resolveFooterBackupState,
} from "./backup-widget.utils";
import { useVisibleBackupStatus } from "./use-backup-widget-status";

const BackupPanel = lazy(() => import("./backup-panel"));

export function BackupWidget() {
  const [backupStatus] = useLocalStorage<BackupStatus>(
    "better-home-backup-status",
    DEFAULT_BACKUP_STATUS
  );
  const [backupLocationStatus, setBackupLocationStatus] =
    useState<BackupLocationStatus>(DEFAULT_BACKUP_LOCATION_STATUS);
  const [activeBackupTab, setActiveBackupTab] =
    useState<BackupTabKey>("options");
  const [sessionCheckpoints, setSessionCheckpoints] = useState<
    SessionCheckpointSummary[]
  >([]);
  const [isRestoringSessionId, setIsRestoringSessionId] = useState<
    string | null
  >(null);
  const [undoSessionRestoreHint, setUndoSessionRestoreHint] =
    useState<SessionRestoreUndoHint | null>(null);
  const [isUndoingSessionRestore, setIsUndoingSessionRestore] = useState(false);
  const [isSelectingBackupLocation, setIsSelectingBackupLocation] =
    useState(false);
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [isReauthorizing, setIsReauthorizing] = useState(false);
  const restoreFileInputRef = useRef<HTMLInputElement | null>(null);

  const visibleBackupStatus = useVisibleBackupStatus(
    backupStatus,
    BACKUP_VISIBLE_STATUS_MIN_SAVING_MS
  );

  const refreshBackupSurface = useCallback(() => {
    Promise.all([
      readBackupLocationStatus(),
      readSessionCheckpointSummaries(),
      readUndoSessionRestoreHint(),
    ])
      .then(([locationStatus, checkpoints, undoHint]) => {
        setSessionCheckpoints(checkpoints);
        setUndoSessionRestoreHint(undoHint);
        setBackupLocationStatus(locationStatus);

        if (locationStatus.needsReauthorization) {
          setActiveBackupTab("options");
        }
      })
      .catch(() => {
        setSessionCheckpoints([]);
        setUndoSessionRestoreHint(null);
        setBackupLocationStatus(DEFAULT_BACKUP_LOCATION_STATUS);
      });
  }, []);

  useEffect(() => {
    ensureDailyAutoBackup()
      .catch(() => null)
      .finally(() => {
        refreshBackupSurface();
      });
  }, [refreshBackupSurface]);

  useEffect(() => {
    if (backupStatus.state !== "saving") {
      refreshBackupSurface();
    }
  }, [backupStatus.state, refreshBackupSurface]);

  useEffect(() => {
    const handleWindowFocus = () => {
      refreshBackupSurface();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        refreshBackupSurface();
      }
    };

    window.addEventListener("focus", handleWindowFocus);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("focus", handleWindowFocus);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [refreshBackupSurface]);

  const handleSelectBackupLocation = async () => {
    setIsSelectingBackupLocation(true);

    const selected = await selectBackupLocation();
    if (selected) {
      setActiveBackupTab("history");
    }

    await refreshBackupSurface();
    setIsSelectingBackupLocation(false);
  };

  const handleReauthorize = async () => {
    setIsReauthorizing(true);

    const selected = await selectBackupLocation();
    if (selected) {
      setActiveBackupTab("history");
    }

    await refreshBackupSurface();
    setIsReauthorizing(false);
  };

  const handleSaveNow = async () => {
    setIsBackingUp(true);

    if (isBackupLocationReady) {
      await backupNow();
    } else {
      const backupPayload = await createBackup();
      downloadBackup(backupPayload);
    }

    await refreshBackupSurface();
    setIsBackingUp(false);
  };

  const handleRestoreFileClick = () => {
    if (!("showOpenFilePicker" in window)) {
      restoreFileInputRef.current?.click();
      return;
    }

    loadBackupFromFilePicker()
      .then((backupPayload) => {
        if (!backupPayload) {
          return;
        }

        return restoreBackup(backupPayload).then(() => {
          window.location.reload();
        });
      })
      .catch(() => null);
  };

  const handleUploadBackup = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    parseBackupFile(file, (backupPayload) => {
      restoreBackup(backupPayload)
        .then(() => {
          window.location.reload();
        })
        .catch(() => null);
    });

    event.target.value = "";
  };

  const handleRestoreSession = async (sessionCheckpointId: string) => {
    setIsRestoringSessionId(sessionCheckpointId);
    const restored = await restoreSessionCheckpoint(sessionCheckpointId);
    setIsRestoringSessionId(null);

    if (restored) {
      window.location.reload();
    }
  };

  const handleUndoSessionRestore = async () => {
    setIsUndoingSessionRestore(true);
    const restored = await undoLatestSessionRestore();
    setIsUndoingSessionRestore(false);

    if (restored) {
      window.location.reload();
    }
  };

  const isBackupLocationReady =
    backupLocationStatus.configured &&
    !backupLocationStatus.needsReauthorization;
  const resolvedBackupState = resolveFooterBackupState(
    visibleBackupStatus,
    isBackupLocationReady
  );
  const footerLoaderName = getFooterLoaderName(
    resolvedBackupState,
    isBackupLocationReady
  );

  const backupStatusTone = getBackupStatusTone(
    resolvedBackupState,
    isBackupLocationReady
  );
  const backupDisplayText = getFooterBackupLabel(
    { ...visibleBackupStatus, state: resolvedBackupState },
    isBackupLocationReady
  );
  const lastSuccessfulWriteAge = backupLocationStatus.lastSuccessfulWriteAt
    ? formatHistoryAge(backupLocationStatus.lastSuccessfulWriteAt)
    : "never";
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          className="flex h-auto w-auto min-w-0 items-center justify-start gap-1 border border-border px-1 py-0.5"
          size="sm"
          type="button"
          variant="ghost"
        >
          <span
            aria-hidden="true"
            className={`inline-flex w-8 shrink-0 items-center justify-start py-1 text-center text-[14px] tabular-nums leading-none ${backupStatusTone}`}
          >
            <UnicodeSpinner name={footerLoaderName} />
          </span>
          <span className="min-w-[7ch] py-0.5 text-left font-semibold text-[11px]">
            {backupDisplayText}
          </span>
        </Button>
      </PopoverTrigger>

      <PopoverContent align="end" className="w-[24rem]" side="top">
        <Suspense fallback={null}>
          <BackupPanel
            activeTab={activeBackupTab}
            history={{
              handleRestoreSession: (sessionCheckpointId) => {
                handleRestoreSession(sessionCheckpointId).catch(() => null);
              },
              handleUndoSessionRestore: () => {
                handleUndoSessionRestore().catch(() => null);
              },
              isRestoringSessionId,
              isUndoingSessionRestore,
              sessionCheckpoints,
              undoSessionRestoreHint,
            }}
            onTabChange={setActiveBackupTab}
            setup={{
              backupLocationStatus,
              handleReauthorize: () => {
                handleReauthorize().catch(() => null);
              },
              handleRestoreFileClick,
              handleSaveNow: () => {
                handleSaveNow().catch(() => null);
              },
              handleSelectBackupLocation: () => {
                handleSelectBackupLocation().catch(() => null);
              },
              handleUploadBackup,
              isBackingUp,
              isBackupLocationReady,
              isReauthorizing,
              isSelectingBackupLocation,
              lastSuccessfulWriteAge,
              restoreFileInputRef,
            }}
          />
        </Suspense>
      </PopoverContent>
    </Popover>
  );
}
