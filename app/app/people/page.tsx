'use client';
import { useState } from 'react';
import { Search, Phone, Mail, MessageCircle } from 'lucide-react';
import { Avatar } from '@/components/ui';
import { AppHeader, ACard, Sheet } from '@/components/app-ui';
import { useApp } from '@/lib/store';

export default function People() {
  const people = useApp((s) => s.people).filter((p) => p.status !== 'Inactive');
  const [q, setQ] = useState(''); const [sel, setSel] = useState<any>(null);
  const list = people.filter((p) => (p.name + p.role + p.dept).toLowerCase().includes(q.toLowerCase()));
  return (<div><AppHeader title="People" sub={`${people.length} colleagues`} back="/app/menu" />
    <div className="space-y-2 px-4"><div className="relative mb-2"><Search className="absolute left-4 top-3.5 h-5 w-5 text-muted" /><input value={q} onChange={(ev) => setQ(ev.target.value)} placeholder="Name, role or team" className="h-12 w-full rounded-full bg-white pl-11 pr-4 text-[14px] outline-none ring-1 ring-black/5" /></div>
      {list.map((p) => <ACard key={p.id} onClick={() => setSel(p)} className="flex items-center gap-3 !p-3"><Avatar name={p.name} size={44} /><div className="min-w-0 flex-1"><div className="text-[14px] font-extrabold">{p.name}</div><div className="truncate text-xs text-muted">{p.role} · {p.dept}</div></div></ACard>)}</div>
    <Sheet open={!!sel} onClose={() => setSel(null)}>{sel && <div className="text-center"><Avatar name={sel.name} size={84} className="mx-auto" /><div className="mt-3 text-xl font-extrabold">{sel.name}</div><div className="text-sm text-muted">{sel.role} · {sel.dept}</div><div className="text-xs text-muted">{sel.branch} · reports to {sel.manager}</div>
      <div className="mt-5 grid grid-cols-3 gap-2">{[[Phone, 'Call', `tel:${sel.phone.replace(/\s/g, '')}`], [MessageCircle, 'WhatsApp', `https://wa.me/${sel.phone.replace(/\D/g, '')}`], [Mail, 'Email', `mailto:${sel.email}`]].map(([I, t, h]: any) => <a key={t} href={h} target="_blank" rel="noreferrer" className="flex flex-col items-center gap-1 rounded-2xl bg-soft py-3 text-xs font-bold"><I className="h-5 w-5 text-brand-600" />{t}</a>)}</div></div>}</Sheet>
  </div>);
}
