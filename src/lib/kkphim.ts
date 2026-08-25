import type {
  AudioFilter,
  Episode,
  ListType,
  MovieDetail,
  MovieSummary,
  Paged,
  Server,
  SortField,
  Taxonomy,
} from './types';
import { uniqTaxonomy } from './utils';

export const KKPHIM_BASE = 'https://phimapi.com';

/* ------------------------------------------------------------------ */
/* Static taxonomy (KKPhim catalog)                                    */
/* ------------------------------------------------------------------ */

export const GENRES: Taxonomy[] = [
  { name: 'Hành Động', slug: 'hanh-dong' },
  { name: 'Phiêu Lưu', slug: 'phieu-luu' },
  { name: 'Hài Hước', slug: 'hai-huoc' },
  { name: 'Hình Sự', slug: 'hinh-su' },
  { name: 'Kinh Dị', slug: 'kinh-di' },
  { name: 'Tình Cảm', slug: 'tinh-cam' },
  { name: 'Tâm Lý', slug: 'tam-ly' },
  { name: 'Cổ Trang', slug: 'co-trang' },
  { name: 'Viễn Tưởng', slug: 'vien-tuong' },
  { name: 'Hoạt Hình', slug: 'hoat-hinh' },
  { name: 'Gia Đình', slug: 'gia-dinh' },
  { name: 'Chiến Tranh', slug: 'chien-tranh' },
  { name: 'Võ Thuật', slug: 'vo-thuat' },
  { name: 'Bí Ẩn', slug: 'bi-an' },
  { name: 'Học Đường', slug: 'hoc-duong' },
  { name: 'Thần Thoại', slug: 'than-thoai' },
  { name: 'Khoa Học', slug: 'khoa-hoc' },
  { name: 'Thể Thao', slug: 'the-thao' },
  { name: 'Lịch Sử', slug: 'lich-su' },
  { name: 'Âm Nhạc', slug: 'am-nhac' },
];

export const COUNTRIES: Taxonomy[] = [
  { name: 'Trung Quốc', slug: 'trung-quoc' },
  { name: 'Hàn Quốc', slug: 'han-quoc' },
  { name: 'Nhật Bản', slug: 'nhat-ban' },
  { name: 'Thái Lan', slug: 'thai-lan' },
  { name: 'Âu Mỹ', slug: 'au-my' },
  { name: 'Việt Nam', slug: 'viet-nam' },
  { name: 'Đài Loan', slug: 'dai-loan' },
  { name: 'Hồng Kông', slug: 'hong-kong' },
  { name: 'Ấn Độ', slug: 'an-do' },
  { name: 'Anh', slug: 'anh' },
  { name: 'Pháp', slug: 'phap' },
  { name: 'Nga', slug: 'nga' },
  { name: 'Canada', slug: 'canada' },
  { name: 'Úc', slug: 'uc' },
  { name: 'Philippines', slug: 'philippines' },
  { name: 'Malaysia', slug: 'malaysia' },
];

export const YEARS: number[] = Array.from({ length: 16 }, (_, i) => 2026 - i);

export const SORT_OPTIONS: { label: string; field: SortField }[] = [
  { label: 'Mới cập nhật', field: 'modified.time' },
  { label: 'Phổ biến nhất', field: 'view' },
  { label: 'Điểm đánh giá', field: 'vote_average' },
  { label: 'Năm phát hành', field: 'year' },
];

export const AUDIO_OPTIONS: { label: string; value: AudioFilter }[] = [
  { label: 'Tất cả', value: 'all' },
  { label: 'Thuyết Minh / Lồng Tiếng', value: 'dub' },
  { label: 'Phụ Đề (Vietsub)', value: 'sub' },
];

export const LIST_TYPE_META: Record<ListType, { title: string; api: string }> = {
  'phim-le': { title: 'Phim Lẻ', api: 'phim-le' },
  'phim-bo': { title: 'Phim Bộ', api: 'phim-bo' },
  'tv-shows': { title: 'TV Shows', api: 'tv-shows' },
};

export const TRENDING_KEYWORDS = [
  'one piece',
  'đảo hải tặc',
  'naruto',
  'loki',
  'squid game',
  'hành động',
  'khủng long',
  'anime',
  'marvel',
  'couple of mirrors',
];

