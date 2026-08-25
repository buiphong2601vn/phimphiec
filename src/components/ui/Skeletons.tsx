'use client';

import { cn } from '@/lib/utils';

/** Shimmering glass skeleton blocks for every async surface. */

export function SkeletonBlock({ className }: { className?: string }) {
  return <div className={cn('shimmer rounded-2xl', className)} />;
}

export function MovieCardSkeleton() {
  return (
    <div className="w-[var(--card-w)] shrink-0">
      <SkeletonBlock className="aspect-[2/3] w-full rounded-2xl" />
      <div className="mt-2 space-y-1.5">
        <SkeletonBlock className="h-3.5 w-4/5 rounded-full" />
        <SkeletonBlock className="h-3 w-3/5 rounded-full" />
      </div>
    </div>
  );
}

export function RowSkeleton({ count = 7 }: { count?: number }) {
  return (
    <div className="flex gap-4 overflow-hidden px-1">
      {Array.from({ length: count }).map((_, i) => (
        <MovieCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function GridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {Array.from({ length: count }).map((_, i) => (
        <MovieCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function HeroSkeleton() {
  return (
    <div className="relative h-[72vh] min-h-[480px] w-full overflow-hidden rounded-3xl md:h-[78vh]">
      <SkeletonBlock className="absolute inset-0 rounded-3xl" />
      <div className="absolute bottom-0 left-0 right-0 space-y-3 p-8 md:w-2/3 md:p-14">
        <SkeletonBlock className="h-4 w-32 rounded-full" />
        <SkeletonBlock className="h-10 w-3/4 rounded-2xl" />
        <SkeletonBlock className="h-4 w-1/2 rounded-full" />
        <div className="flex gap-3 pt-2">
          <SkeletonBlock className="h-12 w-40 rounded-full" />
          <SkeletonBlock className="h-12 w-40 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <SkeletonBlock className="h-64 w-full rounded-3xl md:h-80" />
      <div className="mt-6 flex flex-col gap-6 md:flex-row">
        <SkeletonBlock className="h-[300px] w-[200px] shrink-0 rounded-2xl" />
        <div className="flex-1 space-y-4">
          <SkeletonBlock className="h-9 w-2/3 rounded-2xl" />
          <SkeletonBlock className="h-4 w-1/2 rounded-full" />
          <SkeletonBlock className="h-4 w-1/3 rounded-full" />
          <SkeletonBlock className="h-24 w-full rounded-2xl" />
          <div className="flex gap-3">
            <SkeletonBlock className="h-12 w-44 rounded-full" />
            <SkeletonBlock className="h-12 w-44 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function SearchRowSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-center gap-3">
          <SkeletonBlock className="h-14 w-10 rounded-lg" />
          <div className="flex-1 space-y-2">
            <SkeletonBlock className="h-3.5 w-2/3 rounded-full" />
            <SkeletonBlock className="h-3 w-1/3 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function PlayerSkeleton() {
  return (
    <div className="space-y-4">
      <SkeletonBlock className="aspect-video w-full rounded-3xl" />
      <div className="flex gap-3">
        <SkeletonBlock className="h-10 w-64 rounded-full" />
        <SkeletonBlock className="h-10 flex-1 rounded-full" />
      </div>
    </div>
  );
}
