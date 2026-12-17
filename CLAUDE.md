# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Stack

Plain HTML/CSS/JS — no build tools, no frameworks, no package manager. Open directly in a browser.

```bash
open index.html
```

## Architecture

This is a single-page application (SPA) simulating a desktop OS. There is only one HTML file.

### File roles
- `index.html` — the entire application: desktop, icons, window content templates, welcome dialog, taskbar.
- `css/win95.css` — all styles. Single stylesheet.
- `js/win95.js` — single IIFE, all logic inside `DOMContentLoaded`.
- `references/` — local image assets (wallpaper, reference photos).
- `archive/` — retired content kept for later, not loaded by the page (e.g. `analytics-case-study.js`, with restore steps at the top).

### Window content
Each section's content lives in a `<template>` tag in `index.html`:
- `#tpl-about`, `#tpl-projects`, `#tpl-experience`, `#tpl-contact`

When a window opens, the template's `innerHTML` is cloned into a dynamically created `.spa-window` DOM element and appended to `#desktop-windows`.

### Window Manager (js/win95.js)
The window manager maintains a `windows` object keyed by window ID (`about`, `projects`, `experience`, `contact`). Each entry holds `{ el, minimized }`.

Key functions:
- `openWindow(id)` — creates window from template, applies its size class, centres it (24px cascade per visible window), adds taskbar button. If already open: restores or focuses.
- `closeWindow(id)` — removes DOM element and taskbar button.
- `minimizeWindow(id)` / `restoreWindow(id)` — toggles `display: none`.
- `focusWindow(id)` — increments `highestZ` and assigns to window's `z-index`.
- `updateTaskbarActive()` — finds the topmost non-minimized window and marks its taskbar button `.active`.

Window configs (title, icon, label, `size`) are defined in the `configs` object at the top of the window manager section.

