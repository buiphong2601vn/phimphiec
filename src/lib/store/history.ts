'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { EpisodeProgress, MovieSummary, WatchEntry } from '../types';

interface HistoryData {
  byUser: Record<string, Record<string, WatchEntry>>;
  favorites: Record<string, MovieSummary[]>;
}

interface HistoryState extends HistoryData {
  touchEntry(userId: string, movie: MovieSummary, server: number, episode: number): void;
  saveProgress(userId: string, slug: string, server: number, episode: number, currentTime: number, duration: number): void;
  removeEntry(userId: string, slug: string): void;
  clearAll(userId: string): void;
  toggleFavorite(userId: string, movie: MovieSummary): void;
}

export function episodeKey(server: number, episode: number): string {
  return `${server}:${episode}`;
}

export const useHistoryStore = create<HistoryState>()(
  persist(
    (set, get) => ({
      byUser: {},
      favorites: {},

      touchEntry: (userId, movie, server, episode) => {
        const userMap = get().byUser[userId] ?? {};
        const existing = userMap[movie.slug];
        userMap[movie.slug] = {
          movie,
          episodes: existing?.episodes ?? {},
          lastServer: server,
          lastEpisode: episode,
          updatedAt: Date.now(),
        };
        set({ byUser: { ...get().byUser, [userId]: userMap } });
        schedulePush(userId);
      },

      saveProgress: (userId, slug, server, episode, currentTime, duration) => {
        const userMap = get().byUser[userId] ?? {};
        const existing = userMap[slug];
        if (!existing) return;
        const progress: EpisodeProgress = {
          currentTime,
          duration: duration || existing.episodes[episodeKey(server, episode)]?.duration || 0,
          updatedAt: Date.now(),
        };
        userMap[slug] = {
          ...existing,
          episodes: { ...existing.episodes, [episodeKey(server, episode)]: progress },
          lastServer: server,
          lastEpisode: episode,
          updatedAt: Date.now(),
        };
        set({ byUser: { ...get().byUser, [userId]: userMap } });
        schedulePush(userId);
      },

      removeEntry: (userId, slug) => {
        const userMap = get().byUser[userId] ?? {};
        delete userMap[slug];
        set({ byUser: { ...get().byUser, [userId]: { ...userMap } } });
        schedulePush(userId);
      },

      clearAll: (userId) => {
        set({ byUser: { ...get().byUser, [userId]: {} } });
        schedulePush(userId);
      },

      toggleFavorite: (userId, movie) => {
        const list = get().favorites[userId] ?? [];
        const exists = list.some((m) => m.slug === movie.slug);
        set({
          favorites: {
            ...get().favorites,
            [userId]: exists ? list.filter((m) => m.slug !== movie.slug) : [movie, ...list],
          },
        });
        schedulePush(userId);
      },
    }),
    { name: 'pp_history' },
  ),
);

/* ---------------- Selectors ---------------- */

export function getEntry(userId: string, slug: string): WatchEntry | undefined {
  return useHistoryStore.getState().byUser[userId]?.[slug];
}

export function getResumeList(userId: string): WatchEntry[] {
  const map = useHistoryStore.getState().byUser[userId] ?? {};
  return Object.values(map)
    .filter((e) => e.lastServer >= 0 && Object.keys(e.episodes).length > 0)
    .sort((a, b) => b.updatedAt - a.updatedAt);
}

export function getAllWatched(userId?: string): WatchEntry[] {
  const state = useHistoryStore.getState();
  if (userId) return Object.values(state.byUser[userId] ?? {});
  return Object.values(state.byUser).flatMap((m) => Object.values(m));
}

export function isFavorite(userId: string, slug: string): boolean {
  return (useHistoryStore.getState().favorites[userId] ?? []).some((m) => m.slug === slug);
}

/* ------------------------------------------------------------------ */
/* Server sync — đẩy/kéo lịch sử theo tài khoản (guest chỉ dùng local) */
/* ------------------------------------------------------------------ */

const SYNC_DEBOUNCE_MS = 2500;
const pushTimers: Record<string, ReturnType<typeof setTimeout>> = {};

function schedulePush(userId: string) {
  if (userId === 'guest') return;
  clearTimeout(pushTimers[userId]);
  pushTimers[userId] = setTimeout(() => {
    void flushPush(userId);
  }, SYNC_DEBOUNCE_MS);
}

/** Đẩy toàn bộ entries của user lên server (gọi sau debounce). */
export async function flushPush(userId: string): Promise<void> {
  if (userId === 'guest') return;
  clearTimeout(pushTimers[userId]);
  const entries = Object.values(useHistoryStore.getState().byUser[userId] ?? {});
  if (entries.length === 0) return;
  try {
    await fetch('/api/history', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, entries }),
    });
  } catch {
    /* offline — giữ local, lần lưu tiếp theo sẽ đẩy lại */
  }
}

/** Kéo lịch sử từ server và trộn với local (mốc mới nhất thắng từng tập). */
export async function syncHistoryFromServer(userId: string): Promise<void> {
  if (userId === 'guest') return;
  let remote: Record<string, WatchEntry>;
  try {
    const res = await fetch(`/api/history?userId=${encodeURIComponent(userId)}`);
    if (!res.ok) return;
    remote = ((await res.json()) as { entries: Record<string, WatchEntry> }).entries ?? {};
  } catch {
    return;
  }
  const state = useHistoryStore.getState();
  const local = state.byUser[userId] ?? {};
  const merged: Record<string, WatchEntry> = { ...local };
  for (const [slug, server] of Object.entries(remote)) {
    if (!server?.movie?.slug) continue;
    const l = local[slug];
    if (!l) {
      merged[slug] = server;
      continue;
    }
    if ((server.updatedAt ?? 0) <= (l.updatedAt ?? 0)) continue;
    // Entry server mới hơn — nhưng từng tập vẫn lấy mốc mới nhất từ cả 2 phía
    const episodes = { ...l.episodes };
    for (const [key, p] of Object.entries(server.episodes ?? {})) {
      const lp = episodes[key];
      if (!lp || (p.updatedAt ?? 0) > (lp.updatedAt ?? 0)) episodes[key] = p;
    }
    merged[slug] = { ...server, episodes };
  }
  useHistoryStore.setState({ byUser: { ...state.byUser, [userId]: merged } });
}
