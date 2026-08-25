import { promises as fs } from 'fs';
import path from 'path';
import type { WatchEntry } from '@/lib/types';

/**
 * File-based JSON store for server-side watch history.
 * Small scale, zero-config — serialized through a promise queue so
 * concurrent requests never interleave reads/writes.
 */

export interface DB {
  history: Record<string, Record<string, WatchEntry>>;
}

const DATA_DIR = path.join(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

let cache: DB | null = null;
let queue: Promise<unknown> = Promise.resolve();

async function read(): Promise<DB> {
  if (cache) return cache;
  try {
    cache = JSON.parse(await fs.readFile(DB_FILE, 'utf-8')) as DB;
  } catch {
    cache = { history: {} };
  }
  return cache;
}

async function persist(db: DB) {
  cache = db;
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DB_FILE, JSON.stringify(db), 'utf-8');
}

export function withDb<T>(fn: (db: DB) => T | Promise<T>): Promise<T> {
  const run = queue.then(async () => fn(await read()));
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run.then(async (result) => {
    // fn may have mutated db in place — persist happens once per call
    if (cache) await persist(cache).catch(() => {});
    return result;
  });
}
