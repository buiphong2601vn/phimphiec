'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { MovieCard } from '@/components/movie/MovieCard';
import { FilterMatrix, DEFAULT_FILTERS, type FilterValues } from './FilterMatrix';
import { EmptyState, ErrorState } from '@/components/ui/Feedback';
import { GridSkeleton } from '@/components/ui/Skeletons';
import { useAsync } from '@/hooks/useApi';
import { filterByAudio, type ListParams } from '@/lib/kkphim';
import type { AudioFilter, MovieSummary, Paged, SortField } from '@/lib/types';import { cn } from '@/lib/utils';

interface ListBrowserProps {
  title: string;
  subtitle?: string;
  basePath: string;
  /** Stable identity for the loader (e.g. list type or slug) to key fetches. */
  loaderId: string;
  loader: (params: ListParams) => Promise<Paged<MovieSummary>>;
  enable: { category?: boolean; country?: boolean; year?: boolean; audio?: boolean };
}

const PER_PAGE = 24;

export function ListBrowser({ title, subtitle, basePath, loaderId, loader, enable }: ListBrowserProps) {
  const router = useRouter();
  const loaderRef = useRef(loader);
  loaderRef.current = loader;
  const [filters, setFilters] = useState<FilterValues>(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);

  const { data, loading, error, reload } = useAsync(
    () =>
      loaderRef.current({
        page,
        limit: PER_PAGE,
        sortField: filters.sort,
        category: enable.category ? filters.category || undefined : undefined,
        country: enable.country ? filters.country || undefined : undefined,
        year: filters.year || undefined,
      }),
    [page, filters.category, filters.country, filters.year, filters.sort, loaderId],
  );

  const items = useMemo(() => filterByAudio(data?.items ?? [], filters.audio), [data, filters.audio]);

  const update = (patch: Partial<FilterValues>) => {
    setFilters((f) => ({ ...f, ...patch }));
    setPage(1);
  };

  /* Khôi phục bộ lọc/phân trang từ URL khi vào trang (F5, chia sẻ link) */
  const restored = useRef(false);
  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    const q = new URLSearchParams(window.location.search);
    const next: Partial<FilterValues> = {};
    const cat = q.get('the-loai');
    if (cat) next.category = cat;
    const cou = q.get('quoc-gia');
    if (cou) next.country = cou;
    const yr = q.get('nam');
    if (yr) next.year = yr;
    const au = q.get('am-thanh');
    if (au === 'dub' || au === 'sub') next.audio = au;
    const so = q.get('sap-xep');
    if (so) next.sort = so as SortField;
    if (Object.keys(next).length > 0) setFilters((f) => ({ ...f, ...next }));
    const pg = Number(q.get('trang'));
    if (Number.isInteger(pg) && pg > 1) setPage(pg);
  }, []);

  /* Reflect filter state into the URL for shareable links */
  useEffect(() => {
    const q = new URLSearchParams();
    if (filters.category) q.set('the-loai', filters.category);
    if (filters.country) q.set('quoc-gia', filters.country);
    if (filters.year) q.set('nam', filters.year);
    if (filters.audio !== 'all') q.set('am-thanh', filters.audio);
    if (filters.sort !== 'modified.time') q.set('sap-xep', filters.sort);
    if (page > 1) q.set('trang', String(page));
    const qs = q.toString();
    router.replace(qs ? `${basePath}?${qs}` : basePath, { scroll: false });
  }, [filters, page, basePath, router]);

  const totalPages = data?.totalPages ?? 1;

  return (
    <div className="space-y-6 py-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-white md:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-400">{subtitle}</p>}
      </div>

      <FilterMatrix values={filters} onChange={update} enable={enable} audioNote={enable.audio} />

      {loading ? (
        <GridSkeleton count={18} />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : items.length === 0 ? (
        <EmptyState
          title="Không có phim khớp bộ lọc"
          description="Thử bỏ vài điều kiện lọc hoặc đổi sang sắp xếp khác để mở rộng kết quả."
        />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {items.map((m, i) => (
              <MovieCard key={`${m.slug}-${i}`} movie={m} index={i} />
            ))}
          </div>

          {totalPages > 1 && (
            <Pagination page={page} totalPages={Math.min(totalPages, 100)} onChange={setPage} />
          )}
        </>
      )}
    </div>
  );
}

function Pagination({ page, totalPages, onChange }: { page: number; totalPages: number; onChange: (p: number) => void }) {
  const window = useMemo(() => {
    const pages: (number | '…')[] = [];
    const push = (p: number | '…') => pages.push(p);
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) push(i);
      return pages;
    }
    push(1);
    if (page > 3) push('…');
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) push(i);
    if (page < totalPages - 2) push('…');
    push(totalPages);
    return pages;
  }, [page, totalPages]);

  return (
    <nav className="flex flex-wrap items-center justify-center gap-1.5 pt-2" aria-label="Phân trang">
      <button
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className="btn-glass h-10 w-10 !p-0 disabled:opacity-40"
        aria-label="Trang trước"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      {window.map((p, i) =>
        p === '…' ? (
          <span key={`e${i}`} className="px-2 text-slate-500">…</span>
        ) : (
          <button
            key={p}
            onClick={() => onChange(p)}
            className={cn(
              'h-10 min-w-10 rounded-full border px-3 text-sm font-bold transition',
              p === page
                ? 'border-transparent text-white shadow-glow-accent'
                : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/15',
            )}
            style={p === page ? { background: 'linear-gradient(135deg, rgb(var(--accent-rgb)), #0284c7)' } : undefined}
          >
            {p}
          </button>
        ),
      )}
      <button
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        className="btn-glass h-10 w-10 !p-0 disabled:opacity-40"
        aria-label="Trang sau"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
