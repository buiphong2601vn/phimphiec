'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Info, Play, Star } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { HeroSkeleton } from '@/components/ui/Skeletons';
import { useSettingsStore } from '@/lib/store/settings';
import type { MovieSummary } from '@/lib/types';
import { episodeProgressText, isUpcoming, typeLabel } from '@/lib/utils';

const SLIDE_MS = 6500;

export function HeroSlider({ movies, loading }: { movies: MovieSummary[]; loading: boolean }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduceMotion = useSettingsStore((s) => s.reduceMotion);
  const slides = movies.slice(0, 6);

  useEffect(() => {
    if (paused || slides.length <= 1 || reduceMotion) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % slides.length), SLIDE_MS);
    return () => clearInterval(t);
  }, [paused, slides.length, reduceMotion]);

  if (loading || slides.length === 0) return <HeroSkeleton />;

  const movie = slides[index % slides.length];
  const progress = episodeProgressText(movie);
  const upcoming = isUpcoming(movie);

  return (
    <section
      className="relative h-[74vh] min-h-[500px] w-full overflow-hidden rounded-3xl border border-white/10 shadow-glass-lg"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Backdrop crossfade */}
      <AnimatePresence mode="popLayout">
        <motion.div
          key={movie.slug}
          initial={{ opacity: 0, scale: reduceMotion ? 1 : 1.06 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0.01 : 0.9, ease: 'easeOut' }}
          className="absolute inset-0"
        >
          {movie.thumbUrl && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={movie.thumbUrl} alt="" className="h-full w-full object-cover" />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Legibility gradients */}
      <div className="absolute inset-0 bg-gradient-to-t from-abyss via-abyss/55 to-abyss/10" />
      <div className="absolute inset-0 bg-gradient-to-r from-abyss/85 via-transparent to-transparent" />

      {/* Content */}
      <div className="absolute inset-x-0 bottom-0 p-6 md:p-14">
        <AnimatePresence mode="wait">
          <motion.div
            key={movie.slug}
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="max-w-2xl"
          >
            <div className="mb-3 flex flex-wrap items-center gap-2">
              {upcoming ? (
                <span
                  className="badge-upcoming rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-white"
                  style={{ background: 'linear-gradient(135deg, rgb(var(--accent-rgb)), #0284c7)' }}
                >
                  Sắp Chiếu
                </span>
              ) : (
                <span className="chip !bg-white/15 !px-3 !py-1 font-extrabold text-white">{typeLabel(movie.type)}</span>
              )}
              {movie.quality && <span className="chip !bg-white/15">{movie.quality}</span>}
              {movie.lang && <span className="chip !bg-white/15">{movie.lang}</span>}
              {movie.year && <span className="chip !bg-white/15">{movie.year}</span>}
              {progress && (
                <span className="chip !px-3 font-extrabold text-white" style={{ background: 'linear-gradient(135deg, rgb(var(--accent-rgb)), #0284c7)' }}>
                  {progress}
                </span>
              )}
            </div>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-white drop-shadow-lg md:text-5xl">
              {movie.name}
            </h1>
            {movie.originName && (
              <p className="mt-1.5 text-sm font-semibold text-slate-300 md:text-base">{movie.originName}</p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-slate-300">
              {movie.rating ? (
                <span className="inline-flex items-center gap-1.5 font-bold text-amber-300">
                  <Star className="h-4 w-4 fill-amber-300" /> {movie.rating.toFixed(1)}
                </span>
              ) : null}
              {movie.time && <span>{movie.time}</span>}
              {movie.episodeCurrent && <span>· {movie.episodeCurrent}</span>}
              {movie.categories.length > 0 && (
                <span className="hidden sm:inline">· {movie.categories.slice(0, 3).map((c) => c.name).join(', ')}</span>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link href={`/phim/${movie.slug}`} className="btn-accent px-7 py-3.5 text-sm">
                <Play className="h-4 w-4 fill-white" /> Xem Phim Ngay
              </Link>
              <Link href={`/phim/${movie.slug}`} className="btn-glass px-6 py-3.5 text-sm">
                <Info className="h-4 w-4" /> Chi tiết
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Indicators */}
      <div className="absolute bottom-5 right-6 z-10 flex items-center gap-2 md:right-14">
        {slides.map((s, i) => (
          <button
            key={s.slug}
            onClick={() => setIndex(i)}
            aria-label={`Slide ${i + 1}`}
            className="group relative h-2 overflow-hidden rounded-full bg-white/25 transition-all"
            style={{ width: i === index ? 36 : 10 }}
          >
            {i === index && (
              <motion.span
                key={`${s.slug}-${paused}`}
                initial={{ width: paused || reduceMotion ? '100%' : 0 }}
                animate={{ width: '100%' }}
                transition={{ duration: paused || reduceMotion ? 0 : SLIDE_MS / 1000, ease: 'linear' }}
                className="absolute inset-y-0 left-0 rounded-full"
                style={{ background: 'linear-gradient(90deg, rgb(var(--accent-rgb)), #0284c7)' }}
              />
            )}
          </button>
        ))}
      </div>
    </section>
  );
}
