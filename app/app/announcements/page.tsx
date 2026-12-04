'use client';
import { Megaphone } from 'lucide-react';
import { AppHeader, ACard } from '@/components/app-ui';
import { useApp } from '@/lib/store';
export default function News() {
  const a = useApp((s) => s.announcements);
  return (<div><AppHeader title="Announcements" back="/app/menu" /><div className="space-y-3 px-4">{a.map((x, i) => <ACard key={x.title + i} delay={i * 0.05}><div className="flex items-center gap-2 text-[11px] font-bold uppercase text-brand-600"><Megaphone className="h-3.5 w-3.5" />{x.by} · {x.date}</div><div className="mt-1 text-[15px] font-extrabold">{x.title}</div><p className="mt-1 text-[13px] leading-relaxed text-body">{x.body}</p></ACard>)}</div></div>);
}