Windows have fixed sizes: no resizing and no maximize. The maximize button is still drawn in every title bar for the XP look, but it is decorative and does nothing (don't add a handler). Every window uses one size class, set from `cfg.size` as `.win-s|m|l|xl`, with values from the `--win-*` variables:
- Small `s` — 480 wide, height fits content: Contact
- Medium `m` — 600 × 480: Notepad, Media Player, Paint
- Large `l` — 720 wide, height fits content up to 600, then the body scrolls: About Me, Projects, Experience
- Extra large `xl` — 800 × 600: photos, case studies
- Only exception: the Calculator (`width: 224`, height fits content).
On short screens `.spa-window`'s `max-height: calc(100vh - 60px)` wins and the body scrolls. Case-study slides should fit an `xl` window squeezed to 590px tall (a 1366×650 screen) without scrolling; text-heavy slides with an image may scroll.

Case-study images (`references/web/cases/pic-N-case-M.jpg`, exported 1600 wide on the `#9FBDD8` blue, content ~70–75% of the frame) use two layouts, from the Torre case studies:
- Squarer (1600 × 1260): side by side with the text, in a `.cs-split` row (stacks on phones). The image box is `align-self:flex-start` so a tall text column never crops it.
- Horizontal (1600 × 850): full width below the text.
- Each image can have a 2x file (`pic-N-case-M@2x.jpg`, 3200 wide) named in `data-full`; the lightbox loads it. Without one, the lightbox caps the image at its natural width ÷ devicePixelRatio so it never looks blurry.
- Every case-study `<img>` carries its real `width`/`height` attributes, so its frame keeps the image's shape while it loads, with the XP loader centred in it. Add them for new images.
- Clicking any case-study image opens it big in `#lightbox`: an XP window over the page on desktop, full screen on phones (with its own history entry, so back closes only the image). Escape or a click outside also closes it; arrow keys don't change slides while it's open.
- `.cs-slide-panel` uses `margin-right:-8px; padding-right:8px`, so its scrollbar sits at the window edge with an 8px gap to the text, matching the left side.

### CSS layers (z-index)
| Layer | z-index |
|---|---|
| `.desktop-icons` | 10 |
| `#desktop-windows` container | 50 |
| Windows (start at) | 100+ |
| `.taskbar` | 1000 |
| `.dialog-overlay` | 2000 |

`#desktop-windows` is `position: fixed; inset: 0 0 30px 0; pointer-events: none`. Windows inside are `position: absolute; pointer-events: all; overflow: hidden` (no `resize`).

### CSS design system (Windows XP Luna theme)
Custom properties in `:root`:
- `--xp-desktop` `#236bcc` — body background color (behind wallpaper)
- `--xp-border` / `--xp-navy` `#0a246a` — window outlines and headings
- `--xp-highlight` `#316ac5` — hover/active accent
- `--xp-grey` `#d4d0c8` — classic XP control grey (scrollbar track, image placeholders, loader)

Whites — every light colour must come from this list (no new white hex values):
- `--xp-paper` `#f6f5f0` — flat light surfaces: panels, Start menu, Notepad, Calculator display, metric cards (never pure white)
- `--xp-window-bg` `#ece9d8` — XP cream: window interiors, tool tags
- `--xp-white` `#ffffff` — only text on blue and 3D highlight lines, never a background
- `--xp-tint` `#dce8fb` — light blue for hovered/selected items
- `--xp-bevel-light` `#f0ede4` — light top of raised controls' gradients
- `--xp-white-subtle` / `--xp-white-strong` — translucent white over blue (0.25 / 0.8)

Type scale — every text size must come from this list (no literal px font sizes; emoji/icon sizes are the only exception):
- `--fs-body` 12px — all body text (incl. dates, metric labels) and XP chrome (buttons, taskbar, icon labels, title bars, status bars, dialogs)
- `--fs-heading` 14px — section headings (h3), Start menu items, Start button, and Notepad's text (exception: monospace renders small, since Macs fall back to Courier New, so monospace text goes one step up)
- `--fs-slide` 16px — case-study slide titles, Start menu header
- `--fs-window-heading` 18px — window headings (h1), Calculator display
- `--fs-display` 30px — big impact numbers on case-study slides

Line heights — every line-height must come from this list (no literal values, including inline styles in `js/win95.js`):
- `--lh-body` 1.5 — all multi-line reading text: paragraphs, list items (`li`), dialog text, photo captions, Notepad, metric labels
- `--lh-tight` 1.25 — headings (h1/h2/h3, slide titles), desktop icon labels, and the page default on `body` for one-line chrome (title bars, menus, taskbar, status bars)
- `--lh-heading` 1.35 — headings that often wrap to two lines: the project card titles (14px text at 1.25 sat tighter than the 12px body text below)
- `--lh-none` 1 — single-line controls (case-study nav buttons, Media Player buttons, Start menu emoji) and the big `--fs-display` numbers
- Form controls (`button`, `input`, `select`, `textarea`) don't inherit line-height in browsers, so the reset sets them to `--lh-tight` explicitly.
- Only exception: `.icon-glyph` uses `line-height: 36px` to match the 36px image icons (an icon size, not type).

`styleguide.html` documents this whole system (colours, type scale, line heights, components) and reads every value live from the CSS variables. Keep it in sync when adding components.

Desktop icons are 76px wide so no label wraps past 2 lines at 12px; rows are `--icon-row` 94px.

Wallpaper: `body::before { background: url('../references/mj.webp') center / cover no-repeat }` (the Michael Jordan photo).

### Desktop icons
Icons are `<div class="desktop-icon" data-window="[id]">` — `div`, not `<a>`. Navigation is handled entirely by JS via `dblclick` (or Enter/Space). Icons are not draggable: they sit in three `.icon-group` containers (apps, photos, portfolio) laid out by CSS grid, filling top-to-bottom and wrapping into extra columns on short screens. Order in the HTML = order on screen.

Some icons open a message box instead of a window (`openFromIcon` → `showMessageBox(title, heading, message, iconSrc)`), from the desktop and the phone Start menu alike. Every box has a bold line and a normal line:
- Recycle Bin (🗑️): **I think you got it wrong.** / There is no trash in this portfolio.
- Age of Empires II (its own icon): **Have you finished your homework?** / You can conquer the world after dinner.
- MSN Messenger (its own icon): **Finish your homework first.** / Your friends will still be online later.

### Start menu
`#start-menu` (toggled with the `hidden` attribute) holds shortcuts to About Me, Projects, Experience and Contact: `.start-menu-item[data-window]` buttons that call `openWindow`. Closes on outside click or Escape.

### Phone mode
Phones and upright tablets under 820px wide, plus phones held sideways: `(max-width: 819px), (max-height: 499px) and (pointer: coarse)`. The same query lives in two places, the `@media` block at the end of `css/win95.css` and `phoneQuery` in `js/win95.js`; keep them identical. **The desktop must not change**: every phone rule goes inside that block (or behind `isPhone()`).

Phone rules (agreed with the owner, keep them):
1. **No maximize or minimize on phones.** Title bars show only the close button.
2. **One window at a time.** Opening a window closes the current one. Back history (`history.state = { win, depth }`, no state = home screen):
   - From the Start menu, a window *replaces* the current one, so back returns to the home screen.
   - A case study opened from Projects goes one step *deeper*, so back (or X) returns to Projects. Opening something from the Start menu while in a case study rewinds to the first entry first (`pendingOpen`).
   - The X always goes through `history.back()`, so X and the back gesture do the same thing.
3. **The taskbar shows the full tray**: "📍 Valencia, Spain" and the clock. Taskbar window buttons are hidden (only one window exists).
4. **The Calculator doesn't go full screen.** It keeps its real size, floating in the middle. Every other window is full screen above the taskbar and can't be moved.
5. **Paint and My Pictures are image viewers with Prev/Next buttons**, dots and swipe, like the case studies (`initGallery`). Paint has the same buttons on desktop and starts on a random drawing.

Also on phones:
- Home screen is the wallpaper and the taskbar. Desktop icons are hidden.
- The Start menu (closed by default, 80% wide up to 360px, 44px rows) is the way into everything: the 4 main items, a divider, then `.phone-only` items A–Z: Age of Empires II, Calculator, Media Player, MSN Messenger, Notepad, Paint, Pictures, Recycle Bin. Photos aren't listed individually: **Pictures** opens a phone-only viewer (`configs.pictures`) with every photo, A–Z.
- Content stacks into one column (`.project-grid`, `.about-three-col`, case-study `.cs-split` rows, Media Player playlist under the visualiser). Case-study slides scroll inside a pinned title/nav, and swiping left/right changes slide.
- `.phone-only` / `.desktop-only` show or hide markup per mode (e.g. the welcome dialog says "Double-click…" on desktop and "Tap Start…" on phones).

### Welcome dialog
`#welcome-dialog` starts with class `hidden`. JS removes it on load only if `sessionStorage` key `welcome-seen` is absent. Set on close, cleared when the browser session ends.
