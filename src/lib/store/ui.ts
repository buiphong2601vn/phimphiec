'use client';

import { create } from 'zustand';

interface UIState {
  paletteOpen: boolean;
  authOpen: boolean;
  setPalette(open: boolean): void;
  setAuth(open: boolean): void;
}

export const useUIStore = create<UIState>()((set) => ({
  paletteOpen: false,
  authOpen: false,
  setPalette: (open) => set({ paletteOpen: open }),
  setAuth: (open) => set({ authOpen: open }),
}));