/* ------------------------------------------------------------------ */
/* Error sink — wired to admin error logs at runtime                   */
/* ------------------------------------------------------------------ */

type Sink = (message: string) => void;
let errorSink: Sink | null = null;
export function setApiErrorSink(fn: Sink | null) {
  errorSink = fn;
}
function reportError(message: string) {
  errorSink?.(message);
}

/* ------------------------------------------------------------------ */
/* Cache (in-memory + localStorage, re-indexable from admin)           */
/* ------------------------------------------------------------------ */

const CACHE_PREFIX = 'pp_apicache_';
const LIST_TTL = 10 * 60 * 1000;
const DETAIL_TTL = 30 * 60 * 1000;
const mem = new Map<string, unknown>();

function cacheGet<T>(key: string): T | null {
  if (mem.has(key)) return mem.get(key) as T;
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { t: number; v: T };
    if (Date.now() - parsed.t > (key.startsWith('d:') ? DETAIL_TTL : LIST_TTL)) {
      localStorage.removeItem(CACHE_PREFIX + key);
      return null;
    }
    mem.set(key, parsed.v);
    return parsed.v;
  } catch {
    return null;
  }
}

function cacheSet<T>(key: string, value: T) {
  mem.set(key, value);
  try {
    localStorage.setItem(CACHE_PREFIX + key, JSON.stringify({ t: Date.now(), v: value }));
  } catch {
    /* storage full — memory cache still works */
  }
}

export function clearApiCache() {
  mem.clear();
  try {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k?.startsWith(CACHE_PREFIX)) keys.push(k);
    }
    keys.forEach((k) => localStorage.removeItem(k));
  } catch {
    /* noop */
  }
  return true;
}

export function apiCacheSize(): number {
  try {
    let n = 0;
    for (let i = 0; i < localStorage.length; i++) {
      if (localStorage.key(i)?.startsWith(CACHE_PREFIX)) n++;
    }
    return n;
  } catch {
    return 0;
  }
}

/* ------------------------------------------------------------------ */
/* Raw fetch                                                           */
/* ------------------------------------------------------------------ */

async function fetchJson<T = unknown>(path: string, timeoutMs = 15000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${KKPHIM_BASE}${path}`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`API ${res.status} ${res.statusText} — ${path}`);
    return (await res.json()) as T;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    reportError(`KKPhim: ${msg}`);
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

/* ------------------------------------------------------------------ */
/* Normalization — handles both v1 (data.items) and legacy shapes      */
/* ------------------------------------------------------------------ */

interface RawTaxo {
  id?: string;
  name?: string;
  slug?: string;
}
interface RawMovie {
  _id?: string;
  id?: string;
  slug?: string;
  name?: string;
  origin_name?: string;
  poster_url?: string;
  thumb_url?: string;
  year?: number | string;
  quality?: string;
  lang?: string;
  language?: string;
  time?: string;
  episode_current?: string;
  current_episode?: string;
  episode_total?: number | string;
  type?: string;
  status?: string;
  chieurap?: boolean;
  view?: number;
  content?: string;
  trailer_url?: string;
  actor?: string[];
  casts?: string[];
  director?: string[];
  category?: RawTaxo[] | { groups?: RawTaxo[] };
  country?: RawTaxo[] | { groups?: RawTaxo[] };
  tmdb?: { vote_average?: number } | null;
  imdb?: { vote_average?: number } | null;
  modified?: { time?: string };
}
interface RawEpisode {
  name?: string;
  slug?: string;
  filename?: string;
  link_m3u8?: string;
  link_embed?: string;
}
interface RawListResponse {
  status?: boolean | string;
  items?: RawMovie[];
  movie?: RawMovie;
  episodes?: { server_name?: string; server_data?: RawEpisode[]; items?: RawEpisode[] }[];
  data?: { items?: RawMovie[]; params?: { pagination?: RawPagination } };
  params?: { pagination?: RawPagination };
  pagination?: RawPagination;
}
interface RawPagination {
  totalItems?: number;
  totalPages?: number;
  currentPage?: number;
}

function taxoList(v: RawTaxo[] | { groups?: RawTaxo[] } | undefined): Taxonomy[] {
  const arr = Array.isArray(v) ? v : v?.groups ?? [];
  return uniqTaxonomy(
    arr
      .filter((t) => t?.name && t?.slug)
      .map((t) => ({ id: t.id, name: t.name as string, slug: t.slug as string })),
  );
}

function posterFix(url?: string): string {
  if (!url) return '';
  if (url.startsWith('http')) return url;
  return `https://phimimg.com/${url.replace(/^\//, '')}`;
}

