# SteelTab

Chrome Manifest V3 extension that replaces the new tab page.

## Structure

- `manifest.json` — MV3 manifest, permissions: bookmarks, favicon, storage
- `newtab.html` — entry point, loaded as chrome_url_overrides newtab
- `newtab.css` — styles with light/dark mode support via prefers-color-scheme and dark-bg class
- `newtab.js` — reads bookmarks bar (node ID "1"), renders shortcuts, color picker logic

## Key details

- Bookmarks bar is always chrome.bookmarks node ID "1"
- Favicons: Chrome's `/_favicon/` API at 128px, falls back to Google's s2 favicon service if Chrome returns 16x16
- Color presets sourced from Chromium's `selected_colors_info.h`
- User color stored in `chrome.storage.local` key `bgColor`
- `body.dark-bg` class toggles light-on-dark styling when a dark color is selected
- `body[data-bg]` + `--bg` CSS variable overrides the default system color
- Chrome blocks extensions from loading `chrome://theme/colors.css` — no way to auto-detect theme color
