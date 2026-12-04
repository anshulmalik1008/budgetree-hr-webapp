'use client';
import { useRouter } from 'next/navigation';
import { Suspense, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, MessageCircle, User, Download, Plus, Briefcase, MoreVertical } from 'lucide-react';
import { toast } from 'sonner';
import { usePageTab } from '@/lib/navigation';
import { PageHeader } from '@/components/shell';
import { Avatar, Button, Chips, SearchBox, Select, Badge, Modal, Field, Input, Card } from '@/components/ui';
import { useApp } from '@/lib/store';
import { inr } from '@/lib/data';
import { downloadCSV } from '@/lib/download';

function DirInner() {
  const s = useApp();
  const router = useRouter();
  const [view, setView] = usePageTab('view', ['People', 'Departments'], ['people', 'departments']);
  const [q, setQ] = useState('');
  const [dept, setDept] = useState('All departments');
  const [add, setAdd] = useState(false);
  const [dn, setDn] = useState('');
  const [extra, setExtra] = useState<string[]>([]);
  const people = s.people.filter((p) => (!q || (p.name + p.role + p.id).toLowerCase().includes(q.toLowerCase())) && (dept === 'All departments' || p.dept === dept));
  const depts = Array.from(new Set([...s.people.map((p) => p.dept), ...extra]));
  return (
    <div>
      <PageHeader title={view === 'People' ? 'Employee Directory' : 'Departments'} sub={view === 'People' ? 'Find colleagues by name, team or role' : `${depts.length} departments across 2 branches`} actions={<>
        <Chips items={['People', 'Departments']} value={view} onChange={setView} />
        {view === 'People' ? <Button kind="secondary" icon={Download} onClick={() => downloadCSV('directory', [['Name', 'Role', 'Department', 'Email', 'Phone'], ...people.map((p) => [p.name, p.role, p.dept, p.email, p.phone])])}>Export</Button> : <Button icon={Plus} onClick={() => setAdd(true)}>Add department</Button>}
      </>} />
      {view === 'People' ? (
        <>
          <div className="mb-5 flex flex-wrap gap-3"><SearchBox value={q} onChange={setQ} placeholder="Search by name, role or ID" className="w-full sm:w-72" /><Select value={dept} onChange={setDept} options={['All departments', ...depts]} className="w-48" label="Department" /></div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <AnimatePresence>
              {people.map((p, i) => (
                <motion.div layout key={p.id} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ delay: Math.min(i, 12) * 0.03 }} whileHover={{ y: -5 }}
                  className="group overflow-hidden rounded-2xl border border-line bg-white shadow-card transition-shadow hover:shadow-pop">
                  <div className="h-16 bg-brand opacity-90 transition group-hover:opacity-100" />
                  <div className="-mt-9 flex flex-col items-center px-4 pb-4 text-center">
                    <Avatar name={p.name} size={68} ring className="transition-transform duration-300 group-hover:scale-105" />
                    <button onClick={() => router.push('/hr/team/profile?id=' + p.id)} className="mt-2 text-[15px] font-bold hover:text-brand-700">{p.name}</button>
                    <div className="text-xs text-muted">{p.role}</div>
                    <Badge tone="neu" className="mt-2">{p.dept}</Badge>
                    <div className="mt-4 flex w-full justify-center gap-2 border-t border-line2 pt-3">
                      <a href={`mailto:${p.email}`} aria-label="Email" className="rounded-lg p-2 text-brand-700 transition hover:bg-brand-100"><Mail className="h-4 w-4" /></a>
                      <a href={`https://wa.me/91${p.phone.replace(/\D/g, '').slice(-10)}`} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="rounded-lg p-2 text-brand-700 transition hover:bg-brand-100"><MessageCircle className="h-4 w-4" /></a>
                      <button onClick={() => router.push('/hr/team/profile?id=' + p.id)} aria-label="Profile" className="rounded-lg p-2 text-brand-700 transition hover:bg-brand-100"><User className="h-4 w-4" /></button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {depts.map((d, i) => {
            const ps = s.people.filter((p) => p.dept === d);
            return (
              <Card key={d} delay={i * 0.04}>
                <div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-brand-700"><Briefcase className="h-5 w-5" /></span>
                  <div className="flex-1"><div className="font-bold">{d}</div><div className="text-xs text-muted">Head: {ps[0]?.manager || 'Not assigned'}</div></div><button aria-label="More" onClick={() => toast(`${d}: edit coming from Settings`)} className="rounded-lg p-1.5 hover:bg-soft"><MoreVertical className="h-4 w-4 text-muted" /></button></div>
                <div className="mt-4 flex -space-x-2">{ps.slice(0, 5).map((p) => <Avatar key={p.id} name={p.name} size={30} ring />)}{!ps.length && <span className="text-xs text-muted">No staff yet</span>}</div>
                <div className="mt-4 grid grid-cols-2 border-t border-line2 pt-3 text-xs"><div><div className="text-muted">Staff</div><div className="text-base font-bold">{ps.length}</div></div><div><div className="text-muted">Monthly payroll</div><div className="text-base font-bold">{inr(ps.reduce((a, p) => a + p.ctc, 0))}</div></div></div>
              </Card>
            );
          })}
        </div>
      )}
      <Modal open={add} onClose={() => setAdd(false)} width={440} title="Add department">
        <div className="space-y-4 p-6">
          <Field label="Department name" req error={dn && dn.trim().length < 2 ? 'Too short' : depts.some((d) => d.toLowerCase() === dn.trim().toLowerCase()) ? 'This department already exists' : null}><Input autoFocus value={dn} onChange={(e) => setDn(e.target.value.slice(0, 40))} placeholder="e.g. Marketing" /></Field>
          <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={() => setAdd(false)}>Cancel</Button><Button disabled={dn.trim().length < 2 || depts.some((d) => d.toLowerCase() === dn.trim().toLowerCase())} onClick={() => { setExtra([...extra, dn.trim()]); toast.success(`${dn.trim()} added`); setDn(''); setAdd(false); }}>Add</Button></div>
        </div>
      </Modal>
    </div>
  );
}
export default function Directory() { return <Suspense><DirInner /></Suspense>; }
