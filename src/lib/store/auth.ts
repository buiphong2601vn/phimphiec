'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Session, StoredUser, UserRole } from '../types';
import { sha256, uid } from '../utils';
import { useAdminStore } from './admin';

const SESSION_KEY = 'pp_session';
const SESSION_TMP_KEY = 'pp_session_tmp';

export const AVATAR_OPTIONS = ['🎬', '🍿', '🐉', '🌊', '⚡', '🔥', '🦊', '🐼', '🚀', '🌙', '👑', '🎧'];

export const BANNER_OPTIONS: { key: string; label: string; css: string }[] = [
  { key: 'ocean', label: 'Đại Dương', css: 'linear-gradient(135deg,#0284c7 0%,#38bdf8 60%,#7dd3fc 100%)' },
  { key: 'aurora', label: 'Cực Quang', css: 'linear-gradient(135deg,#312e81 0%,#7c3aed 50%,#38bdf8 100%)' },
  { key: 'sunset', label: 'Hoàng Hôn', css: 'linear-gradient(135deg,#7c2d12 0%,#ea580c 50%,#fbbf24 100%)' },
  { key: 'rose', label: 'Hồng Ngọc', css: 'linear-gradient(135deg,#831843 0%,#e11d48 60%,#fb7185 100%)' },
  { key: 'emerald', label: 'Ngọc Lục', css: 'linear-gradient(135deg,#064e3b 0%,#059669 60%,#34d399 100%)' },
  { key: 'mono', label: 'Đêm Sâu', css: 'linear-gradient(135deg,#0f172a 0%,#1e293b 60%,#334155 100%)' },
];

interface AuthState {
  users: StoredUser[];
  currentUser: StoredUser | null;
  register: (name: string, email: string, password: string, remember: boolean) => Promise<{ ok: boolean; error?: string }>;
  login: (email: string, password: string, remember: boolean) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  updateProfile: (patch: Partial<Pick<StoredUser, 'name' | 'avatar' | 'banner' | 'bio' | 'isPrivate'>>) => void;
  adminSetRole: (userId: string, role: UserRole) => void;
  adminToggleBan: (userId: string) => void;
  adminDeleteUser: (userId: string) => void;
  seedAdmin: () => Promise<void>;
  loadSession: () => void;
}

function readSession(): Session | null {
  if (typeof window === 'undefined') return null;
  try {
    const local = localStorage.getItem(SESSION_KEY);
    if (local) return JSON.parse(local) as Session;
    const tmp = sessionStorage.getItem(SESSION_TMP_KEY);
    if (tmp) return JSON.parse(tmp) as Session;
  } catch {
    /* corrupted session */
  }
  return null;
}

function writeSession(userId: string, remember: boolean) {
  const session: Session = { userId, remember, at: Date.now() };
  try {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_TMP_KEY);
    if (remember) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else sessionStorage.setItem(SESSION_TMP_KEY, JSON.stringify(session));
  } catch {
    /* private mode */
  }
}

function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_TMP_KEY);
  } catch {
    /* noop */
  }
}

