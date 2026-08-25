'use client';

import { motion } from 'framer-motion';
import { History, Play, RotateCcw, X } from 'lucide-react';
import Link from 'next/link';
import { SectionHeader } from '@/components/movie/MovieRow';
import { getResumeList, episodeKey, useHistoryStore } from '@/lib/store/history';
import { useAuthStore, historyKey } from '@/lib/store/auth';
import type { WatchEntry } from '@/lib/types';
import { formatTime } from '@/lib/utils';

function ResumeCard({ entry, onRemove }: { entry: WatchEntry; onRemove: () => void }) {
  const progress = entry.episodes[episodeKey(entry.lastServer, entry.lastEpisode)];
  const pct = progress && progress.duration > 0 ? Math.min(100, (progress.currentTime / progress.duration) * 100) : 0;
  const watchHref = `/xem/${entry.movie.slug}?sv=${entry.lastServer}&ep=${entry.lastEpisode}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      data-ctx-movie={entry.movie.slug}
      data-ctx-movie-name={entry.movie.name}
      className="group relative w-64 shrink-0 sm:w-72"
    >
      <Link href={watchHref} className="block">
        <div className="relative aspect-video overflow-hidden rounded-2xl border border-white/10 shadow-glass">
          {entry.movie.thumbUrl && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={entry.movie.thumbUrl}
              alt={entry.movie.name}
              loading="lazy"
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-abyss/95 via-abyss/25 to-transparent" />
          <div className="absolute inset-0 flex items-center justify-center opacity-0 transition group-hover:opacity-100">
            <span
              className="flex h-12 w-12 items-center justify-center rounded-full shadow-glow-accent"
              style={{ background: 'linear-gradient(135deg, rgb(var(--accent-rgb)), #0284c7)' }}
            >
              <Play className="ml-0.5 h-5 w-5 fill-white text-white" />
            </span>
          </div>
          <div className="absolute inset-x-0 bottom-0 p-3">
            <p className="line-clamp-1 text-sm font-bold text-white">{entry.movie.name}</p>
            <p className="mt-0.5 text-xs text-slate-300">
              {progress ? (
                <>
                  Tập {entry.lastEpisode + 1} · {formatTime(progress.currentTime)}
                  {progress.duration > 0 ? ` / ${formatTime(progress.duration)}` : ''}
                </>
              ) : (
                'Bắt đầu xem'
              )}
            </p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full"
                style={{ width: `${pct}%`, background: 'linear-gradient(90deg, rgb(var(--accent-rgb)), #0284c7)', boxShadow: '0 0 10px rgb(var(--accent-rgb) / 0.8)' }}
              />
            </div>
          </div>
        </div>
      </Link>
      <button
        onClick={onRemove}
        aria-label="Xóa khỏi danh sách"
        className="glass absolute right-2 top-2 rounded-full p-1.5 text-slate-300 opacity-0 transition hover:text-red-300 group-hover:opacity-100"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </motion.div>
  );
}

/** "Tiếp tục xem" shelf — exact episode timestamps per profile. */
export function ContinueWatching() {
  const user = useAuthStore((s) => s.currentUser);
  const key = historyKey(user);
  const byUser = useHistoryStore((s) => s.byUser);
  const removeEntry = useHistoryStore((s) => s.removeEntry);
  const clearAll = useHistoryStore((s) => s.clearAll);

  const entries = getResumeList(key).slice(0, 12);
  if (entries.length === 0) return null;

  return (
    <section>
      <SectionHeader
        title="Tiếp tục xem"
        icon={<History className="h-4 w-4" />}
        href={undefined}
      />
      <div className="no-scrollbar flex gap-4 overflow-x-auto pb-2 pt-1">
        {entries.map((e) => (
          <ResumeCard key={e.movie.slug} entry={e} onRemove={() => removeEntry(key, e.movie.slug)} />
        ))}
      </div>
      <button
        onClick={() => clearAll(key)}
        className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-red-300"
      >
        <RotateCcw className="h-3.5 w-3.5" /> Xóa toàn bộ tiến độ xem
      </button>
    </section>
  );
}
