'use client';

import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Settings2,
  SkipForward,
  Theater,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type HlsType from 'hls.js';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ErrorState } from '@/components/ui/Feedback';
import { episodeKey, getEntry, useHistoryStore } from '@/lib/store/history';
import { historyKey, useAuthStore } from '@/lib/store/auth';
import { useSettingsStore } from '@/lib/store/settings';
import type { MovieSummary, Server } from '@/lib/types';
import { clamp, cn, formatTime } from '@/lib/utils';

interface PlayerProps {
  movie: MovieSummary;
  servers: Server[];
  serverIndex: number;
  episodeIndex: number;
  onServerChange: (i: number) => void;
  onEpisodeChange: (i: number) => void;
  cinema: boolean;
  onCinemaToggle: () => void;
}

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];

export function Player({
  movie,
  servers,
  serverIndex,
  episodeIndex,
  onServerChange,
  onEpisodeChange,
  cinema,
  onCinemaToggle,
}: PlayerProps) {
  const settings = useSettingsStore();
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<HlsType | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSave = useRef(0);
  const resumedFor = useRef<string>('');
  const scrubbingRef = useRef(false);
  const seekPendingRef = useRef<number | null>(null);

  const server = servers[serverIndex];
  const episode = server?.episodes[episodeIndex];
  const srcKey = `${serverIndex}:${episodeIndex}`;
  const nextEpisode = server && episodeIndex + 1 < server.episodes.length ? episodeIndex + 1 : null;
  const prevEpisode = episodeIndex > 0 ? episodeIndex - 1 : null;

  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [buffering, setBuffering] = useState(true);
  const [showControls, setShowControls] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [levels, setLevels] = useState<{ index: number; label: string }[]>([]);
  const [currentLevel, setCurrentLevel] = useState(-1);
  const [menu, setMenu] = useState<'none' | 'settings' | 'audio'>('none');
  const [fatal, setFatal] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);
  const [tapRipple, setTapRipple] = useState<{ side: 'left' | 'right'; id: number } | null>(null);
  const lastTap = useRef({ t: 0, x: 0 });
  const [scrubTime, setScrubTime] = useState<number | null>(null);

  /* ---------------- persisted progress helpers ---------------- */

  const persist = useCallback(
    (time: number, dur: number) => {
      const key = historyKey(useAuthStore.getState().currentUser);
      useHistoryStore.getState().saveProgress(key, movie.slug, serverIndex, episodeIndex, time, dur);
    },
    [movie.slug, serverIndex, episodeIndex],
  );

  /* ---------------- source loading ---------------- */

  useEffect(() => {
    setFatal(null);
    if (!episode?.m3u8) return;
    const video = videoRef.current;
    if (!video) return;
    let disposed = false;
    setBuffering(true);
    setCurrent(0);
    setDuration(0);
    setLevels([]);
    setCurrentLevel(-1);

    const savedEntry = getEntry(historyKey(useAuthStore.getState().currentUser), movie.slug);
    const saved = savedEntry?.episodes[episodeKey(serverIndex, episodeIndex)];
    if (saved && saved.currentTime > 15) seekPendingRef.current = saved.currentTime;

    const setup = async () => {
      const mod = await import('hls.js');
      const Hls = mod.default;
      if (disposed) return;
      if (Hls.isSupported()) {
        const hls = new Hls({ enableWorker: true, lowLatencyMode: false, maxBufferLength: 30 });
        hlsRef.current = hls;
        hls.loadSource(episode.m3u8!);
        hls.attachMedia(video);
        hls.on(Hls.Events.MANIFEST_PARSED, (_e, data) => {
          const list = data.levels
            .map((l, i) => ({ index: i, label: l.height ? `${l.height}p` : `${Math.round(l.bitrate / 1000)}kbps` }))
            .reverse();
          setLevels(list);
          if (settings.defaultQuality !== 'auto') {
            const want = Number(settings.defaultQuality);
            const match = data.levels.findIndex((l) => l.height === want);
            if (match >= 0) hls.currentLevel = match;
          }
          video.play().catch(() => setPlaying(false));
        });
        hls.on(Hls.Events.LEVEL_SWITCHED, (_e, data) => setCurrentLevel(data.level));
        hls.on(Hls.Events.ERROR, (_e, data) => {
          if (data.fatal) {
            setFatal(
              data.type === 'networkError'
                ? 'Lỗi mạng khi tải stream — kiểm tra kết nối rồi thử lại.'
                : 'Stream gặp lỗi không thể khôi phục. Thử nguồn khác hoặc tập lại sau.',
            );
            setBuffering(false);
          }
        });
      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = episode.m3u8!;
        video.play().catch(() => setPlaying(false));
      } else {
        setFatal('Trình duyệt không hỗ trợ phát HLS.');
      }
    };
    setup();

    return () => {
      disposed = true;
      hlsRef.current?.destroy();
      hlsRef.current = null;
      video.removeAttribute('src');
      video.load();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [srcKey, episode?.m3u8, nonce]);

  /* ---------------- video events ---------------- */

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !episode?.m3u8) return;
    const onTime = () => {
      setCurrent(video.currentTime);
      if (video.buffered.length > 0) {
        setBuffered(video.buffered.end(video.buffered.length - 1));
      }
      const now = Date.now();
      if (now - lastSave.current > 5000 && video.duration > 0) {
        lastSave.current = now;
        persist(video.currentTime, video.duration);
      }
    };
    const onMeta = () => {
      setDuration(video.duration || 0);
      if (seekPendingRef.current != null && video.duration) {
        const t = Math.min(seekPendingRef.current, video.duration - 20);
        if (t > 0) video.currentTime = t;
        seekPendingRef.current = null;
        resumedFor.current = srcKey;
      }
    };
    const onPlay = () => setPlaying(true);
    const onPause = () => {
      setPlaying(false);
      if (video.duration > 0) persist(video.currentTime, video.duration);
    };
    const onEnded = () => {
      setPlaying(false);
      if (video.duration > 0) persist(video.duration, video.duration);
      if (settings.autoplayNext && nextEpisode != null) onEpisodeChange(nextEpisode);
    };
    const onRate = () => setSpeed(video.playbackRate);
    const onVol = () => {
      setVolume(video.volume);
      setMuted(video.muted);
    };
    const onWaiting = () => setBuffering(true);
    const onPlaying = () => setBuffering(false);

    video.addEventListener('timeupdate', onTime);
    video.addEventListener('loadedmetadata', onMeta);
    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);
    video.addEventListener('ended', onEnded);
    video.addEventListener('ratechange', onRate);
    video.addEventListener('volumechange', onVol);
    video.addEventListener('waiting', onWaiting);
    video.addEventListener('playing', onPlaying);
    video.addEventListener('canplay', onPlaying);
    return () => {
      video.removeEventListener('timeupdate', onTime);
      video.removeEventListener('loadedmetadata', onMeta);
      video.removeEventListener('play', onPlay);
      video.removeEventListener('pause', onPause);
      video.removeEventListener('ended', onEnded);
      video.removeEventListener('ratechange', onRate);
      video.removeEventListener('volumechange', onVol);
      video.removeEventListener('waiting', onWaiting);
      video.removeEventListener('playing', onPlaying);
      video.removeEventListener('canplay', onPlaying);
    };
  }, [episode?.m3u8, srcKey, nextEpisode, onEpisodeChange, persist, settings.autoplayNext]);

  /* ---------------- fullscreen ---------------- */

  useEffect(() => {
    const onFs = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else containerRef.current?.requestFullscreen().catch(() => {});
  }, []);

  /* ---------------- controls ---------------- */

  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  }, []);

  const seekTo = useCallback((t: number) => {
    const v = videoRef.current;
    if (!v || !Number.isFinite(t)) return;
    v.currentTime = clamp(t, 0, v.duration || t);
    setCurrent(v.currentTime);
  }, []);

  const skip = useCallback((delta: number) => seekTo((videoRef.current?.currentTime ?? 0) + delta), [seekTo]);

  const changeVolume = useCallback((val: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.volume = clamp(val, 0, 1);
    v.muted = v.volume === 0;
  }, []);

  const toggleMute = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
  }, []);

  const setQuality = (idx: number) => {
    setCurrentLevel(idx);
    if (hlsRef.current) hlsRef.current.currentLevel = idx;
    setMenu('none');
  };

  const setRate = (r: number) => {
    if (videoRef.current) videoRef.current.playbackRate = r;
    setMenu('none');
  };

  /* ---------------- keyboard shortcuts ---------------- */

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable) return;
      switch (e.key.toLowerCase()) {
        case ' ':
        case 'k':
          e.preventDefault();
          togglePlay();
          break;
        case 'arrowleft':
          e.preventDefault();
          skip(-10);
          break;
        case 'arrowright':
          e.preventDefault();
          skip(10);
          break;
        case 'arrowup':
          e.preventDefault();
          changeVolume((videoRef.current?.volume ?? 1) + 0.1);
          break;
        case 'arrowdown':
          e.preventDefault();
          changeVolume((videoRef.current?.volume ?? 1) - 0.1);
          break;
        case 'f':
          toggleFullscreen();
          break;
        case 'm':
          toggleMute();
          break;
        case 'c':
          onCinemaToggle();
          break;
        case 'n':
          if (nextEpisode != null) onEpisodeChange(nextEpisode);
          break;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [togglePlay, skip, changeVolume, toggleFullscreen, toggleMute, onCinemaToggle, nextEpisode, onEpisodeChange]);

  /* ---------------- controls autohide ---------------- */

  const poke = useCallback(() => {
    setShowControls(true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => {
      if (playing && !menuOpen() && !scrubbingRef.current) setShowControls(false);
    }, 2800);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, menu]);

  const menuOpen = () => menu !== 'none';

  /* ---------------- thanh tua: bấm & KÉO bằng pointer events (chuột + cảm ứng) ---------------- */

  const timeFromPointer = (e: React.PointerEvent<HTMLDivElement>): number => {
    const rect = e.currentTarget.getBoundingClientRect();
    return clamp((e.clientX - rect.left) / rect.width, 0, 1) * duration;
  };

  const onScrubStart = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    scrubbingRef.current = true;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* trình duyệt không hỗ trợ capture — vẫn tua được theo move/up */
    }
    const t = timeFromPointer(e);
    setScrubTime(t);
    seekTo(t);
    setShowControls(true);
  };

  const onScrubMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!scrubbingRef.current) return;
    const t = timeFromPointer(e);
    setScrubTime(t);
    const v = videoRef.current;
    if (v && Number.isFinite(t)) v.currentTime = t; // video chạy theo ngón tay
  };

  const onScrubEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!scrubbingRef.current) return;
    scrubbingRef.current = false;
    seekTo(timeFromPointer(e));
    setScrubTime(null);
    poke();
  };

  const onScrubCancel = () => {
    scrubbingRef.current = false;
    setScrubTime(null);
  };

  /* ---------------- touch: chạm đôi 2 bên để tua, chạm 1 lần hiện điều khiển ---------------- */

  const handleTouchEnd = (e: React.TouchEvent<HTMLVideoElement>) => {
    const touch = e.changedTouches[0];
    if (!touch) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const now = Date.now();
    e.preventDefault(); // chặn click tổng hợp (tránh pause ngay sau khi tua)

    if (now - lastTap.current.t < 320 && Math.abs(x - lastTap.current.x) < 90) {
      // chạm đôi: trái/rồi để tua, giữa để toàn màn hình
      const third = rect.width / 3;
      if (x < third) {
        skip(-10);
        setTapRipple({ side: 'left', id: now });
      } else if (x > third * 2) {
        skip(10);
        setTapRipple({ side: 'right', id: now });
      } else {
        toggleFullscreen();
      }
      lastTap.current = { t: 0, x: 0 };
      return;
    }
    lastTap.current = { t: now, x };
    setTimeout(() => {
      if (lastTap.current.t !== now) return; // đã thành chạm đôi
      setShowControls((v) => !v);
      if (hideTimer.current) clearTimeout(hideTimer.current);
      hideTimer.current = setTimeout(() => {
        if (playing && menu === 'none') setShowControls(false);
      }, 2800);
    }, 330);
  };

  useEffect(() => {
    if (!tapRipple) return;
    const t = setTimeout(() => setTapRipple(null), 480);
    return () => clearTimeout(t);
  }, [tapRipple]);

  /* ---------------- menu chuột phải điều khiển player (event bus) ---------------- */

  useEffect(() => {
    const onAction = (e: Event) => {
      const action = (e as CustomEvent<{ action: string }>).detail?.action;
      switch (action) {
        case 'toggle': togglePlay(); break;
        case 'back': skip(-10); break;
        case 'fwd': skip(10); break;
        case 'mute': toggleMute(); break;
        case 'fs': toggleFullscreen(); break;
        case 'cinema': onCinemaToggle(); break;
        case 'next': if (nextEpisode != null) onEpisodeChange(nextEpisode); break;
        case 'prev': if (prevEpisode != null) onEpisodeChange(prevEpisode); break;
      }
    };
    window.addEventListener('pp-player', onAction);
    return () => window.removeEventListener('pp-player', onAction);
  }, [togglePlay, skip, toggleMute, toggleFullscreen, onCinemaToggle, nextEpisode, prevEpisode, onEpisodeChange]);

  /* ---------------- save on unmount ---------------- */

  useEffect(() => {
    return () => {
      const v = videoRef.current;
      if (v && v.duration > 0 && !v.ended) {
        persist(v.currentTime, v.duration);
      }
    };
  }, [persist]);

  /* ---------------- render ---------------- */

  if (!server || !episode) {
    return (
      <ErrorState
        message="Tập này không tồn tại trong nguồn hiện tại."
        onRetry={() => onEpisodeChange(0)}
      />
    );
  }

  /* Embed fallback — no direct m3u8 */
  if (!episode.m3u8) {
    return (
      <div className="overflow-hidden rounded-3xl border border-white/10 shadow-glass-lg">
        <div className="relative aspect-video w-full bg-black">
          <iframe
            key={episode.embed}
            src={episode.embed}
            title={`${movie.name} — ${episode.name}`}
            className="absolute inset-0 h-full w-full"
            allowFullScreen
            allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
          />
        </div>
        <div className="glass flex flex-wrap items-center justify-between gap-3 rounded-b-3xl px-4 py-3">
          <p className="text-xs text-slate-400">
            Tập này dùng trình phát nhúng của nguồn — tiến độ & phím tắt chỉ khả dụng với stream trực tiếp (m3u8).
          </p>
          <ServerChips servers={servers} serverIndex={serverIndex} onServerChange={onServerChange} />
        </div>
      </div>
    );
  }

  const displayTime = scrubTime ?? current;
  const pct = duration > 0 ? (displayTime / duration) * 100 : 0;
  const bufPct = duration > 0 ? (buffered / duration) * 100 : 0;

  return (
    <div
      ref={containerRef}
      data-ctx-player="true"
      className="group relative aspect-video w-full overflow-hidden rounded-3xl border border-white/10 bg-black shadow-glass-lg"
      onMouseMove={poke}
      onPointerDown={poke}
      onMouseLeave={() => playing && setShowControls(false)}
    >
      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full"
        playsInline
        poster={movie.thumbUrl}
        onClick={togglePlay}
        onDoubleClick={toggleFullscreen}
        onTouchEnd={handleTouchEnd}
      />

      {/* Gợn sóng phản hồi khi chạm đôi để tua */}
      <AnimatePresence>
        {tapRipple && (
          <motion.div
            key={tapRipple.id}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.15 }}
            transition={{ duration: 0.35 }}
            className={cn(
              'pointer-events-none absolute top-1/2 z-20 -translate-y-1/2 rounded-full bg-white/20 px-6 py-6 text-sm font-extrabold text-white backdrop-blur-md',
              tapRipple.side === 'left' ? 'left-[10%]' : 'right-[10%]',
            )}
          >
            {tapRipple.side === 'left' ? '« 10s' : '10s »'}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fatal error */}
      {fatal && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/70 p-6">
          <ErrorState message={fatal} onRetry={() => setNonce((n) => n + 1)} />
        </div>
      )}

      {/* Buffering */}
      {buffering && !fatal && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
          <Loader2 className="h-14 w-14 animate-spin text-white/80" style={{ color: 'rgb(var(--accent-rgb))' }} />
        </div>
      )}

      {/* Big play overlay */}
      {!playing && !buffering && !fatal && (
        <button
          onClick={togglePlay}
          aria-label="Phát"
          className="absolute inset-0 z-10 flex items-center justify-center bg-black/25"
        >
          <motion.span
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            className="flex h-20 w-20 items-center justify-center rounded-full border border-white/30 shadow-glow-accent-lg"
            style={{ background: 'linear-gradient(135deg, rgb(var(--accent-rgb)), #0284c7)' }}
          >
            <Play className="ml-1 h-9 w-9 fill-white text-white" />
          </motion.span>
        </button>
      )}

      {/* Controls */}
      <AnimatePresence>
        {(showControls || !playing) && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.18 }}
            className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-4 pb-3 pt-10 sm:px-5"
          >
            {/* Seek bar — bấm/kéo bằng pointer (chuột + cảm ứng) */}
            <div
              className="seek-wrap mb-2"
              style={{ touchAction: 'none' }}
              onPointerDown={onScrubStart}
              onPointerMove={onScrubMove}
              onPointerUp={onScrubEnd}
              onPointerCancel={onScrubCancel}
            >
              <div className="pp-seek">
                <div className="pp-seek-buffered" style={{ width: `${bufPct}%` }} />
                <div className="pp-seek-played" style={{ width: `${pct}%` }} />
                <div className="pp-seek-knob" style={{ left: `${pct}%` }} />
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2.5">
              <ControlButton label={playing ? 'Tạm dừng (Space)' : 'Phát (Space)'} onClick={togglePlay}>
                {playing ? <Pause className="h-5 w-5 fill-white" /> : <Play className="h-5 w-5 fill-white" />}
              </ControlButton>
              <ControlButton label="Lùi 10s (←)" onClick={() => skip(-10)} className="hidden sm:inline-flex">
                <RotateCcw className="h-5 w-5" />
              </ControlButton>
              <ControlButton label="Tới 10s (→)" onClick={() => skip(10)} className="hidden sm:inline-flex">
                <RotateCw className="h-5 w-5" />
              </ControlButton>
              {movie.type === 'hoathinh' && (
                <ControlButton label="Tua nhanh 1 phút 30 giây (bỏ intro/outro)" onClick={() => skip(90)}>
                  <span className="flex items-center gap-1">
                    <SkipForward className="h-4 w-4" />
                    <span className="text-[10px] font-extrabold tabular-nums">1:30</span>
                  </span>
                </ControlButton>
              )}
              {prevEpisode != null && (
                <ControlButton label="Tập trước" onClick={() => onEpisodeChange(prevEpisode)}>
                  <ChevronLeft className="h-5 w-5" />
                </ControlButton>
              )}
              {nextEpisode != null && (
                <ControlButton label="Tập tiếp (N)" onClick={() => onEpisodeChange(nextEpisode)}>
                  <ChevronRight className="h-5 w-5" />
                </ControlButton>
              )}

              {/* Volume — ẩn trên thiết bị cảm ứng (dùng âm lượng phần cứng) */}
              <div className="group/vol fine-only flex items-center">
                <ControlButton label={muted ? 'Bật tiếng (M)' : 'Tắt tiếng (M)'} onClick={toggleMute}>
                  {muted || volume === 0 ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                </ControlButton>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={muted ? 0 : volume}
                  onChange={(e) => changeVolume(Number(e.target.value))}
                  className="pp-range ml-1.5 w-0 opacity-0 transition-all duration-300 group-hover/vol:w-20 group-hover/vol:opacity-100"
                  aria-label="Âm lượng"
                />
              </div>

              <span className="ml-1 select-none text-xs font-semibold tabular-nums text-slate-200 sm:text-sm">
                {formatTime(displayTime)} <span className="text-slate-500">/ {formatTime(duration)}</span>
              </span>

              <div className="flex-1" />

              {/* Audio/sub server switcher */}
              <div className="relative">
                <ControlButton label="Nguồn / Thuyết Minh · Phụ Đề" onClick={() => setMenu(menu === 'audio' ? 'none' : 'audio')}>
                  <span className="text-[11px] font-extrabold tracking-wide">
                    {server.name.length > 14 ? `${server.name.slice(0, 12)}…` : server.name}
                  </span>
                </ControlButton>
                <AnimatePresence>
                  {menu === 'audio' && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      className="glass-strong absolute bottom-full right-0 mb-3 w-60 rounded-2xl p-2"
                    >
                      <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Âm thanh / Phụ đề
                      </p>
                      {servers.map((s, i) => (
                        <button
                          key={`${s.name}-${i}`}
                          onClick={() => {
                            onServerChange(i);
                            setMenu('none');
                          }}
                          className={cn(
                            'w-full rounded-xl px-3 py-2 text-left text-sm font-semibold transition',
                            i === serverIndex ? 'text-white' : 'text-slate-300 hover:bg-white/10',
                          )}
                          style={i === serverIndex ? { background: 'rgba(255,255,255,0.14)' } : undefined}
                        >
                          {s.name} <span className="text-xs font-normal text-slate-400">({s.episodes.length} tập)</span>
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Settings */}
              <div className="relative">
                <ControlButton label="Cài đặt phát" onClick={() => setMenu(menu === 'settings' ? 'none' : 'settings')}>
                  <Settings2 className="h-5 w-5" />
                </ControlButton>
                <AnimatePresence>
                  {menu === 'settings' && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      className="glass-strong absolute bottom-full right-0 mb-3 w-56 rounded-2xl p-2"
                    >
                      <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">Chất lượng</p>
                      <MenuRow active={currentLevel === -1 && settings.defaultQuality === 'auto'} onClick={() => setQuality(-1)} label="Tự động" />
                      {levels.map((l) => (
                        <MenuRow
                          key={l.index}
                          active={currentLevel === l.index}
                          onClick={() => setQuality(l.index)}
                          label={l.label}
                        />
                      ))}
                      <p className="mt-1 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">Tốc độ phát</p>
                      <div className="flex flex-wrap gap-1 px-2 pb-1">
                        {SPEEDS.map((s) => (
                          <button
                            key={s}
                            onClick={() => setRate(s)}
                            className={cn(
                              'rounded-full px-2.5 py-1 text-xs font-bold transition',
                              speed === s ? 'text-white' : 'text-slate-400 hover:bg-white/10',
                            )}
                            style={speed === s ? { background: 'linear-gradient(135deg, rgb(var(--accent-rgb)), #0284c7)' } : undefined}
                          >
                            {s}x
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <ControlButton label="Cinema Mode (C)" onClick={onCinemaToggle} active={cinema}>
                <Theater className="h-5 w-5" />
              </ControlButton>
              <ControlButton label="Toàn màn hình (F)" onClick={toggleFullscreen}>
                {fullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
              </ControlButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ControlButton({
  children,
  onClick,
  label,
  className,
  active,
}: {
  children: React.ReactNode;
  onClick: () => void;
  label: string;
  className?: string;
  active?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className={cn(
        'player-ctrl inline-flex items-center justify-center rounded-full p-2 text-white transition hover:bg-white/15 active:scale-90',
        active && 'bg-white/15',
        className,
      )}
    >
      {children}
    </button>
  );
}

function MenuRow({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full rounded-xl px-3 py-1.5 text-left text-sm font-semibold transition',
        active ? 'text-white' : 'text-slate-300 hover:bg-white/10',
      )}
      style={active ? { background: 'rgba(255,255,255,0.14)' } : undefined}
    >
      {label}
    </button>
  );
}

function ServerChips({
  servers,
  serverIndex,
  onServerChange,
}: {
  servers: Server[];
  serverIndex: number;
  onServerChange: (i: number) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {servers.map((s, i) => (
        <button
          key={`${s.name}-${i}`}
          onClick={() => onServerChange(i)}
          className={cn('chip transition hover:bg-white/20', i === serverIndex && '!bg-white/25 text-white')}
        >
          {s.name}
        </button>
      ))}
    </div>
  );
}
