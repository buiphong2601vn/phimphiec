'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Clapperboard, Eye, EyeOff, Lock, Mail, ShieldCheck, User } from 'lucide-react';
import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Feedback';
import { useAuthStore } from '@/lib/store/auth';
import { useUIStore } from '@/lib/store/ui';
import { cn } from '@/lib/utils';

export function AuthModal() {
  const open = useUIStore((s) => s.authOpen);
  const setAuth = useUIStore((s) => s.setAuth);
  const login = useAuthStore((s) => s.login);
  const register = useAuthStore((s) => s.register);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const close = () => {
    setAuth(false);
    setError(null);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    const res =
      mode === 'login'
        ? await login(email, password, remember)
        : await register(name, email, password, remember);
    setBusy(false);
    if (res.ok) {
      close();
      setName('');
      setEmail('');
      setPassword('');
    } else {
      setError(res.error ?? 'Đã có lỗi xảy ra.');
    }
  };

  return (
    <Modal open={open} onClose={close}>
      <div className="text-center">
        <motion.div
          animate={{ rotate: [0, -8, 8, 0] }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl shadow-glow-accent"
          style={{ background: 'linear-gradient(135deg, rgb(var(--accent-rgb)), #0284c7)' }}
        >
          <Clapperboard className="h-8 w-8 text-white" />
        </motion.div>
        <h3 className="text-2xl font-extrabold text-white">
          {mode === 'login' ? 'Chào mừng trở lại' : 'Tham gia Phim Phiếc'}
        </h3>
        <p className="mt-1.5 text-sm text-slate-400">
          Xem phim luôn miễn phí — tài khoản chỉ để lưu tiến độ & danh sách yêu thích.
        </p>
      </div>

      {/* Tabs */}
      <div className="relative mt-6 grid grid-cols-2 rounded-full border border-white/15 bg-white/5 p-1">
        {(['login', 'register'] as const).map((m) => (
          <button
            key={m}
            onClick={() => {
              setMode(m);
              setError(null);
            }}
            className={cn(
              'relative rounded-full py-2 text-sm font-bold transition',
              mode === m ? 'text-white' : 'text-slate-400 hover:text-slate-200',
            )}
          >
            {mode === m && (
              <motion.span
                layoutId="auth-tab"
                className="absolute inset-0 rounded-full"
                style={{ background: 'linear-gradient(135deg, rgb(var(--accent-rgb)), #0284c7)' }}
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              />
            )}
            <span className="relative">{m === 'login' ? 'Đăng nhập' : 'Đăng ký'}</span>
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="mt-5 space-y-3.5">
        {mode === 'register' && (
          <div className="relative">
            <User className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Tên hiển thị"
              className="input-glass pl-11"
              required
            />
          </div>
        )}
        <div className="relative">
          <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="input-glass pl-11"
            required
          />
        </div>
        <div className="relative">
          <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type={showPass ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mật khẩu (tối thiểu 6 ký tự)"
            className="input-glass pl-11 pr-11"
            required
          />
          <button
            type="button"
            onClick={() => setShowPass((v) => !v)}
            aria-label="Hiện/ẩn mật khẩu"
            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-slate-300"
          >
            {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        {/* Remember this device */}
        <button
          type="button"
          onClick={() => setRemember((v) => !v)}
          className="flex w-full items-center gap-2.5 text-left"
        >
          <span
            className={cn(
              'flex h-5 w-5 items-center justify-center rounded-md border transition',
              remember ? 'border-transparent text-white' : 'border-white/25 text-transparent',
            )}
            style={remember ? { background: 'linear-gradient(135deg, rgb(var(--accent-rgb)), #0284c7)' } : undefined}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
          </span>
          <span className="text-sm text-slate-300">
            Ghi nhớ thiết bị này <span className="text-slate-500">(đăng nhập tự động lần sau)</span>
          </span>
        </button>

        <AnimatePresence>
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="rounded-2xl border border-red-400/30 bg-red-500/15 px-4 py-2.5 text-sm font-medium text-red-300"
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>

        <button type="submit" disabled={busy} className="btn-accent w-full py-3.5 text-sm disabled:opacity-60">
          {busy ? <Spinner /> : mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản'}
        </button>
      </form>

      <p className="mt-4 text-center text-xs text-slate-500">
        Xem phim hoàn toàn miễn phí — tài khoản chỉ để lưu tiến độ &amp; yêu thích.
      </p>
    </Modal>
  );
}
