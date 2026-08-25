'use client';

import { Clapperboard, Film, Flame, MonitorPlay, Sparkles, Star, Tv } from 'lucide-react';
import { useMemo } from 'react';
import { ContinueWatching } from '@/components/home/ContinueWatching';
import { HeroSlider } from '@/components/home/HeroSlider';
import { MovieRow } from '@/components/movie/MovieRow';
import { useAsync } from '@/hooks/useApi';
import { getMovieDetail, getListByType, getNewest } from '@/lib/kkphim';
import { useAdminStore } from '@/lib/store/admin';
import type { MovieDetail, MovieSummary } from '@/lib/types';
import { isUpcoming } from '@/lib/utils';

export default function HomePage() {
  const featuredSlugs = useAdminStore((s) => s.featured);

  const newest = useAsync(() => getNewest(1, 48), []);
  const phimLe = useAsync(() => getListByType('phim-le', { page: 1, limit: 18, sortField: 'modified.time' }), []);
  const phimBo = useAsync(() => getListByType('phim-bo', { page: 1, limit: 18, sortField: 'modified.time' }), []);
  const tvShows = useAsync(() => getListByType('tv-shows', { page: 1, limit: 18, sortField: 'modified.time' }), []);

  /* Admin-pinned hero overrides, resolved to summaries */
  const featured = useAsync(
    () => Promise.all(featuredSlugs.map((slug) => getMovieDetail(slug).catch(() => null))),
    [featuredSlugs.join(',')],
  );

  const newestItems = newest.data?.items ?? [];

  const heroMovies = useMemo(() => {
    const pins = (featured.data ?? []).filter((m): m is MovieDetail => !!m);
    if (pins.length > 0) return [...pins, ...newestItems.slice(0, 6 - pins.length)].filter(Boolean);
    return newestItems;
  }, [featured.data, newestItems]);

  const derived = useMemo(() => {
    const items = newestItems;
    return {
      ongoing: items.filter((m) => m.status === 'ongoing' && m.type !== 'single').slice(0, 12),
      chieurap: items.filter((m) => m.chieurap).slice(0, 12),
      upcoming: items.filter((m) => isUpcoming(m)).slice(0, 12),
      topRated: [...items].filter((m) => (m.rating ?? 0) >= 7).sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)).slice(0, 12),
    };
  }, [newestItems]);

  return (
    <div className="space-y-10 pt-2">
      <HeroSlider movies={heroMovies} loading={newest.loading && heroMovies.length === 0} />

      <ContinueWatching />

      <MovieRow
        title="Mới Cập Nhật"
        icon={<Sparkles className="h-4 w-4" />}
        movies={newestItems.slice(0, 18)}
        loading={newest.loading}
        error={newest.error}
        onRetry={newest.reload}
      />

      {derived.ongoing.length > 0 && (
        <MovieRow title="Phim Đang Chiếu" icon={<Flame className="h-4 w-4" />} movies={derived.ongoing} />
      )}

      {derived.chieurap.length > 0 && (
        <MovieRow title="Phim Chiếu Rạp" icon={<Clapperboard className="h-4 w-4" />} movies={derived.chieurap} />
      )}

      {derived.upcoming.length > 0 && (
        <MovieRow title="Phim Sắp Chiếu" icon={<Star className="h-4 w-4" />} movies={derived.upcoming} />
      )}

      {derived.topRated.length > 0 && (
        <MovieRow title="Đánh Giá Cao" icon={<Star className="h-4 w-4" />} movies={derived.topRated} />
      )}

      <MovieRow
        title="Phim Lẻ Mới"
        icon={<Film className="h-4 w-4" />}
        href="/danh-sach/phim-le"
        movies={phimLe.data?.items ?? []}
        loading={phimLe.loading}
        error={phimLe.error}
        onRetry={phimLe.reload}
      />

      <MovieRow
        title="Phim Bộ Mới"
        icon={<MonitorPlay className="h-4 w-4" />}
        href="/danh-sach/phim-bo"
        movies={phimBo.data?.items ?? []}
        loading={phimBo.loading}
        error={phimBo.error}
        onRetry={phimBo.reload}
      />

      <MovieRow
        title="TV Shows"
        icon={<Tv className="h-4 w-4" />}
        href="/danh-sach/tv-shows"
        movies={tvShows.data?.items ?? []}
        loading={tvShows.loading}
        error={tvShows.error}
        onRetry={tvShows.reload}
      />
    </div>
  );
}
