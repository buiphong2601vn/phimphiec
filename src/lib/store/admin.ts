'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Announcement, LogEntry, LogLevel, ManualLink } from '../types';
import { uid } from '../utils';

interface AdminState {
  visits: number;
  announcements: Announcement[];
  featured: string[];
  manualLinks: ManualLink[];
  maintenance: boolean;
  logs: LogEntry[];
  addVisit(): void;
  addAnnouncement(a: Omit<Announcement, 'id' | 'at' | 'active'>): void;
  toggleAnnouncement(id: string): void;
  removeAnnouncement(id: string): void;
  toggleFeatured(slug: string): void;
  addManualLink(link: Omit<ManualLink, 'id'>): void;
  removeManualLink(id: string): void;
  setMaintenance(on: boolean): void;
  addLog(level: LogLevel, kind: LogEntry['kind'], message: string, user?: { id: string; name: string }): void;
  clearLogs(): void;
}

const MAX_LOGS = 300;

export const useAdminStore = create<AdminState>()(
  persist(
    (set, get) => ({
      visits: 0,
      announcements: [],
      featured: [],
      manualLinks: [],
      maintenance: false,
      logs: [],

      addVisit: () => set({ visits: get().visits + 1 }),

      addAnnouncement: (a) =>
        set({ announcements: [{ ...a, id: uid('ann_'), active: true, at: Date.now() }, ...get().announcements].slice(0, 10) }),

      toggleAnnouncement: (id) =>
        set({ announcements: get().announcements.map((a) => (a.id === id ? { ...a, active: !a.active } : a)) }),

      removeAnnouncement: (id) => set({ announcements: get().announcements.filter((a) => a.id !== id) }),

      toggleFeatured: (slug) =>
        set({
          featured: get().featured.includes(slug)
            ? get().featured.filter((s) => s !== slug)
            : [slug, ...get().featured].slice(0, 8),
        }),

      addManualLink: (link) => set({ manualLinks: [{ ...link, id: uid('ml_') }, ...get().manualLinks] }),

      removeManualLink: (id) => set({ manualLinks: get().manualLinks.filter((l) => l.id !== id) }),

      setMaintenance: (on) => {
        set({ maintenance: on });
        get().addLog('warn', 'system', `Chế độ bảo trì đã ${on ? 'BẬT' : 'TẮT'}`);
      },

      addLog: (level, kind, message, user) =>
        set({
          logs: [
            {
              id: uid('log_'),
              at: Date.now(),
              level,
              kind,
              message,
              userId: user?.id,
              userName: user?.name,
            },
            ...get().logs,
          ].slice(0, MAX_LOGS),
        }),

      clearLogs: () => set({ logs: [] }),
    }),
    { name: 'pp_admin' },
  ),
);
