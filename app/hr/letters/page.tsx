'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, FileSignature, Download, Printer, Send, CheckCircle2, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Button, Stat, Badge, Card, Modal, Field, Input, Select, Person as PersonCell, cn } from '@/components/ui';
import { DataTable } from '@/components/table';
import { useApp } from '@/lib/store';
import { useEngage } from '@/lib/engage';
import { inr } from '@/lib/data';
import { downloadText } from '@/lib/download';
import { BrandLogo } from '@/components/brand';

const T = [
  { id: 'appointment', name: 'Appointment letter', d: 'Formal appointment with role, CTC and terms', extra: 'date' },
  { id: 'confirmation', name: 'Confirmation letter', d: 'Confirms the employee after probation', extra: 'date' },
  { id: 'increment', name: 'Salary increment letter', d: 'Revised CTC with effective date', extra: 'ctc' },
  { id: 'promotion', name: 'Promotion letter', d: 'New designation and CTC', extra: 'role' },
  { id: 'experience', name: 'Experience letter', d: 'Service certificate for leavers', extra: 'date' },
  { id: 'relieving', name: 'Relieving letter', d: 'Confirms the employee is relieved', extra: 'date' },
  { id: 'address', name: 'Address proof letter', d: 'For banks, visas and rentals', extra: 'none' },
  { id: 'warning', name: 'Warning letter', d: 'Formal warning with reason', extra: 'reason' },
];
export default function Letters() {
  const s = useApp(); const company = useEngage((x) => x.settings.companyName);
  const [gen, setGen] = useState<any>(null); const [err, setErr] = useState<Record<string, string>>({}); const [prev, setPrev] = useState<{ title: string; body: string; who: string } | null>(null);
  const [issued, setIssued] = useState([{ id: 'L-104', type: 'Confirmation letter', who: 'Kabir Sethi', date: '01 Dec 2026', status: 'Signed' }, { id: 'L-103', type: 'Salary increment letter', who: 'Arjun Mehta', date: '28 Nov 2026', status: 'Awaiting signature' }, { id: 'L-102', type: 'Address proof letter', who: 'Sara Khan', date: '20 Nov 2026', status: 'Signed' }]);
  const people = s.people.filter((p) => p.status !== 'Inactive' || gen?.tpl?.id === 'experience' || gen?.tpl?.id === 'relieving');
  const body = (tpl: any, p: any, g: any) => {
    const d = g.date ? new Date(g.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }) : '';
    const m: Record<string, string> = {
      appointment: `We are pleased to appoint you as ${p.role} in the ${p.dept} team with effect from ${d}. Your monthly CTC will be ${inr(p.ctc)}. Your employment is governed by the company policies as amended from time to time.`,
      confirmation: `Further to your appointment as ${p.role}, we are pleased to confirm your services with effect from ${d}. All other terms remain unchanged. We wish you continued success.`,
      increment: `In recognition of your performance, your monthly CTC is revised from ${inr(p.ctc)} to ${inr(Number(g.ctc))} with effect from 1 January 2027.`,
      promotion: `We are delighted to promote you to ${g.role} with effect from 1 January 2027. Your new responsibilities and revised compensation will be shared by your manager.`,
      experience: `This is to certify that ${p.name} worked with ${company} as ${p.role} from ${p.doj} to ${d}. During this period we found their conduct and performance to be excellent.`,
      relieving: `This is to confirm that ${p.name} has been relieved from the services of ${company} at the close of business on ${d}, after completing all exit formalities.`,
      address: `This is to certify that ${p.name} (${p.id}) is employed with ${company} as ${p.role} since ${p.doj}, at our ${p.branch} office.`,
      warning: `This letter serves as a formal warning regarding: ${g.reason}. We expect immediate improvement. Repeated instances may lead to further disciplinary action.`,
    };
    return `${company}\nGreater Noida, Uttar Pradesh\n\nDate: 04 December 2026\n\nTo,\n${p.name} (${p.id})\n${p.role}, ${p.dept}\n\nSubject: ${tpl.name}\n\nDear ${p.name.split(' ')[0]},\n\n${m[tpl.id]}\n\nFor ${company}\n\nAnshul Malik\nHR Admin`;
  };
  const make = () => {
    const x: Record<string, string> = {}; const p = s.people.find((y) => y.name === gen.who)!; const t = gen.tpl;
    if (t.extra === 'date' && !gen.date) x.date = 'Pick the effective date';
    if (t.extra === 'ctc') { const c = Number(gen.ctc); if (!c) x.ctc = 'Enter the new CTC'; else if (c <= p.ctc) x.ctc = `Must be higher than current ${inr(p.ctc)}`; else if (c > p.ctc * 2) x.ctc = 'More than 100% hike needs a management approval'; }
    if (t.extra === 'role' && (gen.role || '').trim().length < 3) x.role = 'Enter the new designation';
    if (t.extra === 'reason' && (gen.reason || '').trim().length < 15) x.reason = 'Describe the reason (15+ characters)';
    if (['appointment', 'increment'].includes(t.id) && !p.ctc) x.who = 'Set the salary for this employee first';
    setErr(x); if (Object.keys(x).length) return;
    setPrev({ title: t.name, body: body(t, p, gen), who: p.name }); setGen(null);
  };
  return (
    <div>
      <PageHeader title="Letters & documents" sub="Generate HR letters in seconds and collect e-signatures" />
      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat i={0} label="Templates" num={T.length} sub="Ready to use" icon={FileText} />
        <Stat i={1} label="Issued this month" num={issued.length} sub="All letters" icon={FileSignature} tone="info" />
        <Stat i={2} label="Signed" num={issued.filter((l) => l.status === 'Signed').length} sub="E-signed in the app" icon={CheckCircle2} tone="vio" />
        <Stat i={3} label="Awaiting signature" num={issued.filter((l) => l.status !== 'Signed').length} sub="Reminder sent" icon={Clock} tone="warn" />
      </div>
      <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{T.map((t, i) => (
        <motion.button key={t.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} whileHover={{ y: -3 }} onClick={() => { setErr({}); setGen({ tpl: t, who: s.people[0].name, date: '', ctc: '', role: '', reason: '' }); }} className="group rounded-3xl border border-line/80 bg-white p-5 text-left shadow-card">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-soft text-gold"><FileSignature className="h-5 w-5" /></span>
          <div className="mt-3 text-[14px] font-bold text-ink">{t.name}</div><div className="mt-0.5 text-xs text-muted">{t.d}</div><div className="mt-3 text-xs font-bold text-brand-700 opacity-0 transition group-hover:opacity-100">Generate →</div>
        </motion.button>))}</div>
      <Card title="Issued letters" pad={false}><DataTable rows={issued} cols={[{ key: 'id', header: 'Ref' }, { key: 'type', header: 'Letter' }, { key: 'who', header: 'Employee', render: (l: any) => <PersonCell name={l.who} /> }, { key: 'date', header: 'Issued' }, { key: 'status', header: 'Status', render: (l: any) => <Badge tone={l.status === 'Signed' ? 'ok' : 'warn'}>{l.status}</Badge> },
        { key: 'x', header: '', render: (l: any) => l.status !== 'Signed' ? <Button size="sm" kind="secondary" icon={Send} onClick={() => toast.success(`Reminder sent to ${l.who}`)}>Remind</Button> : null }]} /></Card>
      <Modal open={!!gen} onClose={() => setGen(null)} width={500} title={gen?.tpl.name || ''}>
        {gen && <div className="space-y-4 p-6">
          <Field label="Employee" req error={err.who}><Select value={gen.who} onChange={(v) => setGen({ ...gen, who: v })} options={people.map((p) => p.name)} /></Field>
          {gen.tpl.extra === 'date' && <Field label="Effective date" req error={err.date}><Input type="date" value={gen.date} onChange={(ev) => setGen({ ...gen, date: ev.target.value })} /></Field>}
          {gen.tpl.extra === 'ctc' && <Field label="New monthly CTC (₹)" req error={err.ctc} hint={`Current ${inr(s.people.find((p) => p.name === gen.who)?.ctc || 0)}`}><Input value={gen.ctc} onChange={(ev) => setGen({ ...gen, ctc: ev.target.value.replace(/\D/g, '').slice(0, 7) })} /></Field>}
          {gen.tpl.extra === 'role' && <Field label="New designation" req error={err.role}><Input value={gen.role} onChange={(ev) => setGen({ ...gen, role: ev.target.value.slice(0, 40) })} /></Field>}
          {gen.tpl.extra === 'reason' && <Field label="Reason" req error={err.reason}><Input value={gen.reason} onChange={(ev) => setGen({ ...gen, reason: ev.target.value.slice(0, 200) })} /></Field>}
          <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={() => setGen(null)}>Cancel</Button><Button onClick={make}>Preview letter</Button></div>
        </div>}
      </Modal>
      <Modal open={!!prev} onClose={() => setPrev(null)} width={680} title={prev?.title || ''} sub={`For ${prev?.who}`}>
        {prev && <div className="p-6"><div className="rounded-2xl border border-line bg-white p-8 font-serif [color-scheme:light] !bg-white !text-[#0F1613] text-[14px] leading-relaxed text-ink"><div className="mb-6 flex items-center justify-between border-b border-line pb-4"><BrandLogo color className="h-6" /><span className="font-sans text-xs text-muted">ISO/IEC 27001:2022 · DPIIT recognised</span></div><pre className={cn('whitespace-pre-wrap font-serif')}>{prev.body}</pre></div>
          <div className="mt-4 flex justify-end gap-2.5"><Button kind="secondary" icon={Printer} onClick={() => window.print()}>Print</Button><Button kind="secondary" icon={Download} onClick={() => downloadText(`${prev.title.replace(/\s+/g, '-')}-${prev.who.replace(/\s+/g, '-')}.txt`, prev.body)}>Download</Button>
            <Button icon={Send} onClick={() => { setIssued([{ id: 'L-' + (105 + issued.length), type: prev.title, who: prev.who, date: '04 Dec 2026', status: 'Awaiting signature' }, ...issued]); toast.success('Sent for e-signature', { description: `${prev.who} can sign it in the app` }); setPrev(null); }}>Send for e-sign</Button></div></div>}
      </Modal>
    </div>
  );
}
