'use client';

import { motion } from 'framer-motion';
import { Check, ListVideo, Server } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { episodeKey, useHistoryStore } from '@/lib/store/history';
import { historyKey, useAuthStore } from '@/lib/store/auth';
import type { Server as ServerType } from '@/lib/types';
import { cn } from '@/lib/utils';

function epLabel(name: string): string {
  const stripped = name.replace(/^t[ạa]p\s*/i, '').trim();
  return stripped.length > 0 ? stripped : name;
}

interface EpisodeMatrixProps {
  slug: string;
  servers: ServerType[];
  activeServer?: number;
  activeEpisode?: number;
  compact?: boolean;
}

/** Server tabs + episode grid with watched indicators & progress. */
export function EpisodeMatrix({ slug, servers, activeServer, activeEpisode, compact }: EpisodeMatrixProps) {
  const user = useAuthStore((s) => s.currentUser);
  const key = historyKey(user);
  const byUser = useHistoryStore((s) => s.byUser);
  const entry = byUser[key]?.[slug];
  const [tab, setTab] = useState(activeServer ?? 0);

  if (servers.length === 0) {
    return (
      <div className="glass-soft rounded-3xl px-6 py-10 text-center text-sm text-slate-400">
        Phim này chưa có nguồn phát. Hãy quay lại sau!
      </div>
    );
  }

  const server = servers[Math.min(tab, servers.length - 1)];

  return (
    <section>
      <div className="mb-3 flex items-center gap-2.5">
        <span
          className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/15"
          style={{ background: 'linear-gradient(135deg, rgb(var(--accent-rgb) / 0.35), rgba(2,132,199,0.35))' }}
        >
          <ListVideo className="h-4 w-4 text-white" />
        </span>
        <h2 className="text-lg font-extrabold tracking-tight text-white md:text-xl">Danh sách tập</h2>
        <span className="ml-auto flex items-center gap-1 text-xs text-slate-500">
          <Server className="h-3.5 w-3.5" /> {servers.length} nguồn
        </span>
      </div>

      {/* Server tabs */}
      <div className="mb-4 flex flex-wrap gap-2">
        {servers.map((s, i) => (
          <button
            key={`${s.name}-${i}`}
            onClick={() => setTab(i)}
            className={cn(
              'rounded-full border px-4 py-2 text-xs font-bold transition',
              i === tab
                ? 'border-transparent text-white shadow-glow-accent'
                : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/15',
            )}
            style={i === tab ? { background: 'linear-gradient(135deg, rgb(var(--accent-rgb)), #0284c7)' } : undefined}
          >
            {s.name} · {s.episodes.length} tập
          </button>
        ))}
      </div>

      {/* Episode grid */}
      <motion.div
        key={tab}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn(
          'glass-soft rounded-3xl p-3',
          compact ? 'max-h-64 overflow-y-auto' : 'max-h-[480px] overflow-y-auto',
        )}
      >
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-8">
          {server.episodes.map((ep, i) => {
            const p = entry?.episodes[episodeKey(tab, i)];
            const watched = p && p.duration > 0 && p.currentTime / p.duration > 0.9;
            const partialPct =
              p && p.duration > 0 && !watched ? Math.min(100, (p.currentTime / p.duration) * 100) : 0;
            const isActive = activeServer === tab && activeEpisode === i;
            return (
              <Link
                key={`${ep.slug}-${i}`}
                href={`/xem/${slug}?sv=${tab}&ep=${i}`}
                className={cn(
                  'relative flex h-11 items-center justify-center overflow-hidden rounded-xl border text-xs font-bold transition hover:-translate-y-0.5',
                  isActive
                    ? 'border-transparent text-white shadow-glow-accent'
                    : watched
                      ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                      : 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/15',
                )}
                style={isActive ? { background: 'linear-gradient(135deg, rgb(var(--accent-rgb)), #0284c7)' } : undefined}
                title={ep.name}
              >
                {watched && !isActive && <Check className="mr-1 h-3.5 w-3.5" />}
                <span className="max-w-full truncate px-1.5">{epLabel(ep.name)}</span>
                {partialPct > 0 && (
                  <span
                    className="absolute bottom-0 left-0 h-[3px]"
                    style={{ width: `${partialPct}%`, background: 'rgb(var(--accent-rgb))' }}
                  />
                )}
              </Link>
            );
          })}
        </div>
      </motion.div>
    </section>
  );
}
