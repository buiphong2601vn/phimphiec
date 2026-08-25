'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const MAX_RECENT = 12;

interface SearchState {
  recent: string[];
  add(query: string): void;
  remove(query: string): void;
  clear(): void;
}

export const useSearchStore = create<SearchState>()(
  persist(
    (set, get) => ({
      recent: [],
      add: (query) => {
        const q = query.trim();
        if (!q) return;
        set({ recent: [q, ...get().recent.filter((r) => r.toLowerCase() !== q.toLowerCase())].slice(0, MAX_RECENT) });
      },
      remove: (query) => set({ recent: get().recent.filter((r) => r !== query) }),
      clear: () => set({ recent: [] }),
    }),
    { name: 'pp_search' },
  ),
);
