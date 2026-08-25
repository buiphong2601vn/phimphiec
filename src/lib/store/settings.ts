'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface AppSettings {
  accentRgb: string;
  reduceMotion: boolean;
  compact: boolean;
  autoplayNext: boolean;
  autoSkipIntro: boolean;
  autoSkipOutro: boolean;
  defaultQuality: 'auto' | number;
  audioPreference: 'none' | 'sub' | 'dub';
}

interface SettingsState extends AppSettings {
  set<K extends keyof AppSettings>(key: K, value: AppSettings[K]): void;
  reset(): void;
}

export const ACCENT_PRESETS: { label: string; rgb: string; hex: string }[] = [
  { label: 'Sky Blue', rgb: '56 189 248', hex: '#38bdf8' },
  { label: 'Ocean', rgb: '2 132 199', hex: '#0284c7' },
  { label: 'Violet', rgb: '167 139 250', hex: '#a78bfa' },
  { label: 'Emerald', rgb: '52 211 153', hex: '#34d399' },
  { label: 'Rose', rgb: '251 113 133', hex: '#fb7185' },
  { label: 'Amber', rgb: '251 191 36', hex: '#fbbf24' },
];

const DEFAULTS: AppSettings = {
  accentRgb: '56 189 248',
  reduceMotion: false,
  compact: false,
  autoplayNext: true,
  autoSkipIntro: false,
  autoSkipOutro: false,
  defaultQuality: 'auto',
  audioPreference: 'none',
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      ...DEFAULTS,
      set: (key, value) => set({ [key]: value } as Partial<SettingsState>),
      reset: () => set({ ...DEFAULTS }),
    }),
    { name: 'pp_settings' },
  ),
);

/** Apply settings to the document root (accent var, compact, reduce motion). */
export function applyDocumentSettings(s: AppSettings) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.style.setProperty('--accent-rgb', s.accentRgb);
  root.classList.toggle('compact', s.compact);
  root.classList.toggle('reduce-motion', s.reduceMotion);
}
