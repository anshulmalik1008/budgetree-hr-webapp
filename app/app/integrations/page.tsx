'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, ShieldCheck, Lock, Unplug, Building2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { AppHeader, Sheet, ABtn, useMe } from '@/components/app-ui';
import { Logo } from '@/components/engage/integrations';
import { useEngage } from '@/lib/engage';
import { CATALOG, Integ } from '@/lib/integrations';
import { audit } from '@/lib/audit';
import { cn } from '@/components/ui';

const USE: Record<string, string> = { 'Fitness & wellness': 'Counts your steps for company challenges', 'Calendar & email': 'Adds your leave, holidays and meetings to your calendar', Collaboration: 'Sends your approvals and recognitions as chat messages', 'Storage & e-sign': 'Saves your payslips and letters to your own folder' };

export default function MyApps() {
  const me = useMe(); const e = useEngage();
  const mine = e.myInteg[me.id] || [];
  const [open, setOpen] = useState<Integ | null>(null); const [busy, setBusy] = useState(false); const [off, setOff] = useState('');
  const allowed = e.integRights.appPersonal;
  const personal = CATALOG.filter((i) => i.personal);
  const groups = Array.from(new Set(personal.map((i) => i.cat)));
  const company = CATALOG.filter((i) => e.integ[i.id] && !e.integ[i.id].pending);
  const connect = () => {
    if (!open) return; setBusy(true);
    setTimeout(() => {
      e.set({ myInteg: { ...e.myInteg, [me.id]: [...mine, open.id] } });
      audit('Linked personal app', `${me.name} · ${open.name}`);
      setBusy(false); toast.success(`${open.name} linked`, { description: USE[open.cat] }); setOpen(null);
    }, 1000);
  };
  const unlink = (i: Integ) => { e.set({ myInteg: { ...e.myInteg, [me.id]: mine.filter((x) => x !== i.id) } }); audit('Unlinked personal app', `${me.name} · ${i.name}`); toast(`${i.name} unlinked`); setOff(''); };
  return (
    <div>
      <AppHeader back title="My apps" sub="Link the apps you already use" />
      <div className="space-y-5 px-4 py-4">
        {!allowed && <div className="flex items-start gap-3 rounded-2xl border border-line bg-white p-4 text-[13px] text-body"><Lock className="mt-0.5 h-4 w-4 shrink-0 text-muted" />Your company has turned off personal app linking. Ask HR if you need it.</div>}
        {groups.map((g, gi) => (
          <section key={g}>
            <div className="mb-2 px-1"><div className="text-[13px] font-semibold text-ink">{g}</div><div className="text-[11px] text-muted">{USE[g]}</div></div>
            <div className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white">{personal.filter((i) => i.cat === g).map((i, k) => { const on = mine.includes(i.id); return (
              <motion.div key={i.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: gi * 0.04 + k * 0.02 }} className="flex items-center gap-3 p-3.5">
                <Logo it={i} size={40} />
                <div className="min-w-0 flex-1"><div className="text-[14px] font-semibold text-ink">{i.name}</div><div className="truncate text-[11px] text-muted">{on ? 'Linked · syncing' : i.desc}</div></div>
                {on ? (off === i.id ? <button onClick={() => unlink(i)} className="rounded-xl bg-red-600 px-3 py-2 text-xs font-semibold text-white">Unlink</button>
                  : <button onClick={() => { setOff(i.id); setTimeout(() => setOff(''), 3500); }} className="flex items-center gap-1 rounded-xl bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-700"><Check className="h-3.5 w-3.5" />Linked</button>)
                  : <button disabled={!allowed} onClick={() => setOpen(i)} className="rounded-xl border border-line px-3.5 py-2 text-xs font-semibold text-ink disabled:opacity-50">Link</button>}
              </motion.div>); })}</div>
          </section>))}
        {company.length > 0 && <section>
          <div className="mb-2 flex items-center gap-1.5 px-1 text-[13px] font-semibold text-ink"><Building2 className="h-4 w-4 text-muted" />Connected by your company</div>
          <div className="flex flex-wrap gap-2">{company.map((i) => <span key={i.id} className="flex items-center gap-2 rounded-2xl border border-line bg-white py-1.5 pl-1.5 pr-3 text-xs font-semibold text-ink"><Logo it={i} size={24} />{i.name}</span>)}</div>
        </section>}
      </div>
      <Sheet open={!!open} onClose={() => !busy && setOpen(null)} title={open ? `Link ${open.name}` : ''}>
        {open && <div className="space-y-4">
          <div className="flex items-center gap-3"><Logo it={open} size={48} /><div className="text-[13px] text-body">{USE[open.cat]}</div></div>
          <div className="space-y-2">{open.perms.map((p) => <div key={p} className="flex items-center gap-2.5 rounded-xl bg-soft px-3 py-2.5 text-[13px] text-ink"><ShieldCheck className="h-4 w-4 text-brand-600" />{p}</div>)}</div>
          <div className="text-[11px] text-muted">Only what is listed above is shared. HR cannot see your personal data in {open.name}. You can unlink any time.</div>
          <ABtn className={cn('w-full')} icon={busy ? Loader2 : undefined} disabled={busy} onClick={connect}>{busy ? 'Opening ' + open.name + '…' : `Continue to ${open.name}`}</ABtn>
        </div>}
      </Sheet>
      <Unplug className="hidden" />
    </div>
  );
}
