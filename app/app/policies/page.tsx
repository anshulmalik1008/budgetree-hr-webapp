'use client';
import { useState } from 'react';
import { ScrollText, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/components/ui';
import { AppHeader, ACard, Sheet, ABtn, useMe } from '@/components/app-ui';
import { useEngage } from '@/lib/engage';
export default function Pol() {
  const me = useMe(); const e = useEngage(); const [open, setOpen] = useState<string | null>(null); const [agree, setAgree] = useState(false);
  const p = e.policies.find((x) => x.id === open);
  return (<div><AppHeader title="Policies" sub={`${e.policies.filter((x) => x.required && !x.ack.includes(me.name)).length} need your acceptance`} back="/app/menu" />
    <div className="space-y-2 px-4">{e.policies.map((x) => { const done = x.ack.includes(me.name); return <ACard key={x.id} onClick={() => { setAgree(false); setOpen(x.id); }} className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-soft text-gold"><ScrollText className="h-5 w-5" /></span><div className="min-w-0 flex-1"><div className="text-[14px] font-bold">{x.title}</div><div className="text-[11px] text-muted">{x.cat} · {x.version}</div></div>{done ? <CheckCircle2 className="h-5 w-5 text-brand-600" /> : x.required ? <span className="rounded-full bg-gold-soft text-gold px-2.5 py-1 text-[10px] font-bold">Accept</span> : null}</ACard>; })}</div>
    <Sheet open={!!p} onClose={() => setOpen(null)} title={p?.title} tall>{p && <div className="space-y-4"><div className="text-[11px] text-muted">{p.version} · published {p.date}</div><p className="text-[14px] leading-relaxed text-body">{p.body}</p>
      {p.ack.includes(me.name) ? <div className="flex items-center gap-2 rounded-2xl bg-brand-50 p-3 text-[13px] font-bold text-brand-700"><CheckCircle2 className="h-5 w-5" />You accepted this policy</div> : p.required ? <><label className="flex items-start gap-3 rounded-2xl bg-soft p-3 text-[13px]"><input type="checkbox" checked={agree} onChange={(ev) => setAgree(ev.target.checked)} className="mt-0.5 h-5 w-5 accent-emerald-600" />I have read and understood this policy and agree to follow it.</label>
        <ABtn className={cn('w-full')} disabled={!agree} onClick={() => { e.set({ policies: e.policies.map((x) => (x.id === p.id ? { ...x, ack: [...x.ack, me.name] } : x)) }); toast.success('Policy accepted'); setOpen(null); }}>Accept</ABtn></> : null}</div>}</Sheet>
  </div>);
}
