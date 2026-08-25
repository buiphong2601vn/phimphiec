import type { Metadata } from 'next';
import { getMovieDetail } from '@/lib/kkphim';
import { stripHtml } from '@/lib/utils';
import WatchClient from './WatchClient';

interface Props {
  params: { slug: string };
}

/** Embed card cho trang xem phim — poster lớn + tên phim khi chia sẻ link. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const movie = await getMovieDetail(params.slug);
    const description =
      `Xem ${movie.name} miễn phí trên Phim Phiếc — ` +
      stripHtml(movie.content).slice(0, 150);
    const image = movie.posterUrl || movie.thumbUrl || undefined;
    return {
      title: `Đang xem: ${movie.name}`,
      description,
      openGraph: {
        title: movie.name,
        description,
        type: 'video.episode',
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
    return { title: 'Xem phim' };
  }
}

export default function Page() {
  return <WatchClient />;
}
