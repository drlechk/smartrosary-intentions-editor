# SmartRosary Intentions Editor

> [!NOTE]
> The [Intentions Editor is now built into the SmartRosary Dashboard](https://drlechk.github.io/smartrosary-dashboard/#intentionsEditorTitle). Open **Intentions** to find it directly below the Intentions Scheduler. The editor uses the dashboard’s Bluetooth connection. The standalone version remains available.

Browser-only editor for SmartRosary intention NVS partition binaries. It runs
directly from `index.html` in Chrome with no backend.

[Open website](https://drlechk.github.io/smartrosary-intentions-editor/)

<a href="https://buymeacoffee.com/drlechk"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy me a coffee" width="180"></a>

The interface accepts `?lang=de`, `en`, `es`, `fr`, `pl` and `pt`. All six languages have local hyphenation patterns. The line-break button balances measured Montserrat text against the display. On connection the Waveshare 1.8 hardware ID selects the portrait or landscape frame and a constant 236-unit description width with a small inset. Other profiles and disconnected sessions use round geometry. Switching profiles does not reflow an entry automatically. Existing line breaks are kept. At zero strength only oversized tokens may be split. Regenerate from the original after changing the slider or language, or undo to restore the original before editing. The full edited text, including suggested line breaks and scrollable lines, is used for JSON, NVS and BLE. The browser approximates the LVGL font metrics. The chosen interface does not translate saved intention text. Connection and file feedback appear after the planner.

The overview spans the workspace. Entries and Editor open when a device connects and collapse on disconnect. Both panels remain available offline via their headings, a preset, an imported file or Add Entry.

The planner shows title, start date, mystery set and part in columns on larger screens. On mobile, each entry uses the available width. Use the menu to jump between sections.

The Smart Rosary logo opens the [product home page](https://drlechk.github.io/smartrosary/). The connection button switches between Connect and Disconnect according to the Bluetooth session. Refresh remains a separate action.

## What It Does

- imports existing intention partition binaries and `intentions.json`
- decodes and edits intention entries in-browser
- exports compatible `.bin` files
- exports editable `intentions.json`
- loads built-in intention presets generated from `../smartrosary-intentions`
- uploads and downloads intention records over BLE without flashing the full NVS partition on current firmware
- generates published intention binaries from `../smartrosary-intentions`

Presets append after the installed slots. Accept the optional month and year mapping, set the mysteries and decades, then upload. A full device or unsupported firmware blocks the package.

For manual edits only, BLE upload falls back to the legacy full-NVS partition transfer only when the
current firmware lacks the safer intention-entry record characteristic, and only
after warning that already stored intentions will be overwritten and that a
firmware update prevents the risk.

## Run

Open `index.html` directly in Chrome.

## Generate Published Binaries

```sh
node scripts/generate-intentions-binaries.mjs ../smartrosary-web-installer/intentions
```

The generator reads single presets from `intentions/*.json` and multi-entry
packages from `packages/*.json` in `/Users/lech/Projects/smartrosary-intentions`
by default. Use `SMARTROSARY_INTENTIONS_DIR=/path/to/smartrosary-intentions` to
generate from another checkout. It writes each `.bin` plus
`intentions/manifest.json` for dynamic app and installer package lists.

## Generate Editor Presets

The in-page preset selector reads `intentions-presets.js`, generated from the
same canonical single-preset and package definitions:

```sh
node scripts/generate-intentions-presets.mjs
```

Regenerate this file whenever `smartrosary-intentions/intentions/*.json` or
`smartrosary-intentions/packages/*.json` changes.

## Web release

Use Node.js 22 or newer and npm.

```sh
npm ci
npm run build
npm test
python3 -m http.server 8080 --directory dist
```

Edit the TypeScript in `src/` and run `npm run compile` to refresh the checked-in browser entry for direct source hosting. The build checks that it matches and stages only public assets in `dist/`. The workflow runs on main pushes, v-prefixed tags, published releases and manual dispatch. CI uploads the static web artifact. The existing hosting configuration remains independent of this workflow.

## License and credits

Credit **SmartRosary and its contributors**. Noncommercial forks and changes are permitted with attribution. See [LICENSE](LICENSE) and [third-party credits and dependencies](README-LICENSES.md).
