# MDC Pulse v2

A live telemetry dashboard for an AI modular data center (MDC), in a monochrome app layout with a sidebar. All data is **simulated in the browser**; there is no backend.

## Pages

| Page | What it does |
|---|---|
| Dashboard | Site PUE, IT load, utilization and racks; power chart with live tooltip; cooling-loop zone meters; infrastructure tiles and system status; temperature and coolant-flow charts; live alerts |
| Sites | 12 campuses on a zoomable, pannable dotted world map, totals, and a list with local time and live IT load — click to switch campus |
| Cooling | Supply, return, CDU pressure, pump speed and rack inlet cards with 2-minute sparklines; temperature and flow charts |
| Power | PUE, IT load, utilization, UPS, IT blocks and racks cards; power chart |
| Alerts | Filter by level, acknowledge one or all, export CSV |
| Analytics & Reports | Session statistics for all 13 metrics (current, average, min, max, σ, time in normal); export CSV |
| Workflows | Six automations with on/off switches and "Run now" |
| Settings | Notification toggles (critical/warning pop-ups), one range for all charts, data export |
| Help Center / Documentation | FAQ accordion; metric glossary with normal ranges |

**Everywhere:** search with **⌘K / Ctrl+K** (pages, metrics, campuses, actions; Enter opens the first result), a detail view for every metric with 24h/18h/12h/6h/Now history, the global campus map (globe button), a campus switcher that changes the clock to local time, a stopwatch (Start/Stop, Lap/Reset), and toast notifications. **Esc** closes any open panel.

## Responsive layout

| Window width | Layout |
|---|---|
| ≥ 900 px | Full desktop dashboard (designed at 2000 × 1220), scaled to fit the window |
| < 900 px | Phone layout: top bar with search, map and menu; slide-out navigation; single-column pages; detail views and the map open as bottom sheets |

## Publish on GitHub Pages

1. Create a **public** repository on GitHub (for example `mdc-pulse-v2`).
2. Upload the **contents** of this folder to the repository root: `index.html`, `README.md`, the `assets` folder. Then add an empty file named `.nojekyll` (**Add file → Create new file**) — it's hidden on most computers, so it often doesn't upload.
3. **Settings → Pages** → Source: **Deploy from a branch**, Branch: **main**, folder **/ (root)** → **Save**.
4. After a minute the site is live at `https://<your-user>.github.io/mdc-pulse-v2/`.

Or from a terminal, inside this folder:

```bash
git init && git add . && git commit -m "MDC Pulse v2"
git branch -M main
git remote add origin https://github.com/<your-user>/mdc-pulse-v2.git
git push -u origin main
```

## Run locally

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

## Project structure

```
index.html              Dashboard markup (<template id="dc-template">) and logic (<script type="text/x-dc" id="dc-logic">)
assets/dc-lite.js       Tiny template runtime that renders the markup with the logic class
assets/vendor/          Preact 10 (MIT) — see preact-LICENSE.txt
.nojekyll               Tells GitHub Pages to serve files as-is
```

## Notes

- The Inter font loads from Google Fonts; everything else is self-contained.
- Settings, acknowledgements and workflow switches last for the browser session only.
- Honors `prefers-reduced-motion`: animations stop, the clock still ticks.
