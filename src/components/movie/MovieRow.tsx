'use client';

import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useRef, type ReactNode } from 'react';
import { MovieCard } from './MovieCard';
import { ErrorState } from '@/components/ui/Feedback';
import { RowSkeleton } from '@/components/ui/Skeletons';
import type { MovieSummary } from '@/lib/types';

interface MovieRowProps {
  title: string;
  icon?: ReactNode;
  movies: MovieSummary[];
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  href?: string;
}

export function MovieRow({ title, icon, movies, loading, error, onRetry, href }: MovieRowProps) {
  const scroller = useRef<HTMLDivElement>(null);

  const scroll = (dir: 1 | -1) => {
    scroller.current?.scrollBy({ left: dir * scroller.current.clientWidth * 0.8, behavior: 'smooth' });
  };

  if (error) {
    return (
      <section>
        <SectionHeader title={title} icon={icon} href={href} />
        <ErrorState message={error} onRetry={onRetry} />
      </section>
    );
  }

  return (
    <section className="group/row">
      <SectionHeader title={title} icon={icon} href={href} />
      <div className="relative">
        <div
          ref={scroller}
          className="no-scrollbar -mx-1 flex snap-x gap-4 overflow-x-auto scroll-smooth px-1 pb-2 pt-1"
        >
          {loading ? (
            <RowSkeleton />
          ) : (
            movies.map((m, i) => (
              <div key={m.slug} className="snap-start">
                <MovieCard movie={m} index={i} />
              </div>
            ))
          )}
        </div>

        {!loading && movies.length > 4 && (
          <>
            <button
              onClick={() => scroll(-1)}
              aria-label="Trước"
              className="glass absolute -left-2 top-1/2 z-10 hidden -translate-y-1/2 rounded-full p-2.5 text-white opacity-0 transition group-hover/row:opacity-100 md:block"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={() => scroll(1)}
              aria-label="Sau"
              className="glass absolute -right-2 top-1/2 z-10 hidden -translate-y-1/2 rounded-full p-2.5 text-white opacity-0 transition group-hover/row:opacity-100 md:block"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>
    </section>
  );
}

export function SectionHeader({ title, icon, href }: { title: string; icon?: ReactNode; href?: string }) {
  return (
    <div className="mb-3 flex items-center gap-2.5">
      {icon && (
        <span
          className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/15 text-white"
          style={{ background: 'linear-gradient(135deg, rgb(var(--accent-rgb) / 0.35), rgba(2,132,199,0.35))' }}
        >
          {icon}
        </span>
      )}
      <h2 className="text-lg font-extrabold tracking-tight text-white md:text-xl">{title}</h2>
      {href && (
        <Link
          href={href}
          className="ml-auto text-xs font-bold text-slate-400 transition hover:text-accent"
        >
          Xem tất cả →
        </Link>
      )}
    </div>
  );
}
