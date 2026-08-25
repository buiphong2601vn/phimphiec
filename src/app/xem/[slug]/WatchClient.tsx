'use client';

import { ArrowLeft, Keyboard, ListVideo, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { EpisodeMatrix } from '@/components/movie/EpisodeMatrix';
import { Player } from '@/components/player/Player';
import { ErrorState } from '@/components/ui/Feedback';
import { PlayerSkeleton } from '@/components/ui/Skeletons';
import { useAsync } from '@/hooks/useApi';
import { getMovieDetail } from '@/lib/kkphim';
import { useAdminStore } from '@/lib/store/admin';
import { episodeKey, useHistoryStore } from '@/lib/store/history';
import { historyKey, useAuthStore } from '@/lib/store/auth';
import { useSettingsStore } from '@/lib/store/settings';
import type { Server } from '@/lib/types';
import { cn, formatTime, typeLabel } from '@/lib/utils';

export default function WatchPage() {
  return (
    <Suspense fallback={<div className="py-6"><PlayerSkeleton /></div>}>
      <WatchInner />
    </Suspense>
  );
}

function WatchInner() {
  const { slug } = useParams<{ slug: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();

  const detail = useAsync(() => getMovieDetail(slug), [slug]);
  const manualLinks = useAdminStore((s) => s.manualLinks);
  const settings = useSettingsStore();
  const user = useAuthStore((s) => s.currentUser);
  const hKey = historyKey(user);
  const byUser = useHistoryStore((s) => s.byUser);
  const touchEntry = useHistoryStore((s) => s.touchEntry);
  const addLog = useAdminStore((s) => s.addLog);
  const [cinema, setCinema] = useState(false);

  const servers: Server[] = useMemo(() => {
    const base = detail.data?.servers ?? [];
    const manual = manualLinks
      .filter((l) => l.movieSlug === slug)
      .map((l) => ({
        name: l.serverName || 'Nguồn thủ công',
        episodes: [{ name: l.label || 'Bản thủ công', slug: 'manual', m3u8: l.url }],
      }));
    return [...base, ...manual];
  }, [detail.data, manualLinks, slug]);

  /* Resolve initial server/episode: URL → saved progress → audio preference → 0 */
  const [serverIndex, setServerIndex] = useState(() => {
    const sv = Number(searchParams.get('sv'));
    if (Number.isInteger(sv) && sv >= 0) return sv;
    return -1; // resolve after detail loads
  });
  const [episodeIndex, setEpisodeIndex] = useState(() => {
    const ep = Number(searchParams.get('ep'));
    return Number.isInteger(ep) && ep >= 0 ? ep : -1;
  });
  const resolvedRef = useState({ done: false })[0];

  useEffect(() => {
    if (resolvedRef.done || !detail.data || servers.length === 0) return;
    resolvedRef.done = true;
    const entry = useHistoryStore.getState().byUser[hKey]?.[slug];
    let sv = serverIndex;
    let ep = episodeIndex;
    if (sv < 0) {
      sv = entry?.lastServer ?? -1;
      if (sv < 0 && settings.audioPreference !== 'none') {
        const kw = settings.audioPreference === 'dub' ? ['thuyết minh', 'lồng tiếng', 'thuyet minh'] : ['vietsub', 'phụ đề', 'phu de'];
        sv = servers.findIndex((s) => kw.some((k) => s.name.toLowerCase().includes(k)));
      }
      if (sv < 0) sv = 0;
    }
    if (ep < 0) ep = sv === entry?.lastServer ? (entry?.lastEpisode ?? 0) : 0;
    setServerIndex(sv);
    setEpisodeIndex(ep);
  }, [detail.data, servers, hKey, slug, serverIndex, episodeIndex, settings.audioPreference, resolvedRef]);

  /* Keep URL in sync (shareable resume links) */
  useEffect(() => {
    if (serverIndex < 0 || episodeIndex < 0) return;
    router.replace(`/xem/${slug}?sv=${serverIndex}&ep=${episodeIndex}`, { scroll: false });
  }, [serverIndex, episodeIndex, slug, router]);

  /* Track entry + admin watch log */
  useEffect(() => {
    if (!detail.data || serverIndex < 0 || episodeIndex < 0) return;
    touchEntry(hKey, detail.data, serverIndex, episodeIndex);
    const epName = servers[serverIndex]?.episodes[episodeIndex]?.name ?? `Tập ${episodeIndex + 1}`;
    addLog('info', 'watch', `Xem "${detail.data.name}" · ${servers[serverIndex]?.name} · ${epName}`, user ?? undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [detail.data, serverIndex, episodeIndex]);

  if (detail.loading) return <div className="py-6"><PlayerSkeleton /></div>;
  if (detail.error || !detail.data) {
    return (
      <div className="py-10">
        <ErrorState message={detail.error ?? 'Không tìm thấy phim.'} onRetry={detail.reload} />
      </div>
    );
  }

  if (servers.length === 0) {
    return (
      <div className="space-y-6 py-6">
        <BackBar name={detail.data.name} slug={slug} />
        <ErrorState message="Phim này chưa có nguồn phát. Vui lòng thử lại sau!" />
        <EpisodeMatrix slug={slug} servers={[]} compact />
      </div>
    );
  }

  const safeServer = Math.min(Math.max(serverIndex, 0), servers.length - 1);
  const safeEpisode = Math.min(Math.max(episodeIndex, 0), (servers[safeServer]?.episodes.length ?? 1) - 1);
  const epName = servers[safeServer]?.episodes[safeEpisode]?.name ?? '';
  const saved = byUser[hKey]?.[slug]?.episodes[episodeKey(safeServer, safeEpisode)];
  const resumeHint =
    saved && saved.duration > 0 && saved.currentTime > 15 && saved.currentTime < saved.duration - 30
      ? `Tiếp tục từ ${formatTime(saved.currentTime)} / ${formatTime(saved.duration)}`
      : null;

  return (
    <div className={cn('relative space-y-5 py-4 transition-opacity', cinema && 'dimmed')}>
      {/* Cinema dim overlay */}
      {cinema && <div className="pointer-events-none fixed inset-0 z-0 bg-black/60" />}

      <div className={cn('relative z-10 transition-all duration-500', cinema && 'opacity-30 hover:opacity-100')}>
        <BackBar name={detail.data.name} slug={slug} />
      </div>

      <div className="relative z-10">
        <Player
          movie={detail.data}
          servers={servers}
          serverIndex={safeServer}
          episodeIndex={safeEpisode}
          onServerChange={(i) => {
            setServerIndex(i);
            setEpisodeIndex(0);
          }}
          onEpisodeChange={setEpisodeIndex}
          cinema={cinema}
          onCinemaToggle={() => setCinema((v) => !v)}
        />
      </div>

      <div className={cn('relative z-10 space-y-5 transition-all duration-500', cinema && 'opacity-25 hover:opacity-100')}>
        {/* Meta row */}
        <div className="glass specular flex flex-wrap items-center gap-3 rounded-3xl px-5 py-4">
          <div className="min-w-0 flex-1">
            <h1 className="line-clamp-1 text-lg font-extrabold text-white">
              {detail.data.name} <span className="text-slate-400">· {epName}</span>
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span>{servers[safeServer]?.name}</span>
              <span>·</span>
              <span>{typeLabel(detail.data.type)}</span>
              {detail.data.year && <><span>·</span><span>{detail.data.year}</span></>}
              {resumeHint && (
                <span className="ml-1 rounded-full bg-white/10 px-2 py-0.5 font-bold" style={{ color: 'rgb(var(--accent-rgb))' }}>
                  {resumeHint}
                </span>
              )}
            </div>
          </div>
          <Link href={`/phim/${slug}`} className="btn-glass px-5 py-2.5 text-xs">
            <Sparkles className="h-3.5 w-3.5" /> Trang chi tiết
          </Link>
        </div>

        {/* Episodes */}
        <EpisodeMatrix slug={slug} servers={servers} activeServer={safeServer} activeEpisode={safeEpisode} compact />

        {/* Keyboard hints */}
        <div className="glass-soft flex flex-wrap items-center gap-x-4 gap-y-2 rounded-3xl px-5 py-3.5 text-xs text-slate-400">
          <span className="flex items-center gap-1.5 font-bold text-slate-300">
            <Keyboard className="h-4 w-4" /> Phím tắt:
          </span>
          <Hint k="Space" v="Phát / Dừng" />
          <Hint k="← →" v="±10 giây" />
          <Hint k="↑ ↓" v="Âm lượng" />
          <Hint k="F" v="Toàn màn hình" />
          <Hint k="M" v="Tắt tiếng" />
          <Hint k="C" v="Cinema Mode" />
          <Hint k="N" v="Tập tiếp theo" />
        </div>

        <div className="flex items-center gap-2 pl-1 text-xs text-slate-500">
          <ListVideo className="h-3.5 w-3.5" />
          Tiến độ xem được lưu tự động cho từng tập — bật "Tự động phát tập tiếp" trong Cài đặt để trải nghiệm liền mạch.
        </div>
      </div>
    </div>
  );
}

function Hint({ k, v }: { k: string; v: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <kbd className="rounded-md border border-white/15 bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-200">{k}</kbd>
      {v}
    </span>
  );
}

function BackBar({ name, slug }: { name: string; slug: string }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Link href={`/phim/${slug}`} className="btn-glass px-4 py-2 text-xs">
        <ArrowLeft className="h-3.5 w-3.5" /> {name}
      </Link>
    </div>
  );
}
