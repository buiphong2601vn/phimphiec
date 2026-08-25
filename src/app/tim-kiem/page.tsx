'use client';

import { Clock, Search, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { MovieCard } from '@/components/movie/MovieCard';
import { EmptyState, ErrorState } from '@/components/ui/Feedback';
import { GridSkeleton } from '@/components/ui/Skeletons';
import { Button } from '@/components/ui/Controls';
import { useAsync } from '@/hooks/useApi';
import { searchMovies, TRENDING_KEYWORDS } from '@/lib/kkphim';
import { useSearchStore } from '@/lib/store/search';

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="py-8"><GridSkeleton count={12} /></div>}>
      <SearchInner />
    </Suspense>
  );
}

function SearchInner() {
  const params = useSearchParams();
  const q = (params.get('q') ?? '').trim();
  const recent = useSearchStore((s) => s.recent);
  const removeRecent = useSearchStore((s) => s.remove);

  const results = useAsync(() => searchMovies(q, 1, 48), [q]);

  return (
    <div className="space-y-6 py-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-white md:text-3xl">
          {q ? (
            <>
              Kết quả cho <span className="glow-text" style={{ color: 'rgb(var(--accent-rgb))' }}>“{q}”</span>
            </>
          ) : (
            'Tìm kiếm phim'
          )}
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          {results.data ? `${results.data.totalItems.toLocaleString('vi-VN')} kết quả từ KKPhim API` : 'Nhấn ⌘K / Ctrl+K bất cứ lúc nào để tìm nhanh.'}
        </p>
      </div>

      {!q && (
        <>
          {recent.length > 0 && (
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                <Clock className="h-3.5 w-3.5" /> Tìm kiếm gần đây
              </p>
              <div className="flex flex-wrap gap-1.5">
                {recent.map((r) => (
                  <span key={r} className="group relative">
                    <Link href={`/tim-kiem?q=${encodeURIComponent(r)}`} className="chip transition hover:bg-white/25 hover:text-white">
                      {r}
                    </Link>
                    <button
                      onClick={() => removeRecent(r)}
                      aria-label={`Xóa ${r}`}
                      className="absolute -right-1.5 -top-1.5 hidden rounded-full bg-red-500 p-0.5 text-white group-hover:block"
                    >
                      <Trash2 className="h-2.5 w-2.5" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Thịnh hành</p>
            <div className="flex flex-wrap gap-1.5">
              {TRENDING_KEYWORDS.map((k) => (
                <Link key={k} href={`/tim-kiem?q=${encodeURIComponent(k)}`} className="chip transition hover:bg-white/25 hover:text-white">
                  {k}
                </Link>
              ))}
            </div>
          </div>
        </>
      )}

      {q && (
        <>
          {results.loading && <GridSkeleton count={18} />}
          {!results.loading && results.error && <ErrorState message={results.error} onRetry={results.reload} />}
          {!results.loading && !results.error && (results.data?.items.length ?? 0) === 0 && (
            <EmptyState
              icon={<Search className="h-7 w-7" />}
              title={`Không tìm thấy phim cho “${q}”`}
              description="Kiểm tra lại từ khóa, thử tên tiếng Anh, hoặc thử các từ khóa thịnh hành bên dưới."
              action={
                <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                  {TRENDING_KEYWORDS.slice(0, 5).map((k) => (
                    <Link key={k} href={`/tim-kiem?q=${encodeURIComponent(k)}`}>
                      <Button variant="glass" size="sm">{k}</Button>
                    </Link>
                  ))}
                </div>
              }
            />
          )}
          {!results.loading && !results.error && (results.data?.items.length ?? 0) > 0 && (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {(results.data?.items ?? []).map((m, i) => (
                <MovieCard key={`${m.slug}-${i}`} movie={m} index={i} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
