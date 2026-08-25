import { NextRequest, NextResponse } from 'next/server';
import { withDb } from '@/lib/server/db';
import type { WatchEntry } from '@/lib/types';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Server-side watch history: per-user, per-episode timestamps.
 * GET    /api/history?userId=...            → toàn bộ entries của user
 * POST   /api/history {userId, entries[]}   → merge theo updatedAt mới nhất
 * DELETE /api/history?userId=...[&slug=...] → xóa một phim hoặc toàn bộ
 */

export async function GET(req: NextRequest) {
  const userId = req.nextUrl.searchParams.get('userId');
  if (!userId) return NextResponse.json({ error: 'Thiếu userId' }, { status: 400 });
  const entries = await withDb((db) => db.history[userId] ?? {});
  return NextResponse.json({ entries });
}

export async function POST(req: NextRequest) {
  let body: { userId?: string; entries?: WatchEntry[] };
  try {
    body = (await req.json()) as { userId?: string; entries?: WatchEntry[] };
  } catch {
    return NextResponse.json({ error: 'JSON không hợp lệ' }, { status: 400 });
  }
  const userId = body.userId?.trim();
  if (!userId || userId === 'guest' || !Array.isArray(body.entries)) {
    return NextResponse.json({ error: 'Payload không hợp lệ' }, { status: 400 });
  }
  const saved = await withDb((db) => {
    const map = db.history[userId] ?? {};
    for (const entry of body.entries ?? []) {
      if (!entry?.movie?.slug) continue;
      const current = map[entry.movie.slug];
      if (!current || (entry.updatedAt ?? 0) >= (current.updatedAt ?? 0)) {
        map[entry.movie.slug] = entry;
      }
    }
    db.history[userId] = map;
    return Object.keys(map).length;
  });
  return NextResponse.json({ ok: true, total: saved });
}

export async function DELETE(req: NextRequest) {
  const userId = req.nextUrl.searchParams.get('userId');
  const slug = req.nextUrl.searchParams.get('slug');
  if (!userId) return NextResponse.json({ error: 'Thiếu userId' }, { status: 400 });
  await withDb((db) => {
    if (!db.history[userId]) return;
    if (slug) delete db.history[userId][slug];
    else delete db.history[userId];
  });
  return NextResponse.json({ ok: true });
}
