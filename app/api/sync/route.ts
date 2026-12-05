import { NextResponse } from 'next/server';

// Shared state for HR, management and the employee app, so every device sees the same data.
// Storage: Upstash Redis (add it in Vercel > Storage > Upstash Redis; the env vars are set for you).
// Each top-level piece of state (for example "engage.feed") is stored with its own version number,
// so devices only download what changed since their last check.
export const dynamic = 'force-dynamic';

const URL_ = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '';
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';
const NS = process.env.SYNC_NAMESPACE || 'engage-demo';
const K = { data: `${NS}:data`, ver: `${NS}:ver`, clock: `${NS}:clock` };
const MAX = 900_000; // stay under the 1 MB request limit

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type',
  'Cache-Control': 'no-store',
};
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: cors });

async function redis(cmds: (string | number)[][]) {
  const r = await fetch(`${URL_}/pipeline`, { method: 'POST', headers: { Authorization: `Bearer ${TOKEN}`, 'content-type': 'application/json' }, body: JSON.stringify(cmds), cache: 'no-store' });
  if (!r.ok) throw new Error(`Storage error ${r.status}`);
  const out = (await r.json()) as { result?: unknown; error?: string }[];
  const bad = out.find((x) => x.error); if (bad) throw new Error(bad.error);
  return out.map((x) => x.result);
}

export async function OPTIONS() { return new Response(null, { status: 204, headers: cors }); }

/** GET ?since=N -> { clock, changes: { key: value } } for keys changed after N. */
export async function GET(req: Request) {
  if (!URL_ || !TOKEN) return json({ configured: false }, 503);
  try {
    const since = Number(new URL(req.url).searchParams.get('since') || 0);
    const [clock, rst] = (await redis([['GET', K.clock], ['GET', `${NS}:reset`]])) as [string | null, string | null];
    const now = Number(clock || 0); const resetAt = Number(rst || 0);
    if (now <= since) return json({ configured: true, clock: now, resetAt, changes: {} });
    const [flat] = (await redis([['HGETALL', K.ver]])) as [string[]];
    const keys: string[] = []; for (let i = 0; i < (flat || []).length; i += 2) if (Number(flat[i + 1]) > since) keys.push(flat[i]);
    if (!keys.length) return json({ configured: true, clock: now, resetAt, changes: {} });
    const [vals] = (await redis([['HMGET', K.data, ...keys]])) as [(string | null)[]];
    const changes: Record<string, unknown> = {}; keys.forEach((k, i) => { if (vals[i] != null) changes[k] = JSON.parse(vals[i] as string); });
    return json({ configured: true, clock: now, resetAt, changes });
  } catch (e) { return json({ configured: true, error: String((e as Error).message) }, 502); }
}

/** POST { changes: { key: value } } -> stores each key with a new version. */
export async function POST(req: Request) {
  if (!URL_ || !TOKEN) return json({ configured: false }, 503);
  try {
    const raw = await req.text(); if (raw.length > MAX) return json({ error: 'Too large' }, 413);
    const { changes } = JSON.parse(raw) as { changes: Record<string, unknown> };
    const keys = Object.keys(changes || {}).filter((k) => /^(app|engage)\.[A-Za-z0-9_]+$/.test(k));
    if (!keys.length) return json({ error: 'Nothing to save' }, 400);
    const [clock] = (await redis([['INCR', K.clock]])) as [number];
    const cmds: (string | number)[][] = [];
    keys.forEach((k) => { cmds.push(['HSET', K.data, k, JSON.stringify(changes[k])]); cmds.push(['HSET', K.ver, k, clock]); });
    await redis(cmds);
    return json({ configured: true, clock });
  } catch (e) { return json({ configured: true, error: String((e as Error).message) }, 502); }
}

/** DELETE -> clears the shared demo data (used by "Reset demo data"). */
export async function DELETE() {
  if (!URL_ || !TOKEN) return json({ configured: false }, 503);
  try { await redis([['DEL', K.data, K.ver], ['INCR', K.clock], ['SET', `${NS}:reset`, Date.now()]]); return json({ configured: true, reset: true }); }
  catch (e) { return json({ configured: true, error: String((e as Error).message) }, 502); }
}
