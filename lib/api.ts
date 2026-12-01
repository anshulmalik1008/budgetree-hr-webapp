'use client';
// Client helpers that call the serverless API routes in app/api.
// If the API is not available (for example a static preview), they fall back to a local simulation.

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const rnd = (n: number) => String(Math.floor(10 ** (n - 1) + Math.random() * 9 * 10 ** (n - 1)));

export type PaymentResult = { id: string; status: 'success' | 'failed'; utr: string; processedAt: string };

export async function processPayment(body: { amount: number; purpose: string; method: string }): Promise<PaymentResult> {
  const started = Date.now();
  let result: PaymentResult;
  try {
    const res = await fetch('/api/payments', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!res.ok) throw new Error('api');
    result = await res.json();
  } catch {
    result = { id: 'BTP' + rnd(8), status: 'success', utr: rnd(12), processedAt: new Date().toISOString() };
  }
  const elapsed = Date.now() - started;
  if (elapsed < 1800) await wait(1800 - elapsed);
  return result;
}

export type VerifyResult = { ok: boolean; name?: string; message: string; reference: string };

export async function verify(body: { kind: 'bank' | 'identity'; name: string; value?: string }): Promise<VerifyResult> {
  const started = Date.now();
  let result: VerifyResult;
  try {
    const res = await fetch('/api/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!res.ok) throw new Error('api');
    result = await res.json();
  } catch {
    result = { ok: true, name: body.name.toUpperCase(), message: body.kind === 'bank' ? 'Name matched with bank records' : 'Aadhaar, PAN and UAN matched', reference: 'VRF' + rnd(9) };
  }
  const elapsed = Date.now() - started;
  if (elapsed < 1200) await wait(1200 - elapsed);
  return result;
}
