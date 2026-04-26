# GoRunner — In-Browser Go Playground 🚀

Run Go code instantly while browsing — no tab switching, no setup.

## What it does
- **Sidebar editor** for writing and running Go snippets
- **▶ Run buttons** auto-injected next to Go snippets on any webpage
- **Instant output** — stdout, stderr, and execution time
- **Snippet history** — last 20 runs, click to reload

## Quick Start (Demo)

### 1. Install dependencies
```bash
npm install
```

### 2. Build extension files
```bash
npm run build
```

### 3. Run in Firefox (optional)
```bash
npm run run:firefox
```

### 4. Load in Chrome
1. Open `chrome://extensions`
2. Toggle **Developer Mode** (top right)
3. Click **"Load unpacked"**
4. Select the `dist/` folder

### 5. Load in Firefox (manual)
1. Open `about:debugging#/runtime/this-firefox`
2. Click **"Load Temporary Add-on"**
3. Select `dist/manifest.json`

### 6. Use it
- Click the GoRunner icon in your toolbar → sidebar opens
- Write Go code → hit **Run** (or Cmd/Ctrl + Enter)
- Browse any Go tutorial/docs page → look for **▶ Run in GoRunner** buttons on code blocks

## Architecture

```
gorunner-extension/
├── src/                   # Source files (edit here)
│   ├── manifest.json
│   ├── background.js
│   ├── content.js
│   ├── content.css
│   ├── sidebar.html
│   ├── sidebar.js
│   ├── sidebar.css
│   └── api.js
├── dist/                  # Built output (load this folder in browser)
└── scripts/build.mjs      # Copies src/ to dist/
```

## Notes
- Edit files in `src/`, then run `npm run build` to regenerate `dist/`.
- No app server is required for browser extensions.
- `background.js` is the extension entry point (service worker), declared in `manifest.json`.

## Execution
Uses the **official Go Playground API** (`play.golang.org/compile`) for MVP.
No server required. Swap in your own Docker backend later for full control.

## Roadmap
- [ ] Custom execution backend (Docker + sandboxing)
- [ ] AI error explanations (Claude API)
- [ ] Multi-file support
- [ ] Share snippets via URL
- [ ] Firefox sidebar (native `browser.sidebarAction`)
