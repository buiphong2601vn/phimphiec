'use client';

import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { AuthModal } from '@/components/auth/AuthModal';
import { AnnouncementBar } from './AnnouncementBar';
import { Background } from './Background';
import { CommandPalette } from './CommandPalette';
import { ContextMenuProvider } from './ContextMenuProvider';
import { Footer } from './Footer';
import { MaintenanceOverlay } from './MaintenanceOverlay';
import { Navbar } from './Navbar';
import { useApiErrorSink } from '@/hooks/useApi';
import { useAdminStore } from '@/lib/store/admin';
import { useAuthStore } from '@/lib/store/auth';
import { syncHistoryFromServer } from '@/lib/store/history';
import { applyDocumentSettings, useSettingsStore } from '@/lib/store/settings';

/**
 * Client shell: applies persisted settings, seeds the admin account,
 * counts visits, collects global errors, and mounts global overlays.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const settings = useSettingsStore();
  const seedAdmin = useAuthStore((s) => s.seedAdmin);
  const loadSession = useAuthStore((s) => s.loadSession);
  const booted = useRef(false);

  useApiErrorSink();

  /* One-time boot: seed admin, restore session, count visit, wire error listeners */
  useEffect(() => {
    if (booted.current) return;
    booted.current = true;
    seedAdmin().then(() => loadSession());
    try {
      if (!sessionStorage.getItem('pp_counted')) {
        sessionStorage.setItem('pp_counted', '1');
        useAdminStore.getState().addVisit();
      }
    } catch {
      /* noop */
    }

    const addLog = useAdminStore.getState().addLog;
    const onError = (e: ErrorEvent) => addLog('error', 'system', `JS Error: ${e.message}`);
    const onRejection = (e: PromiseRejectionEvent) =>
      addLog('error', 'system', `Promise bị từ chối: ${String(e.reason).slice(0, 200)}`);
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onRejection);
    return () => {
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onRejection);
    };
  }, [seedAdmin, loadSession]);

  /* Live-apply personalization */
  useEffect(() => {
    applyDocumentSettings(settings);
  }, [settings]);

  /* Kéo lịch sử xem từ server khi có tài khoản (đăng nhập/đổi tài khoản) */
  const currentUserId = useAuthStore((s) => s.currentUser?.id);
  useEffect(() => {
    if (currentUserId) void syncHistoryFromServer(currentUserId);
  }, [currentUserId]);

  return (
    <>
      <Background />
      <Navbar />
      <AnnouncementBar />
      <main className="mx-auto min-h-[70vh] w-full max-w-7xl px-3 pb-8 pt-4">{children}</main>
      <Footer />
      <CommandPalette />
      <AuthModal />
      <MaintenanceOverlay />
      <ContextMenuProvider />
    </>
  );
}
