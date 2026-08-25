'use client';

import { AnimatePresence, motion } from 'framer-motion';
import {
  Clapperboard,
  Copy,
  Film,
  Home,
  Link2,
  Maximize,
  MonitorPlay,
  Play,
  RotateCcw,
  RotateCw,
  Search,
  Settings,
  SkipForward,
  Theater,
  Tv,
  User,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useUIStore } from '@/lib/store/ui';
import { cn } from '@/lib/utils';

/**
 * Liquid Glass context menu — thay menu chuột phải mặc định của trình duyệt
 * trên toàn trang. Ba ngữ cảnh:
 *  • [data-ctx-player]  → điều khiển trình phát (qua event bus 'pp-player')
 *  • [data-ctx-movie]   → thao tác nhanh với phim (xem / chi tiết / copy)
 *  • mặc định          → điều hướng nhanh toàn app
 * Ô nhập liệu (input/textarea/select) vẫn giữ menu gốc để dán/clipboard.
 */

interface MenuItem {
  key: string;
  label: string;
  icon: ReactNode;
  hint?: string;
  onSelect: () => void;
}

interface MenuState {
  x: number;
  y: number;
  title: string;
  items: MenuItem[];
}

function playerAction(action: string) {
  window.dispatchEvent(new CustomEvent('pp-player', { detail: { action } }));
}

function copyText(text: string) {
  navigator.clipboard?.writeText(text).catch(() => {});
}

export function ContextMenuProvider() {
  const router = useRouter();
  const setPalette = useUIStore((s) => s.setPalette);
  const [menu, setMenu] = useState<MenuState | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => setMenu(null), []);

  useEffect(() => {
    const onContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('input, textarea, select, [contenteditable="true"], iframe, video source')) return;
      e.preventDefault();

      const playerEl = target.closest<HTMLElement>('[data-ctx-player]');
      const movieEl = target.closest<HTMLElement>('[data-ctx-movie]');
      const items: MenuItem[] = [];
      let title = 'Phim Phiếc';

      if (playerEl) {
        title = 'Trình phát';
        items.push(
          { key: 'toggle', label: 'Phát / Tạm dừng', icon: <Play className="h-4 w-4" />, hint: 'Space', onSelect: () => playerAction('toggle') },
          { key: 'back', label: 'Lùi 10 giây', icon: <RotateCcw className="h-4 w-4" />, hint: '←', onSelect: () => playerAction('back') },
          { key: 'fwd', label: 'Tới 10 giây', icon: <RotateCw className="h-4 w-4" />, hint: '→', onSelect: () => playerAction('fwd') },
          { key: 'next', label: 'Tập tiếp theo', icon: <SkipForward className="h-4 w-4" />, hint: 'N', onSelect: () => playerAction('next') },
          { key: 'fs', label: 'Toàn màn hình', icon: <Maximize className="h-4 w-4" />, hint: 'F', onSelect: () => playerAction('fs') },
          { key: 'cinema', label: 'Cinema Mode', icon: <Theater className="h-4 w-4" />, hint: 'C', onSelect: () => playerAction('cinema') },
          { key: 'copy-ep', label: 'Copy link tập này', icon: <Link2 className="h-4 w-4" />, onSelect: () => copyText(window.location.href) },
        );
      }

      if (movieEl?.dataset.ctxMovie) {
        const slug = movieEl.dataset.ctxMovie;
        title = movieEl.dataset.ctxMovieName || 'Phim';
        items.push(
          { key: 'watch', label: 'Xem phim', icon: <Play className="h-4 w-4" />, onSelect: () => router.push(`/xem/${slug}`) },
          { key: 'detail', label: 'Trang chi tiết', icon: <Film className="h-4 w-4" />, onSelect: () => router.push(`/phim/${slug}`) },
          { key: 'copy-movie', label: 'Copy link phim', icon: <Copy className="h-4 w-4" />, onSelect: () => copyText(`${window.location.origin}/phim/${slug}`) },
        );
      }

      if (!playerEl && !movieEl) {
        title = 'Phim Phiếc';
        items.push(
          { key: 'home', label: 'Trang chủ', icon: <Home className="h-4 w-4" />, onSelect: () => router.push('/') },
          { key: 'search', label: 'Tìm kiếm nhanh', icon: <Search className="h-4 w-4" />, hint: '⌘K', onSelect: () => setPalette(true) },
          { key: 'phim-le', label: 'Phim Lẻ', icon: <Film className="h-4 w-4" />, onSelect: () => router.push('/danh-sach/phim-le') },
          { key: 'phim-bo', label: 'Phim Bộ', icon: <MonitorPlay className="h-4 w-4" />, onSelect: () => router.push('/danh-sach/phim-bo') },
          { key: 'tv', label: 'TV Shows', icon: <Tv className="h-4 w-4" />, onSelect: () => router.push('/danh-sach/tv-shows') },
          { key: 'settings', label: 'Cài đặt', icon: <Settings className="h-4 w-4" />, onSelect: () => router.push('/cai-dat') },
          { key: 'profile', label: 'Hồ sơ cá nhân', icon: <User className="h-4 w-4" />, onSelect: () => router.push('/ho-so') },
        );
      }

      const width = 248;
      const estHeight = items.length * 42 + 76;
      const x = Math.max(8, Math.min(e.clientX, window.innerWidth - width - 8));
      const y = Math.max(8, Math.min(e.clientY, window.innerHeight - estHeight - 8));
      setMenu({ x, y, title, items });
    };

    window.addEventListener('contextmenu', onContextMenu);
    return () => window.removeEventListener('contextmenu', onContextMenu);
  }, [router, setPalette]);

  useEffect(() => {
    if (!menu) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [menu, close]);

  return (
    <AnimatePresence>
      {menu && (
        <motion.div
          ref={menuRef}
          initial={{ opacity: 0, scale: 0.88 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.92 }}
          transition={{ type: 'spring', stiffness: 500, damping: 32 }}
          style={{ left: menu.x, top: menu.y }}
          className="glass-menu fixed z-[130] w-60 origin-top-left rounded-2xl p-2"
        >
          <p className="flex items-center gap-2 truncate px-3 pb-1.5 pt-1 text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
            <Clapperboard className="h-3 w-3 shrink-0" style={{ color: 'rgb(var(--accent-rgb))' }} />
            <span className="truncate">{menu.title}</span>
          </p>
          {menu.items.map((it) => (
            <button
              key={it.key}
              onClick={() => {
                it.onSelect();
                close();
              }}
              className={cn(
                'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-200',
                'transition hover:bg-white/10 hover:text-white active:scale-[0.98]',
              )}
            >
              <span className="shrink-0" style={{ color: 'rgb(var(--accent-rgb))' }}>
                {it.icon}
              </span>
              <span className="flex-1 text-left">{it.label}</span>
              {it.hint && (
                <kbd className="rounded-md border border-white/15 bg-white/10 px-1.5 py-0.5 text-[10px] font-bold text-slate-300">
                  {it.hint}
                </kbd>
              )}
            </button>
          ))}
          <div className="mt-1.5 border-t border-white/10 px-3 pb-1 pt-2 text-[10px] font-semibold text-slate-500">
            Phim Phiếc · Crafted with <span className="text-rose-400">♥</span> by Phong
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
