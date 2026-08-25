'use client';

import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  ChevronDown,
  Clapperboard,
  Command,
  Film,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  Tv,
  User,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { COUNTRIES, GENRES } from '@/lib/kkphim';
import { useAuthStore } from '@/lib/store/auth';
import { useUIStore } from '@/lib/store/ui';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/', label: 'Trang chủ' },
  { href: '/danh-sach/phim-le', label: 'Phim Lẻ' },
  { href: '/danh-sach/phim-bo', label: 'Phim Bộ' },
  { href: '/danh-sach/tv-shows', label: 'TV Shows' },
];

export function Navbar() {
  const pathname = usePathname();
  const currentUser = useAuthStore((s) => s.currentUser);
  const logout = useAuthStore((s) => s.logout);
  const setPalette = useUIStore((s) => s.setPalette);
  const setAuth = useUIStore((s) => s.setAuth);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const exploreRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (exploreRef.current && !exploreRef.current.contains(e.target as Node)) setExploreOpen(false);
      if (userRef.current && !userRef.current.contains(e.target as Node)) setUserOpen(false);
    };
    window.addEventListener('mousedown', onClick);
    return () => window.removeEventListener('mousedown', onClick);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setExploreOpen(false);
    setUserOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-4">
      <nav className="glass specular mx-auto flex h-16 max-w-7xl items-center gap-2 rounded-full px-3 sm:px-5">
        {/* Logo */}
        <Link href="/" className="group flex shrink-0 items-center gap-2.5">
          <motion.span
            whileHover={{ rotate: -8, scale: 1.08 }}
            transition={{ type: 'spring', stiffness: 400, damping: 15 }}
            className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/20 shadow-glow-accent"
            style={{ background: 'linear-gradient(135deg, rgb(var(--accent-rgb)), #0284c7)' }}
          >
            <Clapperboard className="h-5 w-5 text-white" />
          </motion.span>
          <span className="hidden text-lg font-extrabold tracking-tight sm:block">
            <span className="glow-text" style={{ color: 'rgb(var(--accent-rgb))' }}>Phim</span>{' '}
            <span className="text-white">Phiếc</span>
          </span>
        </Link>

        {/* Desktop links */}
        <div className="ml-2 hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'relative rounded-full px-4 py-2 text-sm font-semibold transition',
                  active ? 'text-white' : 'text-slate-300 hover:text-white',
                )}
              >
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-full border border-white/15 bg-white/10"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  />
                )}
                <span className="relative">{link.label}</span>
              </Link>
            );
          })}

          {/* Explore dropdown */}
          <div className="relative" ref={exploreRef}>
            <button
              onClick={() => setExploreOpen((v) => !v)}
              className={cn(
                'flex items-center gap-1 rounded-full px-4 py-2 text-sm font-semibold transition hover:text-white',
                exploreOpen ? 'text-white' : 'text-slate-300',
              )}
            >
              Khám phá <ChevronDown className={cn('h-4 w-4 transition-transform', exploreOpen && 'rotate-180')} />
            </button>
            <AnimatePresence>
              {exploreOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.97 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  className="glass-menu absolute left-0 top-full mt-3 grid w-[560px] grid-cols-2 gap-6 rounded-3xl p-6"
                >
                  <div>
                    <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                      <Film className="h-3.5 w-3.5" /> Thể loại
                    </p>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                      {GENRES.slice(0, 12).map((g) => (
                        <Link
                          key={g.slug}
                          href={`/the-loai/${g.slug}`}
                          className="text-sm text-slate-300 transition hover:text-accent"
                        >
                          {g.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                      <Tv className="h-3.5 w-3.5" /> Quốc gia
                    </p>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                      {COUNTRIES.slice(0, 12).map((c) => (
                        <Link
                          key={c.slug}
                          href={`/quoc-gia/${c.slug}`}
                          className="text-sm text-slate-300 transition hover:text-accent"
                        >
                          {c.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="flex-1" />

        {/* Search trigger */}
        <button
          onClick={() => setPalette(true)}
          className="group hidden items-center gap-2.5 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-slate-400 transition hover:border-white/25 hover:bg-white/15 sm:flex"
        >
          <Search className="h-4 w-4 text-slate-400 transition group-hover:text-accent" />
          <span className="pr-6">Tìm kiếm phim...</span>
          <kbd className="flex items-center gap-0.5 rounded-md border border-white/15 bg-white/10 px-1.5 py-0.5 text-[10px] font-bold text-slate-300">
            <Command className="h-3 w-3" />K
          </kbd>
        </button>
        <button
          onClick={() => setPalette(true)}
          aria-label="Tìm kiếm"
          className="rounded-full border border-white/15 bg-white/10 p-2.5 text-slate-300 transition hover:bg-white/20 sm:hidden"
        >
          <Search className="h-4 w-4" />
        </button>

        {/* Auth area */}
        {currentUser ? (
          <div className="relative" ref={userRef}>
            <button
              onClick={() => setUserOpen((v) => !v)}
              className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 p-1 pr-2.5 transition hover:bg-white/20"
            >
              <span
                className="flex h-8 w-8 items-center justify-center rounded-full text-base"
                style={{ background: 'linear-gradient(135deg, rgb(var(--accent-rgb)), #0284c7)' }}
              >
                {currentUser.avatar?.startsWith('http') ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={currentUser.avatar} alt="" className="h-full w-full rounded-full object-cover" />
                ) : (
                  <span>{currentUser.avatar}</span>
                )}
              </span>
              <span className="hidden max-w-[110px] truncate text-sm font-semibold text-white md:block">
                {currentUser.name}
              </span>
              <ChevronDown className={cn('h-3.5 w-3.5 text-slate-400 transition-transform', userOpen && 'rotate-180')} />
            </button>
            <AnimatePresence>
              {userOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.97 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  className="glass-menu absolute right-0 top-full mt-3 w-56 rounded-3xl p-2"
                >
                  <div className="border-b border-white/10 px-3 py-2.5">
                    <p className="truncate text-sm font-bold text-white">{currentUser.name}</p>
                    <p className="truncate text-xs text-slate-400">{currentUser.email}</p>
                    {currentUser.role === 'admin' && (
                      <span className="mt-1.5 inline-flex rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                        ADMIN
                      </span>
                    )}
                  </div>
                  <MenuLink href="/ho-so" icon={<User className="h-4 w-4" />} label="Hồ sơ cá nhân" />
                  <MenuLink href="/ho-so#yeu-thich" icon={<Bookmark className="h-4 w-4" />} label="Phim yêu thích" />
                  <MenuLink href="/cai-dat" icon={<Settings className="h-4 w-4" />} label="Cài đặt" />
                  {currentUser.role === 'admin' && (
                    <MenuLink href="/admin" icon={<LayoutDashboard className="h-4 w-4" />} label="Admin Panel" />
                  )}
                  <button
                    onClick={() => {
                      logout();
                      setUserOpen(false);
                    }}
                    className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold text-red-300 transition hover:bg-red-500/15"
                  >
                    <LogOut className="h-4 w-4" /> Đăng xuất
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          <button
            onClick={() => setAuth(true)}
            className="btn-accent px-5 py-2 text-sm"
          >
            <User className="h-4 w-4" /> <span className="hidden sm:inline">Đăng nhập</span>
          </button>
        )}

        {/* Mobile hamburger */}
        <button
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Menu"
          className="rounded-full border border-white/15 bg-white/10 p-2.5 text-slate-300 transition hover:bg-white/20 lg:hidden"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </nav>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="glass-strong mx-auto mt-2 max-w-7xl rounded-3xl p-4 lg:hidden"
          >
            <div className="grid grid-cols-2 gap-2">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'rounded-2xl px-4 py-3 text-sm font-semibold transition',
                    pathname === link.href ? 'bg-white/15 text-white' : 'bg-white/5 text-slate-300',
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </div>
            <p className="mb-2 mt-4 px-1 text-xs font-bold uppercase tracking-wider text-slate-400">Thể loại</p>
            <div className="flex flex-wrap gap-1.5">
              {GENRES.slice(0, 8).map((g) => (
                <Link key={g.slug} href={`/the-loai/${g.slug}`} className="chip hover:bg-white/20">
                  {g.name}
                </Link>
              ))}
            </div>
            <p className="mb-2 mt-4 px-1 text-xs font-bold uppercase tracking-wider text-slate-400">Quốc gia</p>
            <div className="flex flex-wrap gap-1.5">
              {COUNTRIES.slice(0, 8).map((c) => (
                <Link key={c.slug} href={`/quoc-gia/${c.slug}`} className="chip hover:bg-white/20">
                  {c.name}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function MenuLink({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10 hover:text-white"
    >
      {icon} {label}
    </Link>
  );
}
