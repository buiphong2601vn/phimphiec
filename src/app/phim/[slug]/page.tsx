import type { Metadata } from 'next';
import { getMovieDetail } from '@/lib/kkphim';
import { stripHtml } from '@/lib/utils';
import DetailClient from './DetailClient';

interface Props {
  params: { slug: string };
}

/** OG/Twitter embed card cho từng phim — hiện đẹp khi dán link vào Discord/mạng xã hội. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const movie = await getMovieDetail(params.slug);
    const description =
      stripHtml(movie.content).slice(0, 180) + (stripHtml(movie.content).length > 180 ? '…' : '');
    const image = movie.posterUrl || movie.thumbUrl || undefined;
    return {
      title: movie.name,
      description,
      openGraph: {
        title: movie.originName ? `${movie.name} · ${movie.originName}` : movie.name,
        description,
        type: 'video.movie',
        siteName: 'Phim Phiếc',
        images: image ? [{ url: image, alt: movie.name }] : undefined,
      },
      twitter: {
        card: 'summary_large_image',
        title: movie.name,
        description,
        images: image ? [image] : undefined,
      },
    };
  } catch {
    return { title: 'Phim' };
  }
}

export default function Page() {
  return <DetailClient />;
}
