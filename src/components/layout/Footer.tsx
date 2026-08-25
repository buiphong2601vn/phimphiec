'use client';

import { Clapperboard, Heart } from 'lucide-react';
import Link from 'next/link';
import { COUNTRIES, GENRES } from '@/lib/kkphim';

export function Footer() {
  return (
    <footer className="relative mt-16 border-t border-white/10 bg-white/[0.04] backdrop-blur-2xl">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" className="flex items-center gap-2.5">
            <span
              className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/20"
              style={{ background: 'linear-gradient(135deg, rgb(var(--accent-rgb)), #0284c7)' }}
            >
              <Clapperboard className="h-5 w-5 text-white" />
            </span>
            <span className="text-xl font-extrabold tracking-tight">
              <span className="glow-text" style={{ color: 'rgb(var(--accent-rgb))' }}>Phim</span>{" "}
              <span className="text-white">Phiếc</span>
            </span>
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-400">
            Thư viện phim mãi mãi miễn phí — không quảng cáo trả phí, không đăng kiện bắt buộc.
            Dữ liệu phim được cung cấp bởi KKPhim API.
          </p>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-300">Khám phá</h4>
          <ul className="space-y-2.5 text-sm text-slate-400">
            <li><Link className="transition hover:text-accent" href="/danh-sach/phim-le">Phim Lẻ</Link></li>
            <li><Link className="transition hover:text-accent" href="/danh-sach/phim-bo">Phim Bộ</Link></li>
            <li><Link className="transition hover:text-accent" href="/danh-sach/tv-shows">TV Shows</Link></li>
            <li><Link className="transition hover:text-accent" href="/cai-dat">Cài đặt</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-300">Thể loại nổi bật</h4>
          <ul className="space-y-2.5 text-sm text-slate-400">
            {GENRES.slice(0, 5).map((g) => (
              <li key={g.slug}>
                <Link className="transition hover:text-accent" href={`/the-loai/${g.slug}`}>{g.name}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-300">Quốc gia</h4>
          <ul className="space-y-2.5 text-sm text-slate-400">
            {COUNTRIES.slice(0, 5).map((c) => (
              <li key={c.slug}>
                <Link className="transition hover:text-accent" href={`/quoc-gia/${c.slug}`}>{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-sm text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} Phim Phiếc · Sử dụng dữ liệu KKPhim API</p>
          <p className="flex items-center gap-1.5 font-semibold text-slate-300">
            Crafted with <Heart className="h-4 w-4 fill-rose-500 text-rose-500 animate-pulse-glow" /> by
            <span className="glow-text font-extrabold" style={{ color: 'rgb(var(--accent-rgb))' }}>Phong</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
