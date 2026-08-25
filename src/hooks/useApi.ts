'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { setApiErrorSink } from '@/lib/kkphim';
import { useAdminStore } from '@/lib/store/admin';

/* ------------------------------------------------------------------ */

export function useDebounce<T>(value: T, ms = 350): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return debounced;
}

/* ------------------------------------------------------------------ */

export interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

/** Client-only async loader with stale-guard, error state and manual reload. */
export function useAsync<T>(loader: () => Promise<T>, deps: unknown[]): AsyncState<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    setLoading(true);
    setError(null);
    loader()
      .then((res) => {
        if (alive.current) {
          setData(res);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (alive.current) {
          setError(err instanceof Error ? err.message : 'Đã có lỗi xảy ra khi tải dữ liệu.');
          setLoading(false);
        }
      });
    return () => {
      alive.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  return { data, loading, error, reload };
}

/* ------------------------------------------------------------------ */

/** Route KKPhim client errors into the admin error log. Mount once. */
export function useApiErrorSink() {
  useEffect(() => {
    const addLog = useAdminStore.getState().addLog;
    setApiErrorSink((message) => addLog('error', 'api', message));
    return () => setApiErrorSink(null);
  }, []);
}
