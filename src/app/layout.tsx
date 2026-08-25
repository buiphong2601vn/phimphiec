import type { Metadata, Viewport } from 'next';
import { AppShell } from '@/components/layout/AppShell';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3311'),
  title: {
    default: 'Phim Phiếc — Xem phim miễn phí, mượt như nước',
    template: '%s · Phim Phiếc',
  },
  description:
    'Phim Phiếc — thư viện phim phim lẻ, phim bộ, TV Shows miễn phí với giao diện Liquid Glass. Dữ liệu realtime từ KKPhim API.',
  applicationName: 'Phim Phiếc',
  openGraph: {
    type: 'website',
    siteName: 'Phim Phiếc',
    title: 'Phim Phiếc — Xem phim miễn phí, mượt như nước',
    description: 'Thư viện phim phim lẻ, phim bộ, TV Shows miễn phí — Liquid Glass UI, dữ liệu KKPhim API.',
    images: [{ url: '/og-default.png', width: 1200, height: 630, alt: 'Phim Phiếc' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Phim Phiếc — Xem phim miễn phí, mượt như nước',
    description: 'Thư viện phim miễn phí — Liquid Glass UI, dữ liệu KKPhim API.',
    images: ['/og-default.png'],
  },
};

export const viewport: Viewport = {
  themeColor: '#0b1329',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