export const DEFAULT_ADMIN = {
  email: 'admin@phimphiec.dev',
  password: 'phongadmin',
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      users: [],
      currentUser: null,

      loadSession: () => {
        const session = readSession();
        if (!session) return;
        const user = get().users.find((u) => u.id === session.userId);
        if (user && !user.banned) set({ currentUser: user });
        else clearSession();
      },

      register: async (name, email, password, remember) => {
        const normEmail = email.trim().toLowerCase();
        if (!name.trim()) return { ok: false, error: 'Vui lòng nhập tên hiển thị.' };
        if (!/^\S+@\S+\.\S+$/.test(normEmail)) return { ok: false, error: 'Email không hợp lệ.' };
        if (password.length < 6) return { ok: false, error: 'Mật khẩu cần ít nhất 6 ký tự.' };
        if (get().users.some((u) => u.email === normEmail)) return { ok: false, error: 'Email này đã được đăng ký.' };
        const user: StoredUser = {
          id: uid('u_'),
          name: name.trim(),
          email: normEmail,
          passHash: await sha256(password),
          avatar: AVATAR_OPTIONS[Math.floor(Math.random() * AVATAR_OPTIONS.length)],
          banner: 'ocean',
          bio: '',
          role: 'user',
          isPrivate: false,
          banned: false,
          createdAt: Date.now(),
        };
        set({ users: [...get().users, user], currentUser: user });
        writeSession(user.id, remember);
        useAdminStore.getState().addLog('info', 'auth', `Người dùng mới đăng ký: ${user.name} (${user.email})`, user);
        return { ok: true };
      },

      login: async (email, password, remember) => {
        const normEmail = email.trim().toLowerCase();
        const user = get().users.find((u) => u.email === normEmail);
        if (!user) return { ok: false, error: 'Không tìm thấy tài khoản với email này.' };
        if (user.passHash !== (await sha256(password))) return { ok: false, error: 'Mật khẩu không đúng.' };
        if (user.banned) return { ok: false, error: 'Tài khoản này đã bị khóa bởi quản trị viên.' };
        set({ currentUser: user });
        writeSession(user.id, remember);
        useAdminStore.getState().addLog('info', 'auth', `Đăng nhập: ${user.name} (${user.email})${remember ? ' · nhớ thiết bị' : ''}`, user);
        return { ok: true };
      },

      logout: () => {
        const user = get().currentUser;
        if (user) useAdminStore.getState().addLog('info', 'auth', `Đăng xuất: ${user.name}`, user);
        clearSession();
        set({ currentUser: null });
      },

      updateProfile: (patch) => {
        const user = get().currentUser;
        if (!user) return;
        const updated = { ...user, ...patch };
        set({
          currentUser: updated,
          users: get().users.map((u) => (u.id === user.id ? updated : u)),
        });
      },

      adminSetRole: (userId, role) => {
        const users = get().users.map((u) => (u.id === userId ? { ...u, role } : u));
        const current = get().currentUser;
        set({ users, currentUser: current && current.id === userId ? { ...current, role } : current });
      },

      adminToggleBan: (userId) => {
        const target = get().users.find((u) => u.id === userId);
        if (!target) return;
        if (target.role === 'admin') return; // cannot ban admins
        const users = get().users.map((u) => (u.id === userId ? { ...u, banned: !u.banned } : u));
        const current = get().currentUser;
        set({
          users,
          currentUser: current && current.id === userId && target.banned === false ? null : current,
        });
        useAdminStore.getState().addLog('warn', 'auth', `${target.banned ? 'Mở khóa' : 'Khóa'} tài khoản: ${target.name} (${target.email})`);
      },

      adminDeleteUser: (userId) => {
        const target = get().users.find((u) => u.id === userId);
        if (!target || target.role === 'admin') return;
        const current = get().currentUser;
        set({
          users: get().users.filter((u) => u.id !== userId),
          currentUser: current && current.id === userId ? null : current,
        });
        useAdminStore.getState().addLog('warn', 'auth', `Xóa tài khoản: ${target.name} (${target.email})`);
      },

      seedAdmin: async () => {
        if (typeof window === 'undefined') return;
        if (localStorage.getItem('pp_admin_seeded')) return;
        const existing = get().users.some((u) => u.role === 'admin');
        if (!existing) {
          const admin: StoredUser = {
            id: 'u_admin_phong',
            name: 'Phong (Admin)',
            email: DEFAULT_ADMIN.email,
            passHash: await sha256(DEFAULT_ADMIN.password),
            avatar: '👑',
            banner: 'aurora',
            bio: 'Người dựng nên Phim Phiếc.',
            role: 'admin',
            isPrivate: false,
            banned: false,
            createdAt: Date.now(),
          };
          set({ users: [...get().users, admin] });
        }
        try {
          localStorage.setItem('pp_admin_seeded', '1');
        } catch {
          /* noop */
        }
      },
    }),
    {
      name: 'pp_users',
      partialize: (s) => ({ users: s.users }) as AuthState,
    },
  ),
);

export function historyKey(user: StoredUser | null): string {
  return user?.id ?? 'guest';
}
