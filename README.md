<div align="center">

# better-home

[![Chrome Web Store](https://img.shields.io/badge/Chrome%20Web%20Store-5.0%20·%20better--home-4285F4?style=flat-square&logo=googlechrome&logoColor=white)](https://chromewebstore.google.com/detail/better-home/mfjbpiocndfighipkbgoepkikcjkfldi)

https://github.com/user-attachments/assets/39b9ee4d-2ef4-41a9-99c7-2e432873db2d

[![Version](https://img.shields.io/badge/version-2.3.0-blue?style=flat-square)](https://github.com/SatyamVyas04/better-home/releases)
[![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![WXT](https://img.shields.io/badge/WXT-0.21-FF5A54?style=flat-square&logo=wxt&logoColor=white)](https://wxt.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.0-38B2AC?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Bun](https://img.shields.io/badge/Bun-Package%20Manager-FBF0DF?style=flat-square&logo=bun&logoColor=black)](https://bun.sh)

**A minimal, delightful new-tab replacement for Chromium-based browsers.  
Tasks · Quick Links · Mood Calendar · Focus Timer · Quotes - everything you need, nothing you don't.**

</div>

---

## Table of Contents

- [Features](#features)
- [Installation](#installation)
  - [Chrome Web Store](#chrome-web-store-recommended)
  - [Prerequisites](#prerequisites)
  - [From Source](#from-source-development)
  - [Compatible Browsers](#compatible-browsers)
    - [Chrome](#chrome)
    - [Edge](#edge)
    - [Brave](#brave)
  - [Development Mode](#development-mode)
- [Customization Notes](#customization-notes)
- [Troubleshooting](#troubleshooting)
- [Tech Stack](#tech-stack)
- [Contributing](#contributing)
- [License](#license)
- [Author](#author)

---

## Features

| Widget | Description |
|--------|-------------|
| **Tasks** | A lightweight to-do list with groups, starring, sorting, filters, and hold-to-delete — remembered across sessions. Add, check-off, and delete tasks in a snap. |
| **Quick Links** | One-click bookmarks with auto-fetched favicons and rich link previews. Save your most-visited sites, import your browser bookmarks, and jump to them instantly with drag-and-drop ordering. |
| **Mood Calendar** | Track how you feel every day with a beautiful, color-coded calendar. Supports quadrimester and full-year views with smooth Motion animations, optional day-number toggle, and inline notes. |
| **Focus Timer** | A quiet pomodoro-style timer in the footer — set 25:00 or your own minutes, press play, and focus. |
| **Quotes** | Rotating quotes in the footer to start the tab on a good note. |
| **Responsive Layout** | Works seamlessly from ultrawide monitors to small laptops. |
| **Customizable** | Enable or disable any widget via the extension popup - make it *your* home. |
| **Undo / Redo + Session Restore** | Local changes save instantly. Use `Ctrl+Z` / `Ctrl+Shift+Z` for in-session undo/redo, then restore a whole previous editing session from history after reopening a new tab. |
| **Backup & Restore** | Keep manual JSON exports/restores, plus daily file backups and opportunistic file sync on page leave when changes were made. |
| **Privacy-first** | No accounts, no ads, no tracking, no analytics. Your data stays in your browser's local storage; the only network requests are favicon/preview fetches for links you add yourself. |

---

## Installation

### Chrome Web Store (Recommended)

The fastest way to make better-home your new tab — one click, auto-updates:

**[Install better-home from the Chrome Web Store](https://chromewebstore.google.com/detail/better-home/mfjbpiocndfighipkbgoepkikcjkfldi)**

Works in Chrome, Edge, Brave, and other Chromium-based browsers.

### Prerequisites

This project uses **[Bun](https://bun.sh)** as the package manager. If you don't have it installed:

**macOS / Linux / WSL:**
```bash
curl -fsSL https://bun.sh/install | bash
```

**Windows (PowerShell):**
```powershell
powershell -c "irm bun.sh/install.ps1 | iex"
```

**Or via npm (if you already have Node.js):**
```bash
npm install -g bun
```

> [!TIP]
> After installation, restart your terminal and verify with `bun --version`.

### From Source (Development)

```bash
# 1. Clone the repository
git clone https://github.com/SatyamVyas04/better-home.git
cd better-home

# 2. Install dependencies (runs 'wxt prepare' automatically via postinstall)
bun install

# 3. Build the extension
bun run build
```

> [!NOTE]
> Production builds are bundled to the `dist/chrome-mv3/` directory (or `dist/chrome-mv3-dev/` during development).

### Compatible Browsers

This extension is compatible with Chromium-based browsers, including Chrome, Edge, and Brave. Follow the steps below for your browser.

#### Chrome

1. Navigate to `chrome://extensions`
2. Enable **Developer mode** (toggle in the top-right corner)
3. Click **Load unpacked**
4. Select the `dist/chrome-mv3` folder (or `dist/chrome-mv3-dev` if developing)
5. Open a **new tab** - welcome home!

#### Edge

1. Navigate to `edge://extensions`
2. Enable **Developer mode** (toggle in the bottom-left corner)
3. Click **Load unpacked**
4. Select the `dist/chrome-mv3` folder
5. Open a **new tab** - welcome home!

#### Brave

1. Navigate to `brave://extensions`
2. Enable **Developer mode** (toggle in the top-right corner)
3. Click **Load unpacked**
4. Select the `dist/chrome-mv3` folder
5. Open a **new tab** - welcome home!

### Customization Notes

- **Chrome/Brave Warning:** When you first open a new tab after installing, Chrome/Brave may display a warning about the changed new tab appearance. Select **"Keep it"** as this is the intended behavior for the extension.

### Development Mode

Spin up a local dev server with hot reload:

```bash
bun run dev
```

WXT builds the extension in development mode with active source maps and hot reloading. Load the generated `dist/chrome-mv3-dev` folder as an unpacked extension once, and changes to components, styles, or entrypoints will reload seamlessly.

---

## Troubleshooting

Below are common issues you might encounter while developing with **WXT + React + TypeScript** - and how to fix them.

<details>
<summary><strong>"Cannot find module" or path alias errors</strong></summary>

This usually means `@/` path aliases aren't resolving correctly, or WXT's generated types are stale.

**Fix:**
1. Ensure `vite.config.ts` contains the alias:
   ```ts
   resolve: {
     alias: {
       "@": path.resolve(__dirname, "./src"),
     },
   },
   ```
2. Confirm `tsconfig.json` mirrors the alias:
   ```json
   "paths": {
     "@/*": ["./src/*"]
   }
   ```
3. Regenerate WXT types and restart: `bunx wxt prepare`, then `bun run dev`.

</details>

<details>
<summary><strong>TypeScript build errors (tsc)</strong></summary>

If `bun run build` fails with type errors:

```bash
# Run type-check only to see all issues
bunx tsc --noEmit
```

- Check for missing types - install `@types/...` packages as needed.
- Ensure `strict` mode settings in `tsconfig.json` match your code expectations.

</details>

<details>
<summary><strong>WXT dev reload not working / stale cache</strong></summary>

WXT serves the dev extension from `dist/chrome-mv3-dev`. If edits don't reflect:

1. Reload the extension at `chrome://extensions` (refresh icon on the better-home card)
2. Clear WXT's generated cache and restart:

```bash
rm -rf .wxt dist/chrome-mv3-dev
bun run dev
```

If issues persist, delete `node_modules` entirely and reinstall:

```bash
rm -rf node_modules bun.lock
bun install
```

</details>

<details>
<summary><strong>Motion / Framer-motion import errors</strong></summary>

This project uses `motion` (v15). If you see bundler errors about missing exports:

```bash
# Remove conflicting packages and reinstall motion
bun remove framer-motion
bun add motion@15
```

Then verify imports use:
```ts
import { motion, AnimatePresence } from "motion/react";
```

</details>

<details>
<summary><strong>Extension not updating after changes</strong></summary>

Chrome aggressively caches unpacked extensions.

**Steps:**
1. Go to `chrome://extensions`
2. Click the **refresh** icon on the better-home card
3. Open a fresh new tab

> [!TIP]
> During active development, keep DevTools open on the new-tab page - it sometimes forces a reload.

</details>

<details>
<summary><strong>Bun command not found after installation</strong></summary>

Your shell may not have reloaded the PATH.

**Fix:**
1. Close and reopen your terminal completely.
2. If still not working, manually add Bun to your PATH:
   - **macOS/Linux:** Add `export BUN_INSTALL="$HOME/.bun"` and `export PATH="$BUN_INSTALL/bin:$PATH"` to your `~/.bashrc` or `~/.zshrc`.
   - **Windows:** Ensure `%USERPROFILE%\.bun\bin` is in your system PATH.
3. Verify with `bun --version`.

</details>

<details>
<summary><strong>WXT dev server port already in use</strong></summary>

Another process is using WXT's dev server port (3000 by default). WXT automatically picks the next available port and prints it in the terminal — load the `dist/chrome-mv3-dev` folder it points to. To free the port on Linux/macOS:

```bash
lsof -ti:3000 | xargs kill -9
```

</details>

<details>
<summary><strong>New tab shows blank page or old content</strong></summary>

This can happen when the extension files are outdated or corrupted.

**Fix:**
1. Rebuild the project: `bun run build`
2. Go to `chrome://extensions`
3. Remove the existing better-home extension
4. Re-load it by clicking **Load unpacked** and selecting the fresh `dist/chrome-mv3` folder
5. Hard-refresh any open new-tab pages with `Ctrl+Shift+R` (or `Cmd+Shift+R` on macOS)

</details>

<details>
<summary><strong>Data not persisting between sessions</strong></summary>

Your tasks, links, calendar, and settings are stored in the browser's extension storage (`chrome.storage.local`, mirrored locally for instant load) under keys prefixed with `better-home-` (calendar: `mood-calendar-`).

**Possible causes:**
- Running the extension in Incognito/Private mode (storage is cleared on close)
- The extension was removed and reinstalled (browsers clear extension storage on uninstall)

**Fix:**
- Ensure you're not in Incognito/Private mode
- Use the **Backup** widget in the new-tab footer to choose a backup folder, save a JSON backup, or load one on a new device

</details>

---

## Tech Stack

| Technology | Purpose |
|------------|---------|
| [WXT](https://wxt.dev) | Next-Gen Web Extension Framework & Manifest V3 bundler |
| [React 19](https://react.dev) | UI Framework |
| [TypeScript 7](https://www.typescriptlang.org) | Type safety |
| [Vite 8](https://vite.dev) | Lightning-fast bundler (via WXT) |
| [Tailwind CSS 4](https://tailwindcss.com) | Utility-first styling |
| [shadcn/ui](https://ui.shadcn.com) | Accessible, beautiful components |
| [Motion](https://motion.dev) | Smooth animations |
| [@dnd-kit](https://dndkit.com) | 2D accessible drag-and-drop toolkit |
| [Tabler Icons](https://tabler.io/icons) | Crisp iconography |
| [Bun](https://bun.sh) | Ultra-fast package manager & runtime |
| [Biome](https://biomejs.dev) | Linting & formatting (via Ultracite preset) |

---

## Contributing

Contributions, issues, and feature requests are welcome!

1. **Fork** this repository
2. **Create** a feature branch: `git checkout -b feat/amazing-feature`
3. **Commit** your changes: `git commit -m "feat: add amazing feature"`
4. **Push** to your branch: `git push origin feat/amazing-feature`
5. **Open** a Pull Request

> [!NOTE]
> Please run `bun run lint` and `bun run build` to verify checks before submitting a PR.

---

## License

This project is licensed under the **MIT License** - see the [LICENSE](./LICENSE) file for details.

---

## Author

**Satyam Vyas** · [LinkedIn](https://www.linkedin.com/in/satyam-vyas/) · [GitHub](https://github.com/SatyamVyas04) · [X](https://x.com/SatyamVyas04)
