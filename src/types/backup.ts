import type * as React from "react";
import type { BackupLocationStatus } from "@/lib/backup-utils";
import type {
  SessionCheckpointSummary,
  SessionRestoreUndoHint,
} from "@/lib/session-history";

export type BackupTabKey = "options" | "history";

export interface SetupTabContentProps {
  backupLocationStatus: BackupLocationStatus;
  handleReauthorize?: () => void;
  handleRestoreFileClick: () => void;
  handleSaveNow: () => void;
  handleSelectBackupLocation: () => void;
  handleUploadBackup: (event: React.ChangeEvent<HTMLInputElement>) => void;
  isBackingUp: boolean;
  isBackupLocationReady: boolean;
  isReauthorizing?: boolean;
  isSelectingBackupLocation: boolean;
  lastSuccessfulWriteAge: string;
  restoreFileInputRef: React.RefObject<HTMLInputElement | null>;
}

export interface SessionArchiveItemProps {
  index: number;
  isRestoring: boolean;
  onRestore: (sessionCheckpointId: string) => void;
  sessionCheckpoint: SessionCheckpointSummary;
}

export interface HistoryTabContentProps {
  handleRestoreSession: (sessionCheckpointId: string) => void;
  handleUndoSessionRestore: () => void;
  isRestoringSessionId: string | null;
  isUndoingSessionRestore: boolean;
  sessionCheckpoints: SessionCheckpointSummary[];
  undoSessionRestoreHint: SessionRestoreUndoHint | null;
}

export interface BackupPanelProps {
  activeTab: BackupTabKey;
  history: HistoryTabContentProps;
  onTabChange: (tab: BackupTabKey) => void;
  setup: SetupTabContentProps;
}
