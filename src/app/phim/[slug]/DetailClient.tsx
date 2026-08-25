'use client';

import { useParams } from 'next/navigation';
import { DetailHero } from '@/components/movie/DetailHero';
import { EpisodeMatrix } from '@/components/movie/EpisodeMatrix';
import { MovieRow } from '@/components/movie/MovieRow';
import { ErrorState } from '@/components/ui/Feedback';
import { DetailSkeleton } from '@/components/ui/Skeletons';
import { useAsync } from '@/hooks/useApi';
import { getByGenre, getMovieDetail } from '@/lib/kkphim';
import { useAdminStore } from '@/lib/store/admin';
import { withManualServers } from '@/lib/servers';

export default function DetailClient() {
  const { slug } = useParams<{ slug: string }>();
  const manualLinks = useAdminStore((s) => s.manualLinks);

  const detail = useAsync(() => getMovieDetail(slug), [slug]);

  const merged = detail.data
    ? withManualServers(detail.data, manualLinks.filter((l) => l.movieSlug === slug))
    : null;

  const relatedGenre = merged?.categories[0]?.slug;
  const related = useAsync(
    relatedGenre ? () => getByGenre(relatedGenre, { page: 1, limit: 18 }) : () => Promise.resolve(null),
    [relatedGenre],
  );

  if (detail.loading) return <DetailSkeleton />;
  if (detail.error || !merged) {
    return (
      <div className="py-10">
        <ErrorState message={detail.error ?? 'Không tìm thấy phim.'} onRetry={detail.reload} />
      </div>
    );
  }

  const relatedItems = (related.data?.items ?? []).filter((m) => m.slug !== merged.slug).slice(0, 12);

  return (
    <div className="space-y-10 py-4">
      <DetailHero detail={merged} />
      <EpisodeMatrix slug={merged.slug} servers={merged.servers} />
      {relatedItems.length > 0 && (
        <MovieRow title="Cùng thể loại" movies={relatedItems} loading={related.loading} />
      )}
    </div>
  );
}
