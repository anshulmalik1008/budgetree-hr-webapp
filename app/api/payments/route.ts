import { NextResponse } from 'next/server';

// Simulated Budgetree Payouts endpoint. Replace with the real payout / payment-gateway call.
export async function POST(req: Request) {
  const { amount, purpose, method } = await req.json().catch(() => ({}));
  if (typeof amount !== 'number' || amount <= 0) {
    return NextResponse.json({ status: 'failed', message: 'Invalid amount' }, { status: 400 });
  }
  const rnd = (n: number) => String(Math.floor(10 ** (n - 1) + Math.random() * 9 * 10 ** (n - 1)));
  return NextResponse.json({
    id: 'BTP' + rnd(8),
    status: 'success',
    utr: rnd(12),
    amount,
    purpose: purpose || 'payment',
    method: method || 'wallet',
    processedAt: new Date().toISOString(),
  });
}

export async function GET() {
  return NextResponse.json({ service: 'budgetree-payouts', status: 'ok' });
}
