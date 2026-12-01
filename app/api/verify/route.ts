import { NextResponse } from 'next/server';

// Simulated Budgetree Verification API (penny-drop, Aadhaar, PAN, UAN).
export async function POST(req: Request) {
  const { kind, name } = await req.json().catch(() => ({}));
  if (!name) return NextResponse.json({ ok: false, message: 'Name is required' }, { status: 400 });
  const ref = 'VRF' + Math.floor(100000000 + Math.random() * 899999999);
  if (kind === 'bank') {
    return NextResponse.json({ ok: true, name: String(name).toUpperCase(), message: 'Penny-drop successful - name matched with bank records', reference: ref });
  }
  return NextResponse.json({ ok: true, name: String(name).toUpperCase(), message: 'Aadhaar, PAN and UAN matched', reference: ref });
}
