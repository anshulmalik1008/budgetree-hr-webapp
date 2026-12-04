'use client';
import { ExternalLink, Link2 } from 'lucide-react';
import { AppHeader, ACard } from '@/components/app-ui';
import { useEngage } from '@/lib/engage';
export default function Links() {
  const l = useEngage((s) => s.quickLinks);
  return (<div><AppHeader title="Quick links" back="/app/menu" /><div className="space-y-2 px-4">{l.map((q) => <a key={q.id} href={q.url} target="_blank" rel="noreferrer"><ACard className="mb-2 flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-700"><Link2 className="h-5 w-5" /></span><div className="min-w-0 flex-1"><div className="text-[14px] font-bold">{q.title}</div><div className="truncate text-xs text-muted">{q.url}</div></div><ExternalLink className="h-4 w-4 text-muted" /></ACard></a>)}</div></div>);
}
