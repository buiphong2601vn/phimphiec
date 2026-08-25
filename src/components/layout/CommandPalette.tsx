'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Clock, Flame, Search, Trash2, TrendingUp, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { SearchRowSkeleton } from '@/components/ui/Skeletons';
import { useDebounce } from '@/hooks/useApi';
import { searchMovies, TRENDING_KEYWORDS } from '@/lib/kkphim';
import { useAdminStore } from '@/lib/store/admin';
import { useSearchStore } from '@/lib/store/search';
import { useUIStore } from '@/lib/store/ui';
import type { MovieSummary } from '@/lib/types';
import { typeLabel } from '@/lib/utils';

const QUICK_LINKS = [
  { label: 'Trang chủ', href: '/' },
  { label: 'Phim Lẻ', href: '/danh-sach/phim-le' },
  { label: 'Phim Bộ', href: '/danh-sach/phim-bo' },
  { label: 'TV Shows', href: '/danh-sach/tv-shows' },
  { label: 'Cài đặt', href: '/cai-dat' },
];

export function CommandPalette() {
  const open = useUIStore((s) => s.paletteOpen);
  const setPalette = useUIStore((s) => s.setPalette);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<MovieSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const debounced = useDebounce(query, 350);
  const recent = useSearchStore((s) => s.recent);
  const addRecent = useSearchStore((s) => s.add);
  const removeRecent = useSearchStore((s) => s.remove);
  const clearRecent = useSearchStore((s) => s.clear);
  const addLog = useAdminStore((s) => s.addLog);

  /* Global ⌘K / Ctrl+K */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPalette(!useUIStore.getState().paletteOpen);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setPalette]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setResults([]);
      setError(false);
      setTimeout(() => inputRef.current?.focus(), 60);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  /* Instant debounced search */
  useEffect(() => {
    const q = debounced.trim();
    if (!q) {
      setResults([]);
      setLoading(false);
      return;
    }
    let alive = true;
    setLoading(true);
    setError(false);
    searchMovies(q, 1, 8)
      .then((res) => {
        if (alive) {
          setResults(res.items);
          setLoading(false);
        }
      })
      .catch(() => {
        if (alive) {
          setError(true);
          setLoading(false);
        }
      });
    return () => {
      alive = false;
    };
  }, [debounced]);

  const submit = useCallback(
    (q: string) => {
      const query = q.trim();
      if (!query) return;
      addRecent(query);
      addLog('info', 'search', `Tìm kiếm: "${query}"`);
      setPalette(false);
      router.push(`/tim-kiem?q=${encodeURIComponent(query)}`);
    },
    [addRecent, addLog, router, setPalette],
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-start justify-center bg-abyss/70 p-4 pt-[8vh] backdrop-blur-md"
          onClick={() => setPalette(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className="glass-strong specular w-full max-w-2xl overflow-hidden rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Input */}
            <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
              <Search className="h-5 w-5 shrink-0" style={{ color: 'rgb(var(--accent-rgb))' }} />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') submit(query);
                  if (e.key === 'Escape') setPalette(false);
                }}
                placeholder="Tìm phim, tên tiếng Anh, thể loại..."
                className="w-full bg-transparent text-base text-white placeholder-slate-500 outline-none"
              />
              <button
                onClick={() => setPalette(false)}
                className="rounded-full border border-white/15 bg-white/10 p-1.5 text-slate-400 transition hover:bg-white/20 hover:text-white"
                aria-label="Đóng"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-4">
              {/* Search results */}
              {query.trim() ? (
                <>
                  {loading && <SearchRowSkeleton count={5} />}
                  {!loading && error && (
                    <p className="px-2 py-6 text-center text-sm text-slate-400">
                      Không tải được kết quả từ KKPhim. Thử lại sau ít phút.
                    </p>
                  )}
                  {!loading && !error && results.length === 0 && (
                    <p className="px-2 py-6 text-center text-sm text-slate-400">
                      Không tìm thấy phim khớp với “{query}”.
                    </p>
                  )}
                  {!loading && results.length > 0 && (
                    <div className="space-y-1">
                      {results.map((m) => (
                        <Link
                          key={m.slug}
                          href={`/phim/${m.slug}`}
                          onClick={() => {
                            addRecent(query.trim());
                            setPalette(false);
                          }}
                          className="group flex items-center gap-3 rounded-2xl p-2 transition hover:bg-white/10"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={m.posterUrl}
                            alt={m.name}
                            loading="lazy"
                            className="h-16 w-11 shrink-0 rounded-lg border border-white/10 object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold text-white group-hover:text-accent">{m.name}</p>
                            <p className="truncate text-xs text-slate-400">{m.originName}</p>
                            <div className="mt-1 flex flex-wrap items-center gap-1.5">
                              {m.year && <span className="chip">{m.year}</span>}
                              <span className="chip">{typeLabel(m.type)}</span>
                              {m.time && <span className="chip">{m.time}</span>}
                              {m.quality && <span className="chip">{m.quality}</span>}
                            </div>
                          </div>
                        </Link>
                      ))}
                      <button
                        onClick={() => submit(query)}
                        className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/15 hover:text-white"
                      >
                        Xem tất cả kết quả cho “{query}” →
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <>
                  {/* Recent searches */}
                  {recent.length > 0 && (
                    <div className="mb-4">
                      <div className="mb-2 flex items-center justify-between px-2">
                        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                          <Clock className="h-3.5 w-3.5" /> Tìm kiếm gần đây
                        </p>
                        <button
                          onClick={clearRecent}
                          className="flex items-center gap-1 text-xs font-semibold text-slate-400 transition hover:text-red-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Xóa hết
                        </button>
                      </div>
                      <div className="space-y-0.5">
                        {recent.map((q) => (
                          <div key={q} className="group flex items-center">
                            <button
                              onClick={() => submit(q)}
                              className="flex flex-1 items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-sm text-slate-200 transition hover:bg-white/10"
                            >
                              <Clock className="h-4 w-4 shrink-0 text-slate-500" /> {q}
                            </button>
                            <button
                              onClick={() => removeRecent(q)}
                              aria-label={`Xóa ${q}`}
                              className="rounded-full p-1.5 text-slate-500 opacity-0 transition hover:bg-white/10 hover:text-red-300 group-hover:opacity-100"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Trending */}
                  <div className="mb-4">
                    <p className="mb-2 flex items-center gap-1.5 px-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                      <Flame className="h-3.5 w-3.5 text-orange-400" /> Từ khóa thịnh hành
                    </p>
                    <div className="flex flex-wrap gap-1.5 px-2">
                      {TRENDING_KEYWORDS.map((k) => (
                        <button
                          key={k}
                          onClick={() => submit(k)}
                          className="chip transition hover:bg-white/20 hover:text-white"
                        >
                          <TrendingUp className="h-3 w-3" /> {k}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Quick links */}
                  <div>
                    <p className="mb-2 px-2 text-xs font-bold uppercase tracking-wider text-slate-400">Truy cập nhanh</p>
                    {QUICK_LINKS.map((l) => (
                      <Link
                        key={l.href}
                        href={l.href}
                        onClick={() => setPalette(false)}
                        className="block rounded-2xl px-3 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
                      >
                        {l.label}
                      </Link>
                    ))}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
