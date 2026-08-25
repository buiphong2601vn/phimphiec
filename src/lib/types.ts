export interface Taxonomy {
  id?: string;
  name: string;
  slug: string;
}

export type MovieType = 'single' | 'series' | 'hoathinh' | 'tvshows' | string;
export type MovieStatus = 'completed' | 'ongoing' | 'upcoming' | string;

export interface MovieSummary {
  id: string;
  slug: string;
  name: string;
  originName: string;
  posterUrl: string;
  thumbUrl: string;
  year?: number;
  quality?: string;
  lang?: string;
  time?: string;
  episodeCurrent?: string;
  episodeTotal?: number;
  type?: MovieType;
  status?: MovieStatus;
  chieurap?: boolean;
  view?: number;
  rating?: number;
  categories: Taxonomy[];
  countries: Taxonomy[];
  modifiedTime?: string;
}

export interface Episode {
  name: string;
  slug: string;
  m3u8?: string;
  embed?: string;
}

export interface Server {
  name: string;
  episodes: Episode[];
}

export interface MovieDetail extends MovieSummary {
  content: string;
  trailerUrl?: string;
  actor: string[];
  director: string[];
  servers: Server[];
}

export interface Paged<T> {
  items: T[];
  page: number;
  totalPages: number;
  totalItems: number;
}

/* ---------- Watch history ---------- */

export interface EpisodeProgress {
  currentTime: number;
  duration: number;
  updatedAt: number;
}

export interface WatchEntry {
  movie: MovieSummary;
  /** key: `${serverIndex}:${episodeIndex}` */
  episodes: Record<string, EpisodeProgress>;
  lastServer: number;
  lastEpisode: number;
  updatedAt: number;
}

/* ---------- Auth ---------- */

export type UserRole = 'user' | 'admin';

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  passHash: string;
  avatar: string; // emoji or image url
  banner: string; // gradient key
  bio: string;
  role: UserRole;
  isPrivate: boolean;
  banned: boolean;
  createdAt: number;
}

export interface Session {
  userId: string;
  remember: boolean;
  at: number;
}

/* ---------- Admin ---------- */

export type LogLevel = 'info' | 'warn' | 'error';

export interface LogEntry {
  id: string;
  at: number;
  level: LogLevel;
  kind: 'system' | 'auth' | 'watch' | 'search' | 'api';
  message: string;
  userId?: string;
  userName?: string;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  level: 'info' | 'warn' | 'success';
  active: boolean;
  at: number;
}

export interface ManualLink {
  id: string;
  movieSlug: string;
  serverName: string;
  label: string;
  url: string;
}

/* ---------- Filters ---------- */

export type ListType = 'phim-le' | 'phim-bo' | 'tv-shows';
export type SortField = 'modified.time' | 'view' | 'vote_average' | 'year';
export type AudioFilter = 'all' | 'dub' | 'sub';
