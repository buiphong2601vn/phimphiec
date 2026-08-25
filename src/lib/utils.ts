import type { MovieSummary, Taxonomy } from './types';

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) seconds = 0;
  const s = Math.floor(seconds % 60);
  const m = Math.floor((seconds / 60) % 60);
  const h = Math.floor(seconds / 3600);
  const mm = h > 0 ? String(m).padStart(2, '0') : String(m);
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function stripHtml(html?: string): string {
  if (!html) return '';
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

export function toEmbeddableTrailer(url?: string): string | null {
  if (!url) return null;
  const m = url.match(/(?:youtube\.com\/(?:embed\/|watch\?v=)|youtu\.be\/)([\w-]{6,})/);
  if (m) return `https://www.youtube.com/embed/${m[1]}?autoplay=1&rel=0`;
  return url.includes('/embed/') ? url : null;
}

/** Extract "8" from "Tập 8/12" or "Hoàn Tất (32/32)" style strings. */
export function episodeProgressText(movie: Pick<MovieSummary, 'episodeCurrent' | 'episodeTotal' | 'type' | 'status'>): string | null {
  if (movie.type === 'single') return null;
  if (movie.status === 'upcoming') return null;
  const cur = movie.episodeCurrent ?? '';
  const total = movie.episodeTotal;
  const curNum = cur.match(/(\d+)\s*\/\s*(\d+)/) ?? cur.match(/(\d+)/);
  if (total && curNum) {
    return `Tập ${curNum[1]}/${total}`;
  }
  if (cur && cur.toLowerCase() !== 'full' && cur.toLowerCase() !== 'hoàn tất') {
    return cur;
  }
  return null;
}

export function isUpcoming(movie: Pick<MovieSummary, 'status' | 'episodeCurrent'>): boolean {
  if (movie.status === 'upcoming') return true;
  const c = (movie.episodeCurrent ?? '').toLowerCase();
  return c.includes('sắp chiếu') || c.includes('sap chieu') || c.includes('chưa ra');
}

export const TYPE_LABELS: Record<string, string> = {
  single: 'Phim lẻ',
  series: 'Phim bộ',
  hoathinh: 'Hoạt hình',
  tvshows: 'TV Shows',
};

export function typeLabel(type?: string): string {
  if (!type) return 'Phim';
  return TYPE_LABELS[type] ?? 'Phim';
}

export function langLabel(lang?: string): string {
  if (!lang) return '';
  return lang;
}

export function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'vừa xong';
  if (mins < 60) return `${mins} phút trước`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} ngày trước`;
  return new Date(ts).toLocaleDateString('vi-VN');
}

export function uniqTaxonomy(list: Taxonomy[]): Taxonomy[] {
  const seen = new Set<string>();
  return list.filter((t) => {
    if (!t?.slug || seen.has(t.slug)) return false;
    seen.add(t.slug);
    return true;
  });
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function uid(prefix = ''): string {
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export async function sha256(text: string): Promise<string> {
  try {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    // non-secure context fallback
    let h = 0;
    for (let i = 0; i < text.length; i++) {
      h = (Math.imul(31, h) + text.charCodeAt(i)) | 0;
    }
    return `f${h.toString(16)}${text.length}`;
  }
}
