'use client';
import { Avatar } from '@/components/ui';
import { AppHeader, ACard, useMe } from '@/components/app-ui';
import { useEngage } from '@/lib/engage';
import { useApp } from '@/lib/store';
export default function N() {
  const me = useMe(); const e = useEngage(); const set = useApp((s) => s.set);
  const items = [
    ...e.feed.filter((f) => f.kind === 'recognition' && f.to?.includes(me.name) && f.status === 'Live').map((f) => ({ k: f.id, who: f.by, t: `${f.by} recognised you with ${f.award}`, s: f.time })),
    ...e.empReqs.filter((r) => r.who === me.name && r.status !== 'Pending').map((r) => ({ k: r.id, who: 'Anshul Malik', t: `${r.title} ${r.status.toLowerCase()}`, s: r.date })),
    { k: 'n1', who: 'Anshul Malik', t: 'Your payslip for November is ready', s: '01 Dec' }, { k: 'n2', who: 'Budgetree', t: 'Quarterly pulse survey is open', s: '30 Nov' }, { k: 'n3', who: 'Budgetree', t: '120 points expire on 31 Dec', s: '28 Nov' },
  ];
  return (<div><AppHeader title="Notifications" back="/app" right={<button onClick={() => set({ readAll: true })} className="text-xs font-bold text-brand-600">Mark all read</button>} /><div className="space-y-2 px-4">{items.map((n) => <ACard key={n.k} className="flex items-center gap-3 !p-3"><Avatar name={n.who} size={38} /><div className="flex-1"><div className="text-[13px] font-bold">{n.t}</div><div className="text-[11px] text-muted">{n.s}</div></div></ACard>)}</div></div>);
}
