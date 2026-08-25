'use client';

import { motion } from 'framer-motion';
import { Clapperboard, Play, Star } from 'lucide-react';
import Link from 'next/link';
import type { MovieSummary } from '@/lib/types';
import { cn, episodeProgressText, isUpcoming, typeLabel } from '@/lib/utils';

interface MovieCardProps {
  movie: MovieSummary;
  index?: number;
}

export function MovieCard({ movie, index = 0 }: MovieCardProps) {
  const upcoming = isUpcoming(movie);
  const progress = episodeProgressText(movie);

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.04, 0.4), type: 'spring', stiffness: 260, damping: 24 }}
      whileHover={{ y: -8 }}
      data-ctx-movie={movie.slug}
      data-ctx-movie-name={movie.name}
      className="group w-[var(--card-w)] shrink-0"
    >
      <Link href={`/phim/${movie.slug}`} className="block">
        <div className="relative aspect-[2/3] overflow-hidden rounded-2xl border border-white/10 bg-white/5 shadow-glass">
          {movie.posterUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={movie.posterUrl}
              alt={movie.name}
              loading="lazy"
              className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-slate-600">
              <Clapperboard className="h-10 w-10" />
            </div>
          )}

          {/* top badges */}
          <div className="absolute left-2 top-2 flex flex-col items-start gap-1.5">
            {upcoming ? (
              <span className="badge-upcoming rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-white" style={{ background: 'linear-gradient(135deg, rgb(var(--accent-rgb)), #0284c7)' }}>
                Sắp Chiếu
              </span>
            ) : (
              movie.quality && (
                <span className="rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-extrabold text-white backdrop-blur-md">
                  {movie.quality}
                </span>
              )
            )}
            {movie.chieurap && (
              <span className="rounded-full bg-fuchsia-500/80 px-2 py-0.5 text-[10px] font-extrabold text-white backdrop-blur-md">
                Chiếu Rạp
              </span>
            )}
          </div>

          {/* episode progress corner */}
          {progress && (
            <span
              className="absolute right-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-extrabold text-white backdrop-blur-md"
              style={{ background: 'linear-gradient(135deg, rgb(var(--accent-rgb) / 0.9), rgba(2,132,199,0.9))' }}
            >
              {progress}
            </span>
          )}

          {/* rating */}
          {movie.rating ? (
            <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-bold text-amber-300 backdrop-blur-md">
              <Star className="h-3 w-3 fill-amber-300" /> {movie.rating.toFixed(1)}
            </span>
          ) : null}

          {/* hover overlay */}
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-t from-abyss/90 via-abyss/20 to-transparent opacity-0 transition duration-300 group-hover:opacity-100">
            <motion.span
              initial={false}
              className="flex h-14 w-14 items-center justify-center rounded-full border border-white/30 shadow-glow-accent"
              style={{ background: 'linear-gradient(135deg, rgb(var(--accent-rgb) / 0.9), rgba(2,132,199,0.9))' }}
            >
              <Play className="ml-0.5 h-6 w-6 fill-white text-white" />
            </motion.span>
          </div>
        </div>

        <div className="mt-2 px-0.5">
          <p className="movie-title line-clamp-2 text-sm font-bold leading-snug text-slate-100 transition group-hover:text-accent">
            {movie.name}
          </p>
          <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
            {movie.year ?? typeLabel(movie.type)}
            {movie.year && movie.originName ? ` · ${movie.originName}` : ''}
          </p>
        </div>
      </Link>
    </motion.div>
  );
}

/** Compact card for grid layouts (fills the cell width). */
export function MovieGridCard({ movie, index = 0 }: MovieCardProps) {
  return (
    <div className={cn('w-full')}>
      <MovieCard movie={movie} index={index} />
    </div>
  );
}
