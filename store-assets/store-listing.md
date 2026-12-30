# Chrome Web Store listing — better-home v2.3.0

Copy-paste ready for the Developer Dashboard. Upload with the new screenshots
(`screenshot-*.png`, 1280×800) and promo tile (`promo-tile-440x280.png`).

## Summary (132 chars max, 107 used)

A minimal, delightful new-tab replacement with tasks, quick links, mood calendar, focus timer, and quotes.

## Detailed description

Transform every new tab into a calm, focused home base. better-home is a lightweight, privacy-first Chrome extension that replaces your default new tab with a clean, customizable dashboard — everything you need, nothing you don't.

WHAT YOU GET

1. Tasks
A simple, elegant to-do list with groups, starring, sorting, and filters. Add tasks, check them off, hold to delete, and undo with Ctrl+Z. Everything persists across sessions, inside your browser.

2. Quick Links
Your favorite sites, one click away. Add custom links with automatically resolved favicons and rich previews, import your browser bookmarks, and reorder with drag-and-drop.

3. Mood Calendar
Track how you feel every day with a beautiful color-coded calendar.
- Quadrimester and full-year layouts
- Optional day numbers and Monday/Sunday week start
- Daily work log and journal notes
- Hold-to-clear, with undo

4. Focus Timer
A quiet pomodoro-style timer in the footer. Pick 15, 25, or 45 minutes (or set your own), press play, and focus.

5. Quotes
A rotating quote in the footer to start each tab on a good note.

CUSTOMIZE YOUR WAY
Control everything from the extension popup:
- Enable or disable tasks, quick links, mood calendar, and quotes
- 7 themes and 8 fonts, light/dark mode
- Backup to a local folder or JSON file, and restore on any device

PRIVACY FIRST
- No accounts, no ads, no tracking scripts, no analytics
- Your data is stored in your browser's local extension storage on your device
- The only network requests are favicon and preview-metadata fetches for links you explicitly add (better-home runs no server and never touches your browsing history; it has no content scripts)

PERFECT FOR
- Students managing assignments and study flow
- Professionals organizing daily priorities
- Anyone tracking emotional well-being
- Minimalists who want a clean, distraction-free tab
- Power users who value customization and ownership

WHY BETTER HOME
Most new-tab extensions are bloated with unnecessary widgets, ads, or vague data practices. better-home gives you exactly what you need and nothing you don't. Fast, focused, free, and open source.

SUPPORT AND CONTRIBUTING
Better Home is actively maintained and open source. Report issues or contribute at: https://github.com/SatyamVyas04/better-home

No subscriptions. No accounts. No nonsense. Just a better home for your browser.
Made with care by @SatyamVyas04

## Permission justifications (Developer Dashboard fields)

- **storage**: Saves your tasks, quick links, calendar entries, themes, and settings locally in the browser so they persist between tabs and sessions. No data leaves your device.
- **bookmarks**: Used only when you click "Import bookmarks" in Quick Links — reads your bookmark tree once to let you pick sites to add. Never read in the background.
- **host_permissions (http/https)**: When you add a Quick Link, better-home fetches that URL's favicon and preview metadata (title/description/image) and resolves embeds for services like YouTube, X, and GitHub, so your links look right. Requests happen only for URLs you explicitly add; the extension injects no content scripts and cannot read pages you visit.

## What's new in v2.3.0

- New Focus Timer widget (15/25/45 min presets, custom time, breaks)
- Built on WXT — faster startup and a slimmer build (~663 KB, half the previous size)
- Richer Quick Links previews and one-click bookmark import
- Polished first-run experience, empty states, and reduced-motion support
- Backup upgrades: local folder backups with session restore

## Screenshot captions (upload order)

1. `screenshot-1-dashboard.png` — Your whole day at a glance: tasks, mood calendar, quick links, and a quote.
2. `screenshot-2-calendar-mood.png` — Log your day in seconds: mood, work log, and journal.
3. `screenshot-3-focus-timer.png` — A quiet focus timer, right in the footer.
4. `screenshot-4-backup.png` — Your data stays yours: local folder backups and restore.
Promo tile: `promo-tile-440x280.png`
