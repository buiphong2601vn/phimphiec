import type { MovieDetail, Server } from './types';

/** Append admin-defined manual stream links as extra servers on a movie detail. */
export function withManualServers(
  detail: MovieDetail,
  links: { serverName: string; label: string; url: string }[],
): MovieDetail {
  if (links.length === 0) return detail;
  const extra: Server[] = links.map((l) => ({
    name: l.serverName || 'Nguồn thủ công',
    episodes: [{ name: l.label || 'Bản thủ công', slug: 'manual', m3u8: l.url }],
  }));
  return { ...detail, servers: [...detail.servers, ...extra] };
}
