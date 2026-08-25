'use client';

import { Ghost, Home } from 'lucide-react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 py-10 text-center">
      <div
        className="flex h-24 w-24 items-center justify-center rounded-3xl animate-float shadow-glow-accent"
        style={{ background: 'linear-gradient(135deg, rgb(var(--accent-rgb)), #0284c7)' }}
      >
        <Ghost className="h-12 w-12 text-white" />
      </div>
      <h1 className="text-4xl font-extrabold text-white">404 — Lac giữa đại dương</h1>
      <p className="max-w-md text-sm text-slate-400">
        Trang bạn tìm không tồn tại hoặc đã bị xóa. Biển phim thì còn mênh mông lắm — quay về bờ đi nào!
      </p>
      <Link href="/" className="btn-accent mt-2 px-6 py-3 text-sm">
        <Home className="h-4 w-4" /> Về trang chủ
      </Link>
    </div>
  );
}