function extractM3u8FromEmbed(embed?: string): string | undefined {
  if (!embed) return undefined;
  try {
    const u = new URL(embed);
    const inner = u.searchParams.get('url');
    if (inner && inner.includes('.m3u8')) return inner;
  } catch {
    /* not a url */
  }
  return undefined;
}

export function normalizeMovie(raw: RawMovie): MovieSummary {
  const rating = Math.max(raw.tmdb?.vote_average ?? 0, raw.imdb?.vote_average ?? 0);
  return {
    id: raw._id ?? raw.id ?? raw.slug ?? '',
    slug: raw.slug ?? '',
    name: raw.name ?? 'Không rõ tên',
    originName: raw.origin_name ?? '',
    posterUrl: posterFix(raw.poster_url),
    thumbUrl: posterFix(raw.thumb_url ?? raw.poster_url),
    year: raw.year ? Number(raw.year) : undefined,
    quality: raw.quality,
    lang: raw.lang ?? raw.language,
    time: raw.time,
    episodeCurrent: raw.episode_current ?? raw.current_episode,
    episodeTotal: raw.episode_total ? Number(raw.episode_total) : undefined,
    type: raw.type,
    status: raw.status,
    chieurap: raw.chieurap,
    view: raw.view,
    rating: rating > 0 ? rating : undefined,
    categories: taxoList(raw.category),
    countries: taxoList(raw.country),
    modifiedTime: raw.modified?.time,
  };
}

function pickList(json: RawListResponse): { items: RawMovie[]; pagination?: RawPagination } {
  if (json.data?.items) return { items: json.data.items, pagination: json.data.params?.pagination };
  if (json.items) return { items: json.items, pagination: json.pagination ?? json.params?.pagination };
  return { items: [], pagination: undefined };
}

function toPaged(movies: MovieSummary[], pagination: RawPagination | undefined, fallbackPage: number): Paged<MovieSummary> {
  return {
    items: movies,
    page: pagination?.currentPage ?? fallbackPage,
    totalPages: Math.min(pagination?.totalPages ?? 1, 200),
    totalItems: pagination?.totalItems ?? movies.length,
  };
}

/* ------------------------------------------------------------------ */
/* Public endpoints                                                    */
/* ------------------------------------------------------------------ */

export interface ListParams {
  page?: number;
  limit?: number;
  sortField?: SortField;
  sortOrder?: 'desc' | 'asc';
  category?: string;
  country?: string;
  year?: string;
}

function buildQuery(p: ListParams): string {
  const q = new URLSearchParams();
  q.set('page', String(p.page ?? 1));
  if (p.limit) q.set('limit', String(p.limit));
  if (p.sortField) q.set('sort_field', p.sortField);
  if (p.sortOrder) q.set('sort_order', p.sortOrder);
  if (p.category) q.set('category', p.category);
  if (p.country) q.set('country', p.country);
  if (p.year) q.set('year', p.year);
  return q.toString();
}

async function fetchList(path: string, fallbackPath: string, p: ListParams): Promise<Paged<MovieSummary>> {
  const key = `l:${path}?${buildQuery(p)}`;
  const cached = cacheGet<Paged<MovieSummary>>(key);
  if (cached) return cached;
  let json: RawListResponse;
  try {
    json = await fetchJson<RawListResponse>(path);
  } catch {
    // Chỉ fallback khi lỗi mạng/HTTP — kết quả RỖNG do bộ lọc là hợp lệ,
    // không được fetch fallback mất lọc rồi hiển thị sai.
    json = await fetchJson<RawListResponse>(fallbackPath);
  }
  const { items, pagination } = pickList(json);
  const result = toPaged(items.filter((m) => m?.slug).map(normalizeMovie), pagination, p.page ?? 1);
  cacheSet(key, result);
  return result;
}

export function getNewest(page = 1, limit = 24) {
  return fetchList(
    `/danh-sach/phim-moi-cap-nhat-v3?page=${page}&limit=${limit}`,
    `/danh-sach/phim-moi-cap-nhat?page=${page}&limit=${limit}`,
    { page, limit },
  );
}

