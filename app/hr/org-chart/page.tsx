'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { ZoomIn, ZoomOut, Printer, ChevronDown } from 'lucide-react';
import { PageHeader } from '@/components/shell';
import { Avatar, Button, Card, cn } from '@/components/ui';
import { useApp } from '@/lib/store';

const TREE: Record<string, string[]> = {
  'Rahul Arora': ['Nikhil Rao', 'Arjun Mehta', 'Kabir Sethi', 'Anshul Malik', 'Sara Khan'],
  'Nikhil Rao': ['Rohan Gupta', 'Ishita Rao', 'Nisha Kapoor'], 'Arjun Mehta': ['Aman Verma', 'Karan Malhotra', 'Dev Sharma'],
  'Kabir Sethi': ['Meera Iyer', 'Vikram Joshi'], 'Anshul Malik': ['Riya Sen', 'Tanya Bose'], 'Nisha Kapoor': ['Pooja Nair'],
};
const ROLES: Record<string, string> = { 'Rahul Arora': 'Founder & CEO', 'Nikhil Rao': 'Chief Growth Officer', 'Anshul Malik': 'HR Head' };

function Node({ name, depth = 0 }: { name: string; depth?: number }) {
  const people = useApp((s) => s.people);
  const router = useRouter();
  const [open, setOpen] = useState(depth < 2);
  const kids = TREE[name] || [];
  const p = people.find((x) => x.name === name);
  return (
    <div className="flex flex-col items-center">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: depth * 0.1 }} whileHover={{ y: -3 }}
        className={cn('relative w-48 rounded-2xl border bg-white p-3 shadow-card transition hover:shadow-pop', depth === 0 ? 'border-brand-500 ring-4 ring-brand-100' : 'border-line')}>
        <button onClick={() => p && router.push(window.location.pathname.startsWith('/mgmt') ? '/mgmt/workforce?q=' + encodeURIComponent(p.name) : '/hr/team/profile?id=' + p.id)} className="flex w-full items-center gap-2.5 text-left">
          <Avatar name={name} size={38} />
          <div className="min-w-0"><div className="truncate text-[13px] font-bold">{name}</div><div className="truncate text-[11px] text-muted">{p?.role || ROLES[name]}</div></div>
        </button>
        {kids.length > 0 && (
          <button onClick={() => setOpen(!open)} className="absolute -bottom-3 left-1/2 flex h-6 -translate-x-1/2 items-center gap-1 rounded-full border border-line bg-white px-2 text-[10px] font-bold text-brand-700 shadow-card">
            {kids.length}<ChevronDown className={cn('h-3 w-3 transition', open && 'rotate-180')} />
          </button>
        )}
      </motion.div>
      {open && kids.length > 0 && (
        <>
          <div className="h-8 w-0.5 bg-[#C9D6CE]" />
          <div className="relative flex gap-5">
            {kids.length > 1 && <div className="absolute left-24 right-24 top-0 h-0.5 bg-[#C9D6CE]" />}
            {kids.map((k) => <div key={k} className="flex flex-col items-center"><div className="h-6 w-0.5 bg-[#C9D6CE]" /><Node name={k} depth={depth + 1} /></div>)}
          </div>
        </>
      )}
    </div>
  );
}

export default function OrgChart() {
  const [zoom, setZoom] = useState(0.85);
  return (
    <div>
      <PageHeader title="Org Chart" sub="Reporting lines across Budgetree · click a person to open their profile" actions={<>
        <Button kind="secondary" icon={ZoomOut} aria-label="Zoom out" onClick={() => setZoom(Math.max(0.5, zoom - 0.1))} /><Button kind="secondary" icon={ZoomIn} aria-label="Zoom in" onClick={() => setZoom(Math.min(1.3, zoom + 0.1))} />
        <Button icon={Printer} onClick={() => window.print()}>Print / PDF</Button>
      </>} />
      <Card className="overflow-auto">
        <div className="grid-bg min-w-max rounded-xl p-8" style={{ backgroundSize: '24px 24px' }}>
          <div style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }} className="transition-transform duration-300"><Node name="Rahul Arora" /></div>
        </div>
      </Card>
    </div>
  );
}
