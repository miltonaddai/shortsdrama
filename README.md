# Shortsdrama

A streaming web app for vertical short dramas: series cut into 60–90 second, 9:16 episodes you can binge
in minutes. It plays real video, has a swipeable For You feed, keeps your place across episodes, and
lets you create an account. Everything is free to watch: there are no paywalls, coins or subscription tiers.

The app runs fully offline. Videos are served from a local `media/` library, and accounts are an offline
sandbox stored in the browser, so you can try the whole thing without an internet connection or a database.

## Features

- **Landing page** with a live phone preview, the Originals line-up, an episode browser and film credits.
- **Real playback** of the four Shortsdrama Originals (39 episodes) in a full-screen 9:16 player: play/pause,
  seek, mute, fullscreen, an episode drawer, comments and autoplay into the next episode.
- **For You feed**: a vertical swipe feed, and the default screen when you enter from the landing page.
- **Catalog**: home rows, a hero carousel, Trending and genre grids, series pages with every episode listed.
- **Library**: My List, History, Downloads and Liked tabs, plus Continue Watching.
- **Accounts (offline sandbox)**: sign up with just a username, sign in, sign out and delete the account.
  See [Accounts](#accounts-offline-sandbox) below.
- **Creator Studio and Ops Console**: dashboards for uploading series and monitoring delivery.

### What's real and what's still sample data

| Area | Status |
| --- | --- |
| Originals video, thumbnails, covers, episode durations | Real, from `media/` |
| Accounts | Real, stored in `localStorage` on this device only |
| Wider catalog (series beyond the Originals) | Sample data with gradient poster art and no video |
| Views, ratings, watch history, Creator Studio and Ops Console figures | Sample data |
| Likes, saves and comments | Toggle in the UI, not saved yet |

## Accounts (offline sandbox)

Use **Sign up** in the top bar, or **Create account** on the My Library page.

- An account is only a username: 3–20 letters, numbers, dots or underscores. There is no email or password.
- Accounts and the signed-in session are kept in this browser's `localStorage` (`shortsdrama.accounts`,
  `shortsdrama.session`). Nothing is sent to a server, and a different browser or device starts empty.
- Usernames are unique per device, case-insensitively. Several accounts can exist on one device; **Sign in**
  lists them so you can switch.
- Signing in shows your username in the header and on your profile. Sign out or delete the account from
  My Library. Tabs stay in sync with each other.

Because there's no password, this is meant for demos and testing, not for protecting anything.

## Structure

```
shortsdrama/
├─ package.json        # npm workspaces: frontend, backend
├─ frontend/           # Vite + React 19 + TypeScript + Tailwind CSS v4 + shadcn/ui + react-router
│  └─ src/
│     ├─ components/      # Logo, Poster, SeriesRow, AccountDialog, Charts, layout/AppLayout, ui/ (shadcn)
│     ├─ data/media.ts    # the Originals, built from the media library
│     ├─ data/mock.ts     # sample catalog, comments, uploads, ops figures
│     ├─ lib/account.ts   # offline sandbox account store
│     └─ pages/           # one file per route
├─ backend/            # Express + TypeScript: serves media/ and a small JSON API
└─ media/              # video library (not in git, see below)
```

## Routes

| Route | Page |
| --- | --- |
| `/` | Landing page |
| `/for-you` | Vertical swipe feed |
| `/home` | Home: hero carousel, Originals, Trending, Continue Watching, genre rows |
| `/browse` | Trending and genre grid |
| `/series/:id` | Series detail with the full episode list |
| `/watch/:id/:episode` | Full-screen 9:16 player |
| `/continue` | Continue watching |
| `/library` | Profile, account and library |
| `/creator` | Creator Studio |
| `/admin` | Ops Console |

## Media

The `media/` folder holds the Originals: 4 series and 39 episodes made from the Blender Foundation open
movies, each episode as a 720×1280 MP4, HLS renditions and a thumbnail. It's about 1.5 GB, so it isn't
tracked in git. Put it at the project root, next to `frontend/` and `backend/`. `media/README.md` describes
the layout and `media/scripts/make-episodes.sh` rebuilds it from the source films.

The backend serves it at `/media` with range requests (so seeking works), and the Vite dev server proxies
`/media` and `/api` to the backend. Without the folder the app still runs, but the Originals have no video
or artwork.

## Run

```bash
npm install
npm run dev            # frontend (Vite :5173) + backend (:4000) together
npm run dev:frontend
npm run dev:backend
npm run build          # builds both workspaces (tsc + vite / tsc)
```

If port 4000 is taken, start the backend with `PORT=4010 npm run dev:backend` and the frontend with
`API_PORT=4010 npm run dev:frontend`.

API endpoints: `GET /api/health`, `/api/series`, `/api/series/:id`, `/api/continue-watching`, `/api/ops`.

## Theme

Dark and cinematic: background `#0A0A0A`, surfaces `#141414`, crimson `#DC2626`, text `#FAFAFA` / `#A3A3A3`.
Fonts are Bebas Neue (display) and Inter.

## License

The code is released under the [MIT License](LICENSE), copyright the Shortsdrama developers.
The sample films in `media/` are not covered by it: they are Blender Foundation open movies
licensed under CC BY (see `media/CREDITS.md`).