export function getListByType(type: ListType, p: ListParams) {
  return fetchList(`/v1/api/danh-sach/${type}?${buildQuery(p)}`, `/danh-sach/${type}?page=${p.page ?? 1}`, p);
}

export function getByGenre(slug: string, p: ListParams) {
  return fetchList(
    `/v1/api/the-loai/${slug}?${buildQuery(p)}`,
    `/the-loai/${slug}?page=${p.page ?? 1}`,
    p,
  );
}

export function getByCountry(slug: string, p: ListParams) {
  return fetchList(
    `/v1/api/quoc-gia/${slug}?${buildQuery(p)}`,
    `/quoc-gia/${slug}?page=${p.page ?? 1}`,
    p,
  );
}

export async function searchMovies(keyword: string, page = 1, limit = 24): Promise<Paged<MovieSummary>> {
  const trimmed = keyword.trim();
  if (!trimmed) return { items: [], page: 1, totalPages: 1, totalItems: 0 };
  const key = `l:search:${trimmed}:${page}`;
  const cached = cacheGet<Paged<MovieSummary>>(key);
  if (cached) return cached;
  const q = new URLSearchParams({ keyword: trimmed, page: String(page), limit: String(limit) });
  const { items, pagination } = pickList(await fetchJson<RawListResponse>(`/tim-kiem?${q.toString()}`));
  const result = toPaged(items.filter((m) => m?.slug).map(normalizeMovie), pagination, page);
  cacheSet(key, result);
  return result;
}

export async function getMovieDetail(slug: string): Promise<MovieDetail> {
  const key = `d:${slug}`;
  const cached = cacheGet<MovieDetail>(key);
  if (cached) return cached;
  const json = await fetchJson<RawListResponse>(`/phim/${encodeURIComponent(slug)}`);
  if (!json.movie?.slug) throw new Error(`Không tìm thấy phim: ${slug}`);
  const raw = json.movie;
  const rawServers = json.episodes ?? [];
  const servers: Server[] = rawServers
    .filter((sv) => (sv.server_data ?? sv.items ?? []).length > 0)
    .map((sv) => ({
      name: sv.server_name ?? 'Nguồn',
      episodes: (sv.server_data ?? sv.items ?? []).map(
        (ep): Episode => ({
          name: ep.name ?? '',
          slug: ep.slug ?? '',
          m3u8: ep.link_m3u8?.trim() || extractM3u8FromEmbed(ep.link_embed),
          embed: ep.link_embed?.trim() || undefined,
        }),
      ),
    }));
  const detail: MovieDetail = {
    ...normalizeMovie(raw),
    content: raw.content ?? '',
    trailerUrl: raw.trailer_url,
    actor: (raw.actor ?? raw.casts ?? []).filter(Boolean).slice(0, 12),
    director: (raw.director ?? []).filter(Boolean),
    servers,
  };
  cacheSet(key, detail);
  return detail;
}

/** Client-side audio filter (API has no lang param). */
export function filterByAudio(items: MovieSummary[], audio: AudioFilter): MovieSummary[] {
  if (audio === 'all') return items;
  return items.filter((m) => {
    const l = (m.lang ?? '').toLowerCase();
    if (audio === 'dub') return l.includes('thuyết minh') || l.includes('thuyet minh') || l.includes('lồng tiếng');
    return l.includes('vietsub') || l.includes('phụ đề');
  });
}

/** Ping the API for stream health (admin dashboard). */
export async function pingApi(): Promise<{ ok: boolean; ms: number; error?: string }> {
  const start = performance.now();
  try {
    const res = await fetch(`${KKPHIM_BASE}/danh-sach/phim-moi-cap-nhat?page=1&limit=1`, {
      headers: { Accept: 'application/json' },
    });
    return { ok: res.ok, ms: Math.round(performance.now() - start), error: res.ok ? undefined : `HTTP ${res.status}` };
  } catch (err) {
    return { ok: false, ms: Math.round(performance.now() - start), error: err instanceof Error ? err.message : 'Lỗi mạng' };
  }
}

export async function fetchSummaryBySlug(slug: string): Promise<MovieSummary> {
  const d = await getMovieDetail(slug);
  return d;
}
