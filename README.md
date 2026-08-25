# Phim Phiếc 🎬🌊

Free movie streaming web app with a **Liquid Glass (Glassmorphism 2.0)** design system — deep dark ocean backdrop `#0b1329` with dynamic Sky Blue → Ocean Blue gradients, frosted translucent panels, specular highlights and silky spring micro-interactions.

**Data source:** [KKPhim API](https://phimapi.com) (real-time). **Credit:** *Crafted with ❤️ by Phong*.

## Quick start

```bash
cd phim-phiec
npm install
npm run dev        # http://localhost:3000
```

Production:

```bash
npm run build
npm run start
```

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 14 (App Router) + TypeScript |
| Styling | Tailwind CSS (custom glass utilities, CSS-var accent theming) |
| Motion | Framer Motion (spring physics everywhere) |
| Icons | Lucide React |
| Streaming | hls.js (m3u8) with iframe-embed fallback |
| State | Zustand + `persist` (localStorage) |

## Feature map

**Access model** — zero friction: streaming never requires an account. Auth (login/register modal) exists only to persist per-profile data, with a **"Ghi nhớ thiết bị này"** option (localStorage session when remembered, sessionStorage otherwise). Passwords hashed with SHA-256 (SubtleCrypto).

**Profiles** (`/ho-so`) — avatar (emoji or URL), display name, banner gradient, bio, **Public ↔ Private toggle** (private hides history/stats from others), stats, watch history with per-episode timestamps, favorites.

**Watch history** — auto-saves `currentTime` for every episode (`5s` throttle + pause/unmount). "Tiếp tục xem" shelf on the home page shows exact progress (`Tập 4 · 18:45 / 45:00`). Resume links are shareable: `/xem/{slug}?sv=0&ep=3`.

**Search** — ⌘K / Ctrl+K command palette with debounced instant results (poster, year, duration, type), recent searches (with quick delete), trending keywords. Advanced multi-filter matrix on list pages: genre × country × year × content type × audio (Thuyết Minh / Phụ Đề) × sort (latest, popularity, rating, year). *Note: audio filter is client-side per page because the KKPhim API ignores `lang` server-side — the UI says so honestly.*

**Badges** — glowing "Sắp Chiếu" for upcoming, precise `Tập 8/12` progress chip for ongoing series, Chiếu Rạp and quality/rating chips.

**Detail & player** (`/phim/{slug}`, `/xem/{slug}`) — ambient-blur hero, trailer modal, favorite bookmark, resume-aware CTA. HLS player with keyboard shortcuts (`Space` play, `←/→` ±10s, `↑/↓` volume, `F` fullscreen, `M` mute, `C` cinema mode, `N` next episode), quality & speed menus, audio/sub server switcher, auto-next episode, +90s skip button for anime (`hoạt hình`), draggable pointer-based seek bar (mouse + touch), episode matrix with watched indicators, **Cinema Mode** that dims surrounding UI.

**Settings** (`/cai-dat`) — autoplay next, default quality, default audio preference, accent color, reduced motion, compact mode, clear history/search, API cache tools, JSON account backup export.

**Admin panel** (`/admin`, role-gated) — dashboard (visits, users, local trending, KKPhim stream health ping), user management (ban/unban, roles, per-user activity logs), content overrides (pin movies to hero slider, announcements, manual m3u8 links merged into the episode list), system (API cache re-index, error logs, maintenance mode).

## Demo admin account

Seeded on first launch:

```
Email:    admin@phimphiec.dev
Password: phongadmin
```

## Architecture

```
src/
├── app/                    # Routes (App Router, client pages)
│   ├── page.tsx            # Home: hero, continue-watching, rows
│   ├── phim/[slug]/        # Detail + episode matrix
│   ├── xem/[slug]/         # Player page (cinema mode)
│   ├── danh-sach|the-loai|quoc-gia|tim-kiem
│   ├── ho-so / cai-dat / admin
│   └── layout.tsx + AppShell
├── components/
│   ├── layout/             # Navbar, CommandPalette (⌘K), Footer, Background...
│   ├── home/ movie/ player/ list/ auth/ ui/
├── lib/
│   ├── kkphim.ts           # API client + normalizers + cache + static taxonomy
│   ├── servers.ts          # manual-link merge helper
│   ├── store/              # zustand: auth, settings, history, search, admin, ui
│   ├── types.ts utils.ts
└── hooks/useApi.ts         # useAsync / useDebounce / error sink
```

All API responses are normalized (v1 `data.items` and legacy flat shapes), cached in memory + localStorage (10 min lists / 30 min details), and every fetch surface ships with shimmering glass skeletons plus graceful empty/error states with retry.

> Streaming is free of paywalls by design. Phim Phiếc only catalogs metadata from the public KKPhim API.
