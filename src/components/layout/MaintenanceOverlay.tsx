'use client';

import { motion } from 'framer-motion';
import { Construction, Settings } from 'lucide-react';
import Link from 'next/link';
import { useAdminStore } from '@/lib/store/admin';
import { useAuthStore } from '@/lib/store/auth';
import { Button } from '@/components/ui/Controls';

/** Full-screen maintenance gate. Admins always bypass it. */
export function MaintenanceOverlay() {
  const maintenance = useAdminStore((s) => s.maintenance);
  const currentUser = useAuthStore((s) => s.currentUser);
  if (!maintenance || currentUser?.role === 'admin') return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-abyss/90 p-4 backdrop-blur-2xl">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 26 }}
        className="glass-strong specular max-w-md rounded-3xl p-10 text-center"
      >
        <div
          className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl animate-float"
          style={{ background: 'linear-gradient(135deg, rgb(var(--accent-rgb)), #0284c7)' }}
        >
          <Construction className="h-10 w-10 text-white" />
        </div>
        <h1 className="text-2xl font-extrabold text-white">Đang bảo trì định kỳ</h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-400">
          Phim Phiếc tạm thời ngừng phục vụ để nâng cấp máy chủ. Chúng tôi sẽ trở lại trong
          thời gian sớm nhất — mọi tiến độ xem phim của bạn vẫn được giữ nguyên.
        </p>
        <Link href="/cai-dat" className="mt-6 inline-block">
          <Button variant="glass">
            <Settings className="h-4 w-4" /> Cài đặt vẫn khả dụng
          </Button>
        </Link>
      </motion.div>
    </div>
  );
}
