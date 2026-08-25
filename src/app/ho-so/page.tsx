'use client';

import { Bookmark, Camera, Eye, EyeOff, Lock, LogIn, Pencil, ShieldCheck, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Button, SettingRow, TextField, Toggle } from '@/components/ui/Controls';
import { EmptyState } from '@/components/ui/Feedback';
import { Modal } from '@/components/ui/Modal';
import { historyKey, AVATAR_OPTIONS, BANNER_OPTIONS, useAuthStore } from '@/lib/store/auth';
import { useHistoryStore } from '@/lib/store/history';
import { useUIStore } from '@/lib/store/ui';
import { cn, formatTime, timeAgo } from '@/lib/utils';

export default function ProfilePage() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const setAuth = useUIStore((s) => s.setAuth);
  const byUser = useHistoryStore((s) => s.byUser);
  const favorites = useHistoryStore((s) => s.favorites);
  const removeEntry = useHistoryStore((s) => s.removeEntry);
  const [editOpen, setEditOpen] = useState(false);

  if (!currentUser) {
    return (
      <div className="py-10">
        <EmptyState
          icon={<LogIn className="h-7 w-7" />}
          title="Đăng nhập để xem hồ sơ của bạn"
          description="Hồ sơ lưu tiến độ xem, danh sách yêu thích và thống kê — hoàn toàn miễn phí, không bắt buộc để xem phim."
          action={
            <Button onClick={() => setAuth(true)} className="mt-2">
              <LogIn className="h-4 w-4" /> Đăng nhập / Đăng ký
            </Button>
          }
        />
      </div>
    );
  }

  const key = historyKey(currentUser);
  const entries = Object.values(byUser[key] ?? {}).sort((a, b) => b.updatedAt - a.updatedAt);
  const favs = favorites[key] ?? [];
  const banner = BANNER_OPTIONS.find((b) => b.key === currentUser.banner) ?? BANNER_OPTIONS[0];

  const episodesWatched = entries.reduce(
    (n, e) => n + Object.values(e.episodes).filter((p) => p.duration > 0 && p.currentTime / p.duration > 0.9).length,
    0,
  );
  const watchSeconds = entries.reduce(
    (n, e) => n + Object.values(e.episodes).reduce((m, p) => m + Math.min(p.currentTime, p.duration || p.currentTime), 0),
    0,
  );

  return (
    <div className="space-y-8 py-4">
      {/* Banner card */}
      <section className="overflow-hidden rounded-3xl border border-white/10 shadow-glass">
        <div className="relative h-40 md:h-52" style={{ background: banner.css }}>
          <div className="absolute inset-0 bg-gradient-to-t from-abyss/90 to-transparent" />
          <button
            onClick={() => setEditOpen(true)}
            className="glass absolute right-4 top-4 rounded-full p-2.5 text-white transition hover:bg-white/25"
            aria-label="Chỉnh sửa hồ sơ"
          >
            <Camera className="h-4 w-4" />
          </button>
        </div>
        <div className="glass-soft relative flex flex-col gap-4 rounded-none border-0 p-6 md:flex-row md:items-end">
          <div
            className="-mt-20 flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl border-4 border-abyss text-4xl shadow-glow-accent md:-mt-24 md:h-28 md:w-28"
            style={{ background: 'linear-gradient(135deg, rgb(var(--accent-rgb)), #0284c7)' }}
          >
            {currentUser.avatar?.startsWith('http') ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={currentUser.avatar} alt="" className="h-full w-full rounded-2xl object-cover" />
            ) : (
              currentUser.avatar
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-extrabold text-white">{currentUser.name}</h1>
              {currentUser.role === 'admin' && (
                <span className="rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-300">ADMIN</span>
              )}
              <span
                className={cn(
                  'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold',
                  currentUser.isPrivate ? 'bg-slate-500/20 text-slate-300' : 'bg-emerald-500/20 text-emerald-300',
                )}
              >
                {currentUser.isPrivate ? <Lock className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                {currentUser.isPrivate ? 'Riêng tư' : 'Công khai'}
              </span>
            </div>
            <p className="text-sm text-slate-400">{currentUser.email}</p>
            {currentUser.bio && <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-300">{currentUser.bio}</p>}
            <p className="mt-2 text-xs text-slate-500">Thành viên từ {new Date(currentUser.createdAt).toLocaleDateString('vi-VN')}</p>
          </div>
          <Button variant="glass" onClick={() => setEditOpen(true)}>
            <Pencil className="h-4 w-4" /> Chỉnh sửa
          </Button>
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="Phim đã xem" value={String(entries.length)} />
        <StatCard label="Tập đã hoàn thành" value={String(episodesWatched)} />
        <StatCard label="Tổng thời gian" value={formatTime(watchSeconds)} />
        <StatCard label="Yêu thích" value={String(favs.length)} />
      </section>

      {/* Privacy */}
      <section className="glass rounded-3xl p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 text-base font-extrabold text-white">
              <ShieldCheck className="h-5 w-5" style={{ color: 'rgb(var(--accent-rgb))' }} /> Quyền riêng tư
            </h2>
            <p className="mt-1 max-w-xl text-sm text-slate-400">
              Khi ở chế độ <b className="text-slate-200">Riêng tư</b>, chỉ bạn được xem lịch sử xem và thống kê.
              Người dùng khác sẽ thấy hồ sơ bị khóa.
            </p>
          </div>
          <Toggle
            checked={currentUser.isPrivate}
            onChange={(v) => updateProfile({ isPrivate: v })}
            label="Hồ sơ riêng tư"
          />
        </div>
        <div className="mt-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
          {currentUser.isPrivate ? (
            <>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-500/20 text-slate-300">
                <EyeOff className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-white">Hồ sơ đang ẩn</p>
                <p className="text-xs text-slate-400">Người khác ghé thăm sẽ chỉ thấy avatar và tên của bạn.</p>
              </div>
            </>
          ) : (
            <>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-300">
                <Eye className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-white">Hồ sơ công khai</p>
                <p className="text-xs text-slate-400">
                  Thống kê tổng quan ({entries.length} phim, {favs.length} yêu thích) hiển thị với mọi người.
                </p>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Watch history */}
      <section>
        <h2 className="mb-3 text-lg font-extrabold text-white">Lịch sử xem</h2>
        {entries.length === 0 ? (
          <EmptyState title="Chưa có phim nào trong lịch sử" description="Bắt đầu xem một bộ phim — tiến độ từng tập sẽ xuất hiện tại đây." />
        ) : (
          <div className="glass-soft divide-y divide-white/5 overflow-hidden rounded-3xl">
            {entries.map((e) => {
              const p = e.episodes[`${e.lastServer}:${e.lastEpisode}`];
              const pct = p && p.duration > 0 ? Math.min(100, (p.currentTime / p.duration) * 100) : 0;
              return (
                <div key={e.movie.slug} className="flex items-center gap-4 p-4 transition hover:bg-white/5">
                  <Link href={`/phim/${e.movie.slug}`} className="shrink-0">
                    {e.movie.posterUrl && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={e.movie.posterUrl} alt={e.movie.name} className="h-20 w-14 rounded-xl border border-white/10 object-cover" />
                    )}
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link href={`/phim/${e.movie.slug}`} className="line-clamp-1 text-sm font-bold text-white hover:text-accent">
                      {e.movie.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Tập {e.lastEpisode + 1}
                      {p ? ` · ${formatTime(p.currentTime)}${p.duration ? ` / ${formatTime(p.duration)}` : ''}` : ''} · {timeAgo(e.updatedAt)}
                    </p>
                    <div className="mt-2 h-1 max-w-xs overflow-hidden rounded-full bg-white/10">
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, background: 'linear-gradient(90deg, rgb(var(--accent-rgb)), #0284c7)' }} />
                    </div>
                  </div>
                  <Link href={`/xem/${e.movie.slug}?sv=${e.lastServer}&ep=${e.lastEpisode}`} className="btn-glass hidden px-4 py-2 text-xs sm:inline-flex">
                    Tiếp tục
                  </Link>
                  <button
                    onClick={() => removeEntry(key, e.movie.slug)}
                    aria-label="Xóa"
                    className="rounded-full p-2 text-slate-500 transition hover:bg-red-500/15 hover:text-red-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Favorites */}
      <section id="yeu-thich">
        <h2 className="mb-3 flex items-center gap-2 text-lg font-extrabold text-white">
          <Bookmark className="h-5 w-5" style={{ color: 'rgb(var(--accent-rgb))' }} /> Phim yêu thích
        </h2>
        {favs.length === 0 ? (
          <EmptyState title="Chưa có phim yêu thích" description="Nhấn biểu tượng bookmark trên trang chi tiết phim để lưu vào đây." />
        ) : (
          <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-6">
            {favs.map((m) => (
              <Link key={m.slug} href={`/phim/${m.slug}`} className="group">
                <div className="overflow-hidden rounded-2xl border border-white/10">
                  {m.posterUrl && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={m.posterUrl} alt={m.name} loading="lazy" className="aspect-[2/3] w-full object-cover transition group-hover:scale-105" />
                  )}
                </div>
                <p className="movie-title mt-1.5 line-clamp-2 text-xs font-bold text-slate-200 group-hover:text-accent">{m.name}</p>
              </Link>
            ))}
          </div>
        )}
      </section>

      <EditProfileModal open={editOpen} onClose={() => setEditOpen(false)} />
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass specular rounded-3xl p-5 text-center">
      <p className="text-2xl font-extrabold text-white md:text-3xl">{value}</p>
      <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</p>
    </div>
  );
}

function EditProfileModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const currentUser = useAuthStore((s) => s.currentUser);
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const [name, setName] = useState(currentUser?.name ?? '');
  const [bio, setBio] = useState(currentUser?.bio ?? '');
  const [avatar, setAvatar] = useState(currentUser?.avatar ?? '🎬');
  const [avatarUrl, setAvatarUrl] = useState(currentUser?.avatar?.startsWith('http') ? currentUser.avatar : '');
  const [banner, setBanner] = useState(currentUser?.banner ?? 'ocean');
  if (!currentUser) return null;

  const save = () => {
    updateProfile({
      name: name.trim() || currentUser.name,
      bio: bio.trim(),
      avatar: avatarUrl.trim().startsWith('http') ? avatarUrl.trim() : avatar,
      banner,
    });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Chỉnh sửa hồ sơ">
      <div className="space-y-4">
        <TextField label="Tên hiển thị" value={name} onChange={(e) => setName(e.target.value)} placeholder="Tên của bạn" />
        <TextField label="Bio" value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Vài dòng về bạn..." />

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Avatar</p>
          <div className="flex flex-wrap gap-1.5">
            {AVATAR_OPTIONS.map((a) => (
              <button
                key={a}
                onClick={() => {
                  setAvatar(a);
                  setAvatarUrl('');
                }}
                className={cn(
                  'h-10 w-10 rounded-2xl border text-lg transition hover:-translate-y-0.5',
                  avatar === a && !avatarUrl ? 'border-white shadow-glow-accent' : 'border-white/15 bg-white/5',
                )}
              >
                {a}
              </button>
            ))}
          </div>
          <input
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="Hoặc dán URL ảnh avatar..."
            className="input-glass mt-2 py-2 text-xs"
          />
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Ảnh bìa</p>
          <div className="flex flex-wrap gap-2">
            {BANNER_OPTIONS.map((b) => (
              <button
                key={b.key}
                onClick={() => setBanner(b.key)}
                className={cn(
                  'h-10 w-20 rounded-xl border-2 transition hover:-translate-y-0.5',
                  banner === b.key ? 'border-white shadow-glow-accent' : 'border-white/10',
                )}
                style={{ background: b.css }}
                title={b.label}
              />
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <Button variant="glass" onClick={onClose}>Hủy</Button>
          <Button onClick={save}>Lưu thay đổi</Button>
        </div>
      </div>
    </Modal>
  );
}
