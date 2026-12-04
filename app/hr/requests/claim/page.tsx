'use client';
import { useSearchParams, useRouter } from 'next/navigation';
import { Suspense, useState } from 'react';
import { motion } from 'framer-motion';
import { Check as CheckI, X, Download, ScanLine } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Button, Card, Badge, toneOf, Avatar, Field, Input } from '@/components/ui';
import { useApp } from '@/lib/store';
import { CLAIMS, inr } from '@/lib/data';
import { downloadText } from '@/lib/download';

function ClaimInner() {
  const qs = useSearchParams();
  const router = useRouter();
  const s = useApp();
  const c = CLAIMS.find((x) => x.id === qs.get('id')) || CLAIMS[5];
  const st = s.claimStatus[c.id];
  const [note, setNote] = useState('');
  const gst = Math.round(c.amount - c.amount / 1.05);
  return (
    <div>
      <PageHeader back="/requests" title={`Reimbursement claim #${c.id}`} sub={`Submitted by ${c.who} on ${c.date} · ${c.cat}`} tag={<Badge tone={toneOf(st)}>{st}</Badge>}
        actions={st === 'Pending' ? <><Button kind="secondary" icon={X} onClick={() => { if (note.trim().length < 5) return toast.error('Add a comment (min 5 characters) to reject'); s.setStatus('claimStatus', c.id, 'Rejected'); toast('Claim rejected'); router.push('/hr/requests'); }}>Reject</Button>
          <Button icon={CheckI} onClick={() => { s.setStatus('claimStatus', c.id, 'Approved'); toast.success(`${inr(c.amount)} approved - added to December payroll`); router.push('/hr/requests'); }}>Approve {inr(c.amount)}</Button></> : null} />
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Card title="Claim details">
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line2">
            {[['Employee', c.who], ['Category', c.cat], ['Amount claimed', inr(c.amount)], ['Policy limit', '₹1,500 per claim'], ['Expense date', c.date], ['Payment', 'With December payroll'], ['Description', c.desc], ['Claim ID', c.id]].map(([a, b]) => (
              <div key={a} className="bg-white p-4"><div className="text-[11px] font-medium text-muted">{a}</div><div className="mt-1 text-[13px] font-semibold">{b}</div></div>
            ))}
          </div>
          <div className="mt-5 mb-3 text-sm font-bold">Approval flow</div>
          <div className="grid gap-3 sm:grid-cols-3">
            {[[c.who, 'Submitted', 'Done'], ['Anshul Malik', 'Manager approval', st === 'Pending' ? 'Pending' : st], ['Sara Khan', 'Finance approval', st === 'Approved' ? 'Pending' : 'Waiting']].map(([n, r, x], i) => (
              <motion.div key={r} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="flex items-center gap-3 rounded-xl bg-soft p-3">
                <Avatar name={n} size={34} /><div><div className="text-[13px] font-bold">{n}</div><div className="text-[11px] text-muted">{r} · {x}</div></div>
              </motion.div>
            ))}
          </div>
          <div className="mt-5"><Field label="Comment" hint="Required when rejecting"><Input value={note} onChange={(e) => setNote(e.target.value.slice(0, 150))} placeholder={`Add a note for ${c.who.split(' ')[0]}`} /></Field></div>
        </Card>
        <Card title="Receipt" sub={`receipt_${c.id}.jpg`} right={<Button size="sm" kind="secondary" icon={Download} onClick={() => downloadText(`receipt_${c.id}.txt`, `${c.desc}\nAmount ${inr(c.amount)}\nDate ${c.date}`)}>Download</Button>}>
          <div className="relative flex justify-center rounded-xl bg-soft p-6">
            <motion.div initial={{ rotate: -3, y: 10, opacity: 0 }} animate={{ rotate: -1.5, y: 0, opacity: 1 }} className="w-60 rounded bg-white p-5 font-mono text-[11px] shadow-pop">
              <div className="text-center text-xs font-bold">TAX INVOICE</div><div className="text-center text-muted">Sector 18, Noida · GST 09AABCT1234F1Z5</div>
              <div className="my-3 border-t border-dashed border-line" />
              <div className="flex justify-between"><span>{c.desc}</span><span>{(c.amount - gst).toFixed(0)}</span></div>
              <div className="flex justify-between"><span>GST 5%</span><span>{gst}</span></div>
              <div className="my-3 border-t border-dashed border-line" />
              <div className="flex justify-between font-bold"><span>TOTAL</span><span>{inr(c.amount)}</span></div>
              <div className="mt-3 text-center text-muted">{c.date} · Paid via UPI</div>
            </motion.div>
            <motion.div className="absolute inset-x-6 h-0.5 bg-brand-500/70 shadow-glow" initial={{ top: 24 }} animate={{ top: ['10%', '85%', '10%'] }} transition={{ repeat: 2, duration: 1.6 }} />
          </div>
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-brand-50 p-3 text-xs font-semibold text-brand-800"><ScanLine className="h-4 w-4" />Smart scan: amount and date match the receipt</div>
        </Card>
      </div>
    </div>
  );
}
export default function Claim() { return <Suspense><ClaimInner /></Suspense>; }
