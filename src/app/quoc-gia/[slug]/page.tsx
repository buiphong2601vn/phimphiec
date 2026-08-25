'use client';

import { useParams } from 'next/navigation';
import { ListBrowser } from '@/components/list/ListBrowser';
import { COUNTRIES, getByCountry } from '@/lib/kkphim';

export default function CountryPage() {
  const { slug } = useParams<{ slug: string }>();
  const country = COUNTRIES.find((c) => c.slug === slug);
  const title = country?.name ?? slug.replace(/-/g, ' ');

  return (
    <ListBrowser
      key={slug}
      title={`Phim ${title}`}
      subtitle={`Phim ${title} mới nhất — lọc thêm theo thể loại, năm phát hành và ngôn ngữ.`}
      basePath={`/quoc-gia/${slug}`}
      loaderId={`country:${slug}`}
      loader={(p) => getByCountry(slug, p)}
      enable={{ category: true, year: true, audio: true }}
    />
  );
}
