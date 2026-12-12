# Shortsdrama — UI layout mockup

ReelShort-style vertical short-drama streaming app. This is a **UI mockup only**: all data is
hard-coded mock data, and there is no database, auth, payments, video streaming or real backend logic.

## Structure

```
shortsdrama/
├─ package.json        # npm workspaces: frontend, backend
├─ frontend/           # Vite + React + TypeScript + Tailwind CSS v4 + shadcn/ui + react-router
│  ├─ components.json
│  └─ src/
│     ├─ components/ui/   # shadcn/ui components
│     ├─ components/      # Poster, SeriesRow, PaywallDialog, Charts, layout/AppLayout
│     ├─ data/mock.ts     # mock series, episodes, packs, uploads, ops metrics
│     ├─ lib/utils.ts     # cn() helper
│     └─ pages/           # one file per route
└─ backend/            # minimal Express + TypeScript mock JSON API
```

## Pages

| Route | Page |
| --- | --- |
| `/` | Home: hero carousel, Trending (ranked), Continue Watching, New Releases, genre rows |
| `/browse` | Trending & genres grid |
| `/for-you` | "For You" vertical swipe feed ranked by watch-through rate |
| `/series/:id` | Series detail with episode grid (free / locked) and paywall |
| `/watch/:id/:episode` | Full-screen vertical 9:16 player, episode drawer, comments, like/save/share, autoplay next |
| `/store` | Coin packs, Weekly/Monthly/Yearly VIP, daily rewards, transaction history |
| `/continue` | Continue watching synced across devices |
| `/library` | Profile & library (My List, History, Downloads, Liked) |
| `/creator` | Creator upload dashboard: dropzone, upload queue, transcoding status, 10k eps/hr pipeline |
| `/admin` | Ops console: concurrency (10M target, 100M MAU), CDN by region, DRM (Widevine/FairPlay/PlayReady), 5M finale-spike load test |

The paywall modal (first 10 episodes free, then 30 coins, Weekly VIP $9.99, or watch an ad) opens
automatically on locked episodes, e.g. `/watch/s1/12`.

## Theme

Dark cinematic: background `#0A0A0A`, surfaces `#141414`, crimson `#DC2626` (hover `#B91C1C`),
gold `#F59E0B` for VIP/coins, text `#FAFAFA` / `#A3A3A3`. Fonts: Bebas Neue (display) + Inter.
Poster art is CSS gradient placeholders (no copyrighted images).

## Run

```bash
npm install
npm run dev            # frontend (Vite :5173) + backend (:4000) together
npm run dev:frontend
npm run dev:backend
npm run build          # builds both workspaces (tsc + vite / tsc)
```

Mock API endpoints: `GET /api/health`, `/api/series`, `/api/series/:id`, `/api/continue-watching`, `/api/ops`.
The frontend renders from its own mock data files, so the backend is optional for viewing the UI.

## License

The code is released under the [MIT License](LICENSE), copyright the Shortsdrama developers.
The sample films in `media/` are not covered by it: they are Blender Foundation open movies
licensed under CC BY (see `media/CREDITS.md`).
