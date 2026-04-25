# HealthMonitor

A daily wellness tracking web app for employees to monitor and visualize their health metrics.

## Features

- **Daily Logging** — Enter sleep duration & quality, stress level, energy, mood, water intake, exercise minutes, and step count
- **Health Score** — Composite score (0–100) computed from all metrics
- **Dashboard** — Radar chart of today's metrics, trend line charts (14 days), bar chart of health scores, weekly averages, and personalized insights
- **History** — Expandable list of all entries with per-day breakdowns and delete capability
- **Offline-first** — All data stored in `localStorage`; no backend required

## Tech Stack

- Next.js 14 (App Router, static export)
- TypeScript
- Tailwind CSS
- Recharts (charts)
- date-fns (date formatting)

## Development

```bash
npm install
npm run dev
```

## Build & Deploy

```bash
npm run build   # outputs to out/
```

The `out/` directory is a fully static site deployable to GitHub Pages at `/healtmonitoring/`.

> The build script sets `NODE_ENV=production` automatically. On Windows, run `set NODE_ENV=production && next build` if needed.
