'use client';

import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  Ban,
  Database,
  Gauge,
  Heart,
  Link2,
  LogIn,
  Megaphone,
  Pin,
  Plus,
  RefreshCw,
  ShieldCheck,
  Star,
  Trash2,
  Users,
  Wrench,
} from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Button, Segmented, Select, TextField, Toggle } from '@/components/ui/Controls';
import { EmptyState } from '@/components/ui/Feedback';
import { apiCacheSize, clearApiCache, pingApi } from '@/lib/kkphim';
import { useAdminStore } from '@/lib/store/admin';
import { useAuthStore } from '@/lib/store/auth';
import { useHistoryStore } from '@/lib/store/history';
import { useUIStore } from '@/lib/store/ui';
import type { Announcement, LogEntry } from '@/lib/types';
import { cn, timeAgo } from '@/lib/utils';

type Tab = 'overview' | 'users' | 'content' | 'system';

export default function AdminPage() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const setAuth = useUIStore((s) => s.setAuth);
  const [tab, setTab] = useState<Tab>('overview');

  if (!currentUser) {
    return (
      <div className="py-10">
        <EmptyState
          icon={<LogIn className="h-7 w-7" />}
          title="Yêu cầu đăng nhập quản trị"
          description="Đăng nhập bằng tài khoản Admin để truy cập bảng điều khiển. Tài khoản mẫu: admin@phimphiec.dev / phongadmin"
          action={
            <Button onClick={() => setAuth(true)} className="mt-2">
              <LogIn className="h-4 w-4" /> Đăng nhập
            </Button>
          }
        />
      </div>
    );
  }

  if (currentUser.role !== 'admin') {
    return (
      <div className="py-10">
        <EmptyState
          icon={<ShieldCheck className="h-7 w-7" />}
          title="Không có quyền truy cập"
          description="Khu vực này chỉ dành cho quản trị viên. Tài khoản của bạn hiện là người dùng thường."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 py-4">
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white md:text-3xl">Bảng điều khiển Admin</h1>
          <p className="mt-1 text-sm text-slate-400">Vận hành Phim Phiếc: người dùng, nội dung nổi bật, thông báo và hệ thống.</p>
        </div>
        <span className="ml-auto rounded-full bg-amber-400/15 px-3 py-1 text-xs font-extrabold text-amber-300">ADMIN</span>
      </div>

      {/* Tabs */}
      <div className="glass flex w-full max-w-xl rounded-full p-1">
        {(
          [
            { id: 'overview', label: 'Tổng quan', icon: <Gauge className="h-4 w-4" /> },
            { id: 'users', label: 'Người dùng', icon: <Users className="h-4 w-4" /> },
            { id: 'content', label: 'Nội dung', icon: <Pin className="h-4 w-4" /> },
            { id: 'system', label: 'Hệ thống', icon: <Wrench className="h-4 w-4" /> },
          ] as { id: Tab; label: string; icon: React.ReactNode }[]
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              'relative flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-2.5 text-xs font-bold transition sm:text-sm',
              tab === t.id ? 'text-white' : 'text-slate-400 hover:text-slate-200',
            )}
          >
            {tab === t.id && (
              <motion.span
                layoutId="admin-tab"
                className="absolute inset-0 rounded-full"
                style={{ background: 'linear-gradient(135deg, rgb(var(--accent-rgb)), #0284c7)' }}
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              />
            )}
            <span className="relative flex items-center gap-1.5">{t.icon} {t.label}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22 }}
        >
          {tab === 'overview' && <OverviewTab />}
          {tab === 'users' && <UsersTab />}
          {tab === 'content' && <ContentTab />}
          {tab === 'system' && <SystemTab />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Overview                                                            */
/* ------------------------------------------------------------------ */

function OverviewTab() {
  const visits = useAdminStore((s) => s.visits);
  const maintenance = useAdminStore((s) => s.maintenance);
  const announcements = useAdminStore((s) => s.announcements);
  const users = useAuthStore((s) => s.users);
  const byUser = useHistoryStore((s) => s.byUser);
  const [health, setHealth] = useState<{ ok: boolean; ms: number; error?: string } | null>(null);
  const [pinging, setPinging] = useState(false);

  const trending = useMemo(() => {
    const counts = new Map<string, { name: string; poster?: string; count: number }>();
    Object.values(byUser).forEach((movies) => {
      Object.values(movies).forEach((entry) => {
        const cur = counts.get(entry.movie.slug) ?? { name: entry.movie.name, poster: entry.movie.posterUrl, count: 0 };
        cur.count += 1;
        counts.set(entry.movie.slug, cur);
      });
    });
    return Array.from(counts.entries()).sort((a, b) => b[1].count - a[1].count).slice(0, 8);
  }, [byUser]);

  const runPing = async () => {
    setPinging(true);
    setHealth(await pingApi());
    setPinging(false);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={<Activity className="h-5 w-5" />} label="Tổng lượt truy cập" value={visits.toLocaleString('vi-VN')} />
        <StatCard icon={<Users className="h-5 w-5" />} label="Người dùng đã đăng ký" value={String(users.length)} />
        <StatCard icon={<Megaphone className="h-5 w-5" />} label="Thông báo đang bật" value={String(announcements.filter((a) => a.active).length)} />
        <StatCard
          icon={<Wrench className="h-5 w-5" />}
          label="Chế độ bảo trì"
          value={maintenance ? 'BẬT' : 'TẮT'}
          highlight={maintenance}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Trending */}
        <div className="glass specular rounded-3xl p-5">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-white">
            <Star className="h-4 w-4 text-amber-400" /> Xu hướng xem (theo dữ liệu cục bộ)
          </h3>
          {trending.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-400">Chưa có dữ liệu xem phim trên thiết bị này.</p>
          ) : (
            <div className="space-y-2">
              {trending.map(([slug, t], i) => (
                <Link key={slug} href={`/phim/${slug}`} className="flex items-center gap-3 rounded-2xl p-2 transition hover:bg-white/10">
                  <span className="w-5 text-center text-sm font-extrabold text-slate-500">{i + 1}</span>
                  {t.poster && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={t.poster} alt="" className="h-14 w-10 rounded-lg border border-white/10 object-cover" />
                  )}
                  <p className="line-clamp-1 flex-1 text-sm font-semibold text-slate-200">{t.name}</p>
                  <span className="chip">{t.count} lượt</span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Stream health */}
        <div className="glass specular rounded-3xl p-5">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-white">
            <Heart className="h-4 w-4 text-red-400" /> Trạng thái luồng KKPhim
          </h3>
          <p className="text-sm text-slate-400">
            Kiểm tra độ trễ thực tế tới <code className="text-slate-300">phimapi.com</code>.
          </p>
          <Button variant="glass" className="mt-4" onClick={runPing} disabled={pinging}>
            {pinging ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Activity className="h-4 w-4" />}
            {pinging ? 'Đang kiểm tra...' : 'Kiểm tra ngay'}
          </Button>
          {health && (
            <div
              className={cn(
                'mt-4 flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-bold',
                health.ok ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300' : 'border-red-400/30 bg-red-500/10 text-red-300',
              )}
            >
              <span className={cn('h-2.5 w-2.5 rounded-full', health.ok ? 'bg-emerald-400' : 'bg-red-400')} />
              {health.ok ? `Hoạt động bình thường · ${health.ms}ms` : `Lỗi: ${health.error}`}
            </div>
          )}
          <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-xs text-slate-400">
            Bộ đệm API hiện lưu <b className="text-slate-200">{apiCacheSize()}</b> phản hồi — dọn và xây lại từ tab Hệ thống.
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Users                                                               */
/* ------------------------------------------------------------------ */

function UsersTab() {
  const users = useAuthStore((s) => s.users);
  const currentUserId = useAuthStore((s) => s.currentUser?.id);
  const adminSetRole = useAuthStore((s) => s.adminSetRole);
  const adminToggleBan = useAuthStore((s) => s.adminToggleBan);
  const adminDeleteUser = useAuthStore((s) => s.adminDeleteUser);
  const logs = useAdminStore((s) => s.logs);
  const [selected, setSelected] = useState<string | null>(null);

  const userLogs = selected ? logs.filter((l) => l.userId === selected).slice(0, 20) : [];

  return (
    <div className="space-y-4">
      <div className="glass-soft overflow-hidden rounded-3xl">
        <div className="hidden grid-cols-[2fr_1.4fr_1fr_1fr_auto] gap-3 border-b border-white/10 px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 md:grid">
          <span>Người dùng</span>
          <span>Vai trò</span>
          <span>Trạng thái</span>
          <span>Tham gia</span>
          <span>Hành động</span>
        </div>
        {users.length === 0 && <p className="px-5 py-8 text-center text-sm text-slate-400">Chưa có người dùng nào.</p>}
        {users.map((u) => (
          <div key={u.id} className="grid grid-cols-1 gap-3 border-b border-white/5 px-5 py-4 transition hover:bg-white/5 md:grid-cols-[2fr_1.4fr_1fr_1fr_auto] md:items-center">
            <button onClick={() => setSelected(selected === u.id ? null : u.id)} className="flex items-center gap-3 text-left">
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-lg"
                style={{ background: 'linear-gradient(135deg, rgb(var(--accent-rgb)), #0284c7)' }}
              >
                {u.avatar}
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-2">
                  <span className="truncate text-sm font-bold text-white">{u.name}</span>
                  {u.id === currentUserId && <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[9px] font-bold text-slate-300">BẠN</span>}
                </span>
                <span className="block truncate text-xs text-slate-400">{u.email}</span>
              </span>
            </button>
            <div>
              <Select
                value={u.role}
                disabled={u.id === currentUserId}
                onChange={(e) => adminSetRole(u.id, e.target.value as 'user' | 'admin')}
                className="!py-1.5 text-xs"
              >
                <option value="user">Người dùng</option>
                <option value="admin">Quản trị viên</option>
              </Select>
            </div>
            <span
              className={cn(
                'inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold',
                u.banned ? 'bg-red-500/15 text-red-300' : 'bg-emerald-500/15 text-emerald-300',
              )}
            >
              {u.banned ? <Ban className="h-3 w-3" /> : <ShieldCheck className="h-3 w-3" />}
              {u.banned ? 'Đã khóa' : 'Hoạt động'}
            </span>
            <span className="text-xs text-slate-400">{new Date(u.createdAt).toLocaleDateString('vi-VN')}</span>
            <div className="flex gap-1.5">
              <button
                onClick={() => adminToggleBan(u.id)}
                disabled={u.role === 'admin' || u.id === currentUserId}
                title={u.banned ? 'Mở khóa' : 'Khóa tài khoản'}
                className="rounded-full border border-white/10 bg-white/5 p-2 text-slate-300 transition hover:bg-amber-500/20 hover:text-amber-300 disabled:opacity-30"
              >
                <Ban className="h-4 w-4" />
              </button>
              <button
                onClick={() => adminDeleteUser(u.id)}
                disabled={u.role === 'admin' || u.id === currentUserId}
                title="Xóa tài khoản"
                className="rounded-full border border-white/10 bg-white/5 p-2 text-slate-300 transition hover:bg-red-500/20 hover:text-red-300 disabled:opacity-30"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {selected && (
        <div className="glass rounded-3xl p-5">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-white">
            <Activity className="h-4 w-4" /> Nhật ký hoạt động — {users.find((u) => u.id === selected)?.name}
          </h3>
          {userLogs.length === 0 ? (
            <p className="text-sm text-slate-400">Chưa có hoạt động nào được ghi lại.</p>
          ) : (
            <LogList logs={userLogs} />
          )}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Content                                                             */
/* ------------------------------------------------------------------ */

function ContentTab() {
  const featured = useAdminStore((s) => s.featured);
  const toggleFeatured = useAdminStore((s) => s.toggleFeatured);
  const announcements = useAdminStore((s) => s.announcements);
  const addAnnouncement = useAdminStore((s) => s.addAnnouncement);
  const toggleAnnouncement = useAdminStore((s) => s.toggleAnnouncement);
  const removeAnnouncement = useAdminStore((s) => s.removeAnnouncement);
  const manualLinks = useAdminStore((s) => s.manualLinks);
  const addManualLink = useAdminStore((s) => s.addManualLink);
  const removeManualLink = useAdminStore((s) => s.removeManualLink);

  const [pinSlug, setPinSlug] = useState('');
  const [ann, setAnn] = useState({ title: '', body: '', level: 'info' as Announcement['level'] });
  const [link, setLink] = useState({ movieSlug: '', serverName: '', label: '', url: '' });

  return (
    <div className="space-y-6">
      {/* Featured hero */}
      <Card title="Ghim phim lên Hero Slider" icon={<Pin className="h-4 w-4" />}>
        <div className="flex flex-wrap gap-2">
          <input
            value={pinSlug}
            onChange={(e) => setPinSlug(e.target.value)}
            placeholder="Slug phim (vd: dao-hai-tac)"
            className="input-glass flex-1 py-2 text-sm"
          />
          <Button
            onClick={() => {
              const s = pinSlug.trim();
              if (s && !featured.includes(s)) toggleFeatured(s);
              setPinSlug('');
            }}
          >
            <Plus className="h-4 w-4" /> Ghim
          </Button>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {featured.length === 0 && <p className="text-xs text-slate-500">Chưa ghim phim nào — Hero dùng phim mới nhất.</p>}
          {featured.map((slug) => (
            <span key={slug} className="chip !bg-white/10">
              <Link href={`/phim/${slug}`} className="max-w-[200px] truncate hover:text-accent">{slug}</Link>
              <button onClick={() => toggleFeatured(slug)} aria-label="Bỏ ghim" className="text-slate-400 transition hover:text-red-300">
                <Trash2 className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      </Card>

      {/* Announcements */}
      <Card title="Thông báo / Nội bộ" icon={<Megaphone className="h-4 w-4" />}>
        <div className="grid gap-2 sm:grid-cols-2">
          <input
            value={ann.title}
            onChange={(e) => setAnn({ ...ann, title: e.target.value })}
            placeholder="Tiêu đề thông báo"
            className="input-glass py-2 text-sm"
          />
          <Select value={ann.level} onChange={(e) => setAnn({ ...ann, level: e.target.value as Announcement['level'] })} className="!py-2 text-sm">
            <option value="info">Thông tin</option>
            <option value="success">Thành công</option>
            <option value="warn">Cảnh báo</option>
          </Select>
        </div>
        <textarea
          value={ann.body}
          onChange={(e) => setAnn({ ...ann, body: e.target.value })}
          placeholder="Nội dung thông báo..."
          rows={2}
          className="input-glass mt-2 py-2 text-sm"
        />
        <Button
          className="mt-2"
          disabled={!ann.title.trim()}
          onClick={() => {
            addAnnouncement({ title: ann.title.trim(), body: ann.body.trim(), level: ann.level });
            setAnn({ title: '', body: '', level: 'info' });
          }}
        >
          <Plus className="h-4 w-4" /> Đăng thông báo
        </Button>
        <div className="mt-4 space-y-2">
          {announcements.map((a) => (
            <div key={a.id} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-white">{a.title}</p>
                <p className="truncate text-xs text-slate-400">{a.body || '—'}</p>
              </div>
              <span className="chip">{a.level}</span>
              <Toggle checked={a.active} onChange={() => toggleAnnouncement(a.id)} label="Bật/tắt" />
              <button onClick={() => removeAnnouncement(a.id)} aria-label="Xóa" className="rounded-full p-2 text-slate-400 transition hover:bg-red-500/15 hover:text-red-300">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </Card>

      {/* Manual stream links */}
      <Card title="Link stream thủ công" icon={<Link2 className="h-4 w-4" />}>
        <div className="grid gap-2 sm:grid-cols-2">
          <input value={link.movieSlug} onChange={(e) => setLink({ ...link, movieSlug: e.target.value })} placeholder="Slug phim (vd: one-piece)" className="input-glass py-2 text-sm" />
          <input value={link.serverName} onChange={(e) => setLink({ ...link, serverName: e.target.value })} placeholder="Tên nguồn (vd: Bản rip HD)" className="input-glass py-2 text-sm" />
          <input value={link.label} onChange={(e) => setLink({ ...link, label: e.target.value })} placeholder="Tên tập (vd: Bản đặc biệt)" className="input-glass py-2 text-sm" />
          <input value={link.url} onChange={(e) => setLink({ ...link, url: e.target.value })} placeholder="URL .m3u8" className="input-glass py-2 text-sm" />
        </div>
        <Button
          className="mt-2"
          disabled={!link.movieSlug.trim() || !link.url.trim()}
          onClick={() => {
            addManualLink({
              movieSlug: link.movieSlug.trim(),
              serverName: link.serverName.trim() || 'Nguồn thủ công',
              label: link.label.trim() || 'Bản thủ công',
              url: link.url.trim(),
            });
            setLink({ movieSlug: '', serverName: '', label: '', url: '' });
          }}
        >
          <Plus className="h-4 w-4" /> Thêm link
        </Button>
        <div className="mt-4 space-y-2">
          {manualLinks.map((l) => (
            <div key={l.id} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-white">
                  <Link href={`/phim/${l.movieSlug}`} className="hover:text-accent">{l.movieSlug}</Link> · {l.serverName}
                </p>
                <p className="truncate text-xs text-slate-500">{l.label} — {l.url}</p>
              </div>
              <button onClick={() => removeManualLink(l.id)} aria-label="Xóa" className="rounded-full p-2 text-slate-400 transition hover:bg-red-500/15 hover:text-red-300">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* System                                                              */
/* ------------------------------------------------------------------ */

function SystemTab() {
  const logs = useAdminStore((s) => s.logs);
  const clearLogs = useAdminStore((s) => s.clearLogs);
  const maintenance = useAdminStore((s) => s.maintenance);
  const setMaintenance = useAdminStore((s) => s.setMaintenance);
  const [reindexed, setReindexed] = useState(false);
  const [filter, setFilter] = useState<'all' | 'error'>('all');

  const shown = filter === 'error' ? logs.filter((l) => l.level === 'error') : logs;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <Card title="Bộ đệm API KKPhim" icon={<Database className="h-4 w-4" />}>
          <p className="text-sm text-slate-400">
            Hiện đang lưu <b className="text-slate-200">{apiCacheSize()}</b> phản hồi. Xây lại chỉ số để ép tải dữ liệu mới từ phimapi.com.
          </p>
          <Button
            variant="glass"
            className="mt-3"
            onClick={() => {
              clearApiCache();
              setReindexed(true);
            }}
          >
            <RefreshCw className="h-4 w-4" /> Xây lại bộ đệm (re-index)
          </Button>
          {reindexed && <p className="mt-2 text-xs font-semibold text-emerald-300">Đã dọn bộ đệm — lần truy cập tới sẽ tải mới hoàn toàn.</p>}
        </Card>

        <Card title="Chế độ bảo trì" icon={<Wrench className="h-4 w-4" />}>
          <p className="text-sm text-slate-400">
            Khi bật, mọi người dùng (trừ Admin) thấy màn hình bảo trì. Tiến độ xem không bị ảnh hưởng.
          </p>
          <div className="mt-3 flex items-center gap-3">
            <Toggle checked={maintenance} onChange={setMaintenance} label="Chế độ bảo trì" />
            <span className={cn('text-sm font-bold', maintenance ? 'text-amber-300' : 'text-slate-300')}>
              {maintenance ? 'Đang BẬT' : 'Đang TẮT'}
            </span>
          </div>
        </Card>
      </div>

      <Card title="Nhật ký hệ thống" icon={<AlertTriangle className="h-4 w-4" />}>
        <div className="mb-3 flex items-center justify-between">
          <Segmented
            options={[
              { label: 'Tất cả', value: 'all' as const },
              { label: 'Chỉ lỗi', value: 'error' as const },
            ]}
            value={filter}
            onChange={setFilter}
          />
          <Button variant="glass" size="sm" onClick={clearLogs}>
            <Trash2 className="h-3.5 w-3.5" /> Xóa nhật ký
          </Button>
        </div>
        {shown.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-400">Không có log nào.</p>
        ) : (
          <LogList logs={shown.slice(0, 60)} scroll />
        )}
      </Card>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Shared pieces                                                       */
/* ------------------------------------------------------------------ */

function LogList({ logs, scroll }: { logs: LogEntry[]; scroll?: boolean }) {
  return (
    <div className={cn('space-y-1', scroll && 'max-h-[420px] overflow-y-auto pr-1')}>
      {logs.map((l) => (
        <div key={l.id} className="flex items-start gap-3 rounded-xl px-3 py-2 text-xs transition hover:bg-white/5">
          <span
            className={cn(
              'mt-0.5 h-2 w-2 shrink-0 rounded-full',
              l.level === 'error' ? 'bg-red-400' : l.level === 'warn' ? 'bg-amber-400' : 'bg-emerald-400',
            )}
          />
          <div className="min-w-0 flex-1">
            <p className="text-slate-200">{l.message}</p>
            <p className="mt-0.5 text-[10px] text-slate-500">
              [{l.kind}] {l.userName ? `${l.userName} · ` : ''}{timeAgo(l.at)}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

function StatCard({ icon, label, value, highlight }: { icon: React.ReactNode; label: string; value: string; highlight?: boolean }) {
  return (
    <div className={cn('glass specular rounded-3xl p-5', highlight && 'border-amber-400/40')}>
      <div className="flex items-center gap-2 text-slate-400">{icon}<span className="text-xs font-bold uppercase tracking-wider">{label}</span></div>
      <p className="mt-2 text-2xl font-extrabold text-white md:text-3xl">{value}</p>
    </div>
  );
}

function Card({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="glass specular rounded-3xl p-5">
      <h3 className="mb-4 flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-white">{icon}{title}</h3>
      {children}
    </div>
  );
}
