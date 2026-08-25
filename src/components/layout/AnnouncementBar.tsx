'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Bell, Megaphone, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAdminStore } from '@/lib/store/admin';
import { cn } from '@/lib/utils';

const LEVEL_STYLES = {
  info: { border: 'border-sky-400/30', icon: 'text-sky-300', bg: 'bg-sky-500/10' },
  success: { border: 'border-emerald-400/30', icon: 'text-emerald-300', bg: 'bg-emerald-500/10' },
  warn: { border: 'border-amber-400/30', icon: 'text-amber-300', bg: 'bg-amber-500/10' },
};

/** Admin-pinned announcements, dismissible per browser session. */
export function AnnouncementBar() {
  const announcements = useAdminStore((s) => s.announcements);
  const [dismissed, setDismissed] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('pp_ann_dismissed');
      if (raw) setDismissed(JSON.parse(raw) as string[]);
    } catch {
      /* noop */
    }
  }, []);

  const active = announcements.filter((a) => a.active && !dismissed.includes(a.id));
  if (active.length === 0) return null;
  const top = active[0];
  const style = LEVEL_STYLES[top.level];

  const dismiss = () => {
    const next = [...dismissed, top.id];
    setDismissed(next);
    try {
      sessionStorage.setItem('pp_ann_dismissed', JSON.stringify(next));
    } catch {
      /* noop */
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: 'auto' }}
        exit={{ opacity: 0, height: 0 }}
        className="overflow-hidden"
      >
        <div className={cn('glass mx-auto mt-3 flex max-w-5xl items-center gap-3 rounded-2xl border px-4 py-3', style.border, style.bg)}>
          <Megaphone className={cn('h-4 w-4 shrink-0', style.icon)} />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-white">{top.title}</p>
            <p className="truncate text-xs text-slate-300">{top.body}</p>
          </div>
          <span className="hidden items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-slate-300 sm:inline-flex">
            <Bell className="h-3 w-3" /> Thông báo
          </span>
          <button
            onClick={dismiss}
            aria-label="Đóng thông báo"
            className="rounded-full p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
