'use client';

import { AlertTriangle, RefreshCw, SearchX, Star } from 'lucide-react';
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Button } from './Controls';

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-block h-5 w-5 animate-spin rounded-full border-2 border-white/20',
        className,
      )}
      style={{ borderTopColor: 'rgb(var(--accent-rgb))' }}
    />
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-soft flex flex-col items-center justify-center gap-3 rounded-3xl px-6 py-16 text-center"
    >
      <div className="rounded-full border border-white/15 bg-white/10 p-4 text-slate-300">
        {icon ?? <SearchX className="h-7 w-7" />}
      </div>
      <p className="text-base font-bold text-white">{title}</p>
      {description && <p className="max-w-md text-sm text-slate-400">{description}</p>}
      {action}
    </motion.div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-soft flex flex-col items-center justify-center gap-3 rounded-3xl px-6 py-14 text-center"
    >
      <div className="rounded-full border border-red-400/30 bg-red-500/15 p-4 text-red-300">
        <AlertTriangle className="h-7 w-7" />
      </div>
      <p className="text-base font-bold text-white">Không tải được dữ liệu</p>
      <p className="max-w-md text-sm text-slate-400">{message}</p>
      {onRetry && (
        <Button variant="glass" size="sm" onClick={onRetry}>
          <RefreshCw className="h-4 w-4" /> Thử lại
        </Button>
      )}
    </motion.div>
  );
}

export function StarRating({ rating, size = 'sm' }: { rating?: number; size?: 'sm' | 'md' }) {
  if (!rating || rating <= 0) return null;
  const stars = Math.round((rating / 10) * 2) / 2; // 0..5 with halves
  const px = size === 'md' ? 'h-4.5 w-4.5' : 'h-3.5 w-3.5';
  return (
    <span className="inline-flex items-center gap-1" title={`${rating.toFixed(1)}/10`}>
      <span className="flex">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={i}
            className={cn(px, i <= stars ? 'fill-amber-400 text-amber-400' : i - 0.5 === stars ? 'fill-amber-400/50 text-amber-400' : 'text-slate-600')}
            style={{ width: size === 'md' ? 18 : 14, height: size === 'md' ? 18 : 14 }}
          />
        ))}
      </span>
      <span className="text-xs font-bold text-amber-300">{rating.toFixed(1)}</span>
    </span>
  );
}
