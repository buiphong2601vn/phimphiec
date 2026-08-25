'use client';

import { useParams } from 'next/navigation';
import { ListBrowser } from '@/components/list/ListBrowser';
import { GENRES, getByGenre } from '@/lib/kkphim';

export default function GenrePage() {
  const { slug } = useParams<{ slug: string }>();
  const genre = GENRES.find((g) => g.slug === slug);
  const title = genre?.name ?? slug.replace(/-/g, ' ');

  return (
    <ListBrowser
      key={slug}
      title={`Thể loại: ${title}`}
      subtitle={`Toàn bộ phim thuộc thể loại ${title}, cập nhật liên tục từ KKPhim.`}
      basePath={`/the-loai/${slug}`}
      loaderId={`genre:${slug}`}
      loader={(p) => getByGenre(slug, p)}
      enable={{ country: true, year: true, audio: true }}
    />
  );
}
