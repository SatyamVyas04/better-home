export const USER_STORAGE_KEYS = [
  "better-home-widget-settings",
  "better-home-todos",
  "better-home-todo-groups",
  "better-home-todo-sort",
  "better-home-todo-group-by",
  "better-home-todo-collapsed-sections",
  "better-home-todo-filters",
  "better-home-quick-links",
  "better-home-quick-links-previews",
  "better-home-quick-links-sort",
  "mood-calendar-2026-data",
  "mood-calendar-show-numbers",
  "mood-calendar-first-day-of-week",
  "vite-ui-theme",
] as const;

export const STORAGE_AREA_LABELS: Record<
  (typeof USER_STORAGE_KEYS)[number],
  string
> = {
  "better-home-widget-settings": "widgets",
  "better-home-todos": "todos",
  "better-home-todo-groups": "todo groups",
  "better-home-todo-sort": "todo sort",
  "better-home-todo-group-by": "todo grouping",
  "better-home-todo-collapsed-sections": "collapsed todo groups",
  "better-home-todo-filters": "todo filters",
  "better-home-quick-links": "quick links",
  "better-home-quick-links-previews": "quick link previews",
  "better-home-quick-links-sort": "quick links sort",
  "mood-calendar-2026-data": "mood calendar",
  "mood-calendar-show-numbers": "calendar numbers",
  "mood-calendar-first-day-of-week": "calendar first day",
  "vite-ui-theme": "theme",
};

export const SESSION_ACTION_JOURNAL_KEY = "better-home-session-action-journal";
export const SESSION_CHECKPOINTS_KEY = "better-home-session-checkpoints";
export const SESSION_RESTORE_UNDO_KEY = "better-home-session-restore-undo";

export const USER_INTENT_STORAGE_KEYS = [
  "better-home-widget-settings",
  "better-home-todos",
  "better-home-todo-groups",
  "better-home-todo-sort",
  "better-home-todo-group-by",
  "better-home-todo-collapsed-sections",
  "better-home-todo-filters",
  "better-home-quick-links",
  "better-home-quick-links-sort",
  "mood-calendar-2026-data",
  "mood-calendar-show-numbers",
  "mood-calendar-first-day-of-week",
  "vite-ui-theme",
] as const;

export const STORAGE_MIGRATION_KEY = "better-home-storage-migration";
export const CHANGELOG_LAST_SEEN_VERSION_KEY =
  "better-home-changelog-last-seen-version";
export const FEEDBACK_PROMPT_STATE_KEY = "better-home-feedback-prompt-state";
export const FOCUS_TIMER_STORAGE_KEY = "better-home-focus-timer";

export const STORAGE_KEY_PREFIXES = ["better-home-", "mood-calendar-"] as const;

export const BACKUP_STORAGE_KEYS = [
  "better-home-backup-status",
  "better-home-auto-backups",
  "better-home-auto-backup-meta",
  "better-home-backup-file-config",
] as const;

export const KNOWN_APP_STORAGE_KEYS = [
  ...USER_STORAGE_KEYS,
  ...BACKUP_STORAGE_KEYS,
  SESSION_ACTION_JOURNAL_KEY,
  SESSION_CHECKPOINTS_KEY,
  SESSION_RESTORE_UNDO_KEY,
  STORAGE_MIGRATION_KEY,
  CHANGELOG_LAST_SEEN_VERSION_KEY,
  FEEDBACK_PROMPT_STATE_KEY,
  FOCUS_TIMER_STORAGE_KEY,
] as const;

export const CLEARABLE_CACHE_STORAGE_KEYS = [
  "better-home-quick-links-previews",
  "better-home-quick-links-preview-image-data",
  "better-home-quick-links-preview-existing-links-hydration",
] as const;
