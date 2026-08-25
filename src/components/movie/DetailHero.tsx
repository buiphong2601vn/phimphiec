'use client';

import { motion } from 'framer-motion';
import { Bookmark, BookmarkCheck, CalendarDays, Clapperboard, Clock, Film, Globe2, Play, Star, Youtube } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { StarRating } from '@/components/ui/Feedback';
import { episodeKey, useHistoryStore } from '@/lib/store/history';
import { historyKey, useAuthStore } from '@/lib/store/auth';
import type { MovieDetail } from '@/lib/types';
import { cn, formatTime, stripHtml, toEmbeddableTrailer, typeLabel } from '@/lib/utils';

export function DetailHero({ detail }: { detail: MovieDetail }) {
  const user = useAuthStore((s) => s.currentUser);
  const favKey = historyKey(user);
  const favorites = useHistoryStore((s) => s.favorites[favKey]);
  const toggleFavorite = useHistoryStore((s) => s.toggleFavorite);
  const byUser = useHistoryStore((s) => s.byUser);
  const [trailerOpen, setTrailerOpen] = useState(false);

  const isFav = (favorites ?? []).some((m) => m.slug === detail.slug);
  const entry = byUser[favKey]?.[detail.slug];
  const savedProgress = entry
    ? entry.episodes[episodeKey(entry.lastServer, entry.lastEpisode)]
    : undefined;
  const resumePct =
    savedProgress && savedProgress.duration > 0
      ? Math.min(100, (savedProgress.currentTime / savedProgress.duration) * 100)
      : 0;

  const hasServers = detail.servers.length > 0;
  const watchHref = entry
    ? `/xem/${detail.slug}?sv=${entry.lastServer}&ep=${entry.lastEpisode}`
    : hasServers
      ? `/xem/${detail.slug}`
      : null;
  const trailer = toEmbeddableTrailer(detail.trailerUrl);
  const hasTrailer = !!trailer || /youtu/.test(detail.trailerUrl ?? '');

  return (
    <section className="relative overflow-hidden rounded-3xl border border-white/10 shadow-glass-lg">
      {/* Ambient backdrop */}
      <div className="absolute inset-0">
        {detail.thumbUrl && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={detail.thumbUrl} alt="" className="h-full w-full scale-110 object-cover opacity-40 blur-md" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-abyss via-abyss/80 to-abyss/40" />
      </div>

      <div className="relative flex flex-col gap-6 p-6 md:flex-row md:p-10">
        {/* Poster */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 22 }}
          className="mx-auto w-48 shrink-0 md:mx-0 md:w-60"
        >
          <div className="overflow-hidden rounded-2xl border border-white/15 shadow-glass-lg">
            {detail.posterUrl && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={detail.posterUrl} alt={detail.name} className="w-full object-cover" />
            )}
          </div>
          {resumePct > 0 && (
            <div className="mt-3">
              <div className="h-1.5 overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${resumePct}%`, background: 'linear-gradient(90deg, rgb(var(--accent-rgb)), #0284c7)' }}
                />
              </div>
              <p className="mt-1.5 text-center text-xs text-slate-400">
                Đang xem Tập {entry!.lastEpisode + 1} · {formatTime(savedProgress!.currentTime)}
              </p>
            </div>
          )}
        </motion.div>

        {/* Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 24, delay: 0.08 }}
          className="min-w-0 flex-1"
        >
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="chip !bg-white/15 font-extrabold text-white">{typeLabel(detail.type)}</span>
            {detail.quality && <span className="chip !bg-white/15">{detail.quality}</span>}
            {detail.lang && <span className="chip !bg-white/15">{detail.lang}</span>}
            {detail.chieurap && (
              <span className="chip !bg-fuchsia-500/30 font-extrabold text-fuchsia-200">Chiếu Rạp</span>
            )}
          </div>

          <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-white md:text-4xl">
            {detail.name}
          </h1>
          {detail.originName && <p className="mt-1 text-base font-semibold text-slate-300">{detail.originName}</p>}

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-300">
            <StarRating rating={detail.rating} size="md" />
            {detail.year && (
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-4 w-4 text-slate-500" /> {detail.year}
              </span>
            )}
            {detail.time && (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-slate-500" /> {detail.time}
              </span>
            )}
            {detail.episodeCurrent && (
              <span className="inline-flex items-center gap-1.5">
                <Film className="h-4 w-4 text-slate-500" /> {detail.episodeCurrent}
                {detail.episodeTotal ? ` / ${detail.episodeTotal}` : ''}
              </span>
            )}
            {detail.view ? (
              <span className="inline-flex items-center gap-1.5">
                <Star className="h-4 w-4 text-slate-500" /> {detail.view.toLocaleString('vi-VN')} lượt xem
              </span>
            ) : null}
          </div>

          {/* Genres / countries */}
          <div className="mt-4 space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {detail.categories.map((c) => (
                <Link key={c.slug} href={`/the-loai/${c.slug}`} className="chip transition hover:bg-white/25 hover:text-white">
                  {c.name}
                </Link>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <Globe2 className="h-3.5 w-3.5 text-slate-500" />
              {detail.countries.map((c) => (
                <Link key={c.slug} href={`/quoc-gia/${c.slug}`} className="chip !border-transparent !bg-transparent !px-1 text-slate-400 transition hover:text-accent">
                  {c.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Synopsis */}
          {detail.content && (
            <p className="mt-4 line-clamp-3 max-w-2xl text-sm leading-relaxed text-slate-300">
              {stripHtml(detail.content)}
            </p>
          )}

          {/* Cast */}
          {(detail.actor.length > 0 || detail.director.length > 0) && (
            <div className="mt-3 text-sm text-slate-400">
              {detail.director.length > 0 && !detail.director.includes('Đang cập nhật') && (
                <p>
                  <span className="font-bold text-slate-300">Đạo diễn:</span> {detail.director.join(', ')}
                </p>
              )}
              {detail.actor.length > 0 && (
                <p className="mt-1">
                  <span className="font-bold text-slate-300">Diễn viên:</span> {detail.actor.join(', ')}
                </p>
              )}
            </div>
          )}

          {/* CTAs */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {watchHref ? (
              <Link href={watchHref} className="btn-accent px-7 py-3.5 text-sm">
                <Play className="h-4 w-4 fill-white" />
                {entry ? `Tiếp tục — Tập ${entry.lastEpisode + 1}` : 'Xem Phim Ngay'}
              </Link>
            ) : (
              <span className="btn-glass cursor-not-allowed px-7 py-3.5 text-sm opacity-60">
                Chưa có nguồn phát
              </span>
            )}

            {hasTrailer && (
              <button onClick={() => setTrailerOpen(true)} className="btn-glass px-6 py-3.5 text-sm">
                <Youtube className="h-4 w-4 text-red-400" /> Trailer
              </button>
            )}

            <button
              onClick={() => toggleFavorite(favKey, detail)}
              aria-label="Yêu thích"
              className={cn(
                'btn-glass h-[52px] w-[52px] p-0',
                isFav && '!border-transparent text-white shadow-glow-accent',
              )}
              style={isFav ? { background: 'linear-gradient(135deg, rgb(var(--accent-rgb)), #0284c7)' } : undefined}
            >
              {isFav ? <BookmarkCheck className="h-5 w-5" /> : <Bookmark className="h-5 w-5" />}
            </button>
          </div>
        </motion.div>
      </div>

      {/* Trailer modal */}
      <Modal open={trailerOpen} onClose={() => setTrailerOpen(false)} title={`Trailer — ${detail.name}`} wide className="!p-3">
        <div className="aspect-video w-full overflow-hidden rounded-2xl bg-black">
          {trailer ? (
            <iframe
              src={trailer}
              title="Trailer"
              className="h-full w-full"
              allow="autoplay; encrypted-media; fullscreen"
              allowFullScreen
            />
          ) : (
            <div className="flex h-full items-center justify-center gap-2 text-slate-400">
              <Clapperboard className="h-6 w-6" /> Không thể phát trailer từ nguồn này
            </div>
          )}
        </div>
      </Modal>
    </section>
  );
}
