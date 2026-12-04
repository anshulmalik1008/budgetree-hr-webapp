'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Briefcase, Users, CalendarClock, FileSignature, Plus, ChevronLeft, ChevronRight, Star, Mail, Phone, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Button, Stat, Badge, Card, LineTabs, Modal, Field, Input, Select, Chips, Avatar, Drawer, cn } from '@/components/ui';
import { DataTable } from '@/components/table';
import { useEngage, uid } from '@/lib/engage';
import { inr } from '@/lib/data';
import { V } from '@/lib/validate';
import { downloadText } from '@/lib/download';

const STAGES = ['Applied', 'Screening', 'Interview', 'Offer', 'Hired'] as const;
type Cand = { id: string; name: string; job: string; stage: typeof STAGES[number]; email: string; phone: string; rating: number; source: string; interview?: string; ctc?: number };
const JOBS0 = [{ id: 'J-1', title: 'Senior Backend Engineer', dept: 'Engineering', openings: 2, loc: 'Noida HQ', status: 'Open', posted: '12 Nov 2026' }, { id: 'J-2', title: 'Sales Executive', dept: 'Sales', openings: 3, loc: 'Field - NCR', status: 'Open', posted: '20 Nov 2026' }, { id: 'J-3', title: 'HR Generalist', dept: 'People', openings: 1, loc: 'Noida HQ', status: 'On hold', posted: '02 Nov 2026' }];
const C0: Cand[] = [
  { id: 'C-1', name: 'Ananya Singh', job: 'J-1', stage: 'Interview', email: 'ananya.s@example.com', phone: '9810011223', rating: 4, source: 'LinkedIn', interview: '06 Dec, 11:00 AM · Arjun Mehta' },
  { id: 'C-2', name: 'Farhan Ali', job: 'J-1', stage: 'Screening', email: 'farhan.a@example.com', phone: '9810022334', rating: 3, source: 'Referral' },
  { id: 'C-3', name: 'Neha Gupta', job: 'J-2', stage: 'Offer', email: 'neha.g@example.com', phone: '9810033445', rating: 5, source: 'Naukri', ctc: 45000 },
  { id: 'C-4', name: 'Siddharth Rao', job: 'J-2', stage: 'Applied', email: 'sid.rao@example.com', phone: '9810044556', rating: 0, source: 'Careers page' },
  { id: 'C-5', name: 'Kavya Menon', job: 'J-3', stage: 'Applied', email: 'kavya.m@example.com', phone: '9810055667', rating: 0, source: 'LinkedIn' },
  { id: 'C-6', name: 'Ritesh Kumar', job: 'J-2', stage: 'Hired', email: 'ritesh.k@example.com', phone: '9810066778', rating: 4, source: 'Referral', ctc: 42000 },
];
export default function Recruitment() {
  const e = useEngage(); const router = useRouter();
  const [tab, setTab] = useState('Pipeline'); const [jobs, setJobs] = useState(JOBS0); const [cands, setCands] = useState(C0); const [jf, setJf] = useState('All jobs');
  const [job, setJob] = useState<any>(null); const [jErr, setJErr] = useState<Record<string, string>>({});
  const [cand, setCand] = useState<any>(null); const [cErr, setCErr] = useState<Record<string, string>>({});
  const [view, setView] = useState<Cand | null>(null);
  const [iv, setIv] = useState<{ c: Cand; date: string; time: string; who: string; mode: string } | null>(null); const [ivErr, setIvErr] = useState('');
  const [offer, setOffer] = useState<{ c: Cand; ctc: string; join: string } | null>(null); const [oErr, setOErr] = useState<Record<string, string>>({});
  const jobOf = (id: string) => jobs.find((j) => j.id === id);
  const list = cands.filter((c) => jf === 'All jobs' || jobOf(c.job)?.title === jf);
  const move = (c: Cand, d: number) => { const i = STAGES.indexOf(c.stage) + d; if (i < 0 || i >= STAGES.length) return; const st = STAGES[i]; if (st === 'Offer' && !c.ctc) return setOffer({ c, ctc: '', join: '' }); if (st === 'Interview' && !c.interview) return setIv({ c, date: '', time: '11:00', who: 'Arjun Mehta', mode: 'Video call' }); upd(c.id, { stage: st }); toast.success(`${c.name} moved to ${st}`); };
  const upd = (id: string, p: Partial<Cand>) => { setCands((cs) => cs.map((x) => (x.id === id ? { ...x, ...p } : x))); setView((v) => (v && v.id === id ? { ...v, ...p } : v)); };
  const saveJob = () => { const x: Record<string, string> = {}; if (job.title.trim().length < 4) x.title = 'Job title is required'; if (!Number(job.openings) || Number(job.openings) > 50) x.openings = '1 - 50 openings'; setJErr(x); if (Object.keys(x).length) return; setJobs([{ id: uid('J'), title: job.title.trim(), dept: job.dept, openings: Number(job.openings), loc: job.loc, status: 'Open', posted: '04 Dec 2026' }, ...jobs]); toast.success('Job published', { description: 'Live on the careers page and shared to LinkedIn' }); setJob(null); };
  const saveCand = () => { const x: Record<string, string> = {}; const n = V.name(cand.name); if (n) x.name = n; const em = V.email(cand.email); if (em) x.email = em; else if (cands.some((c) => c.email.toLowerCase() === cand.email.toLowerCase())) x.email = 'This candidate already exists'; const m = V.mobile(cand.phone); if (m) x.phone = m; if (!cand.resume) x.resume = 'Attach the resume (PDF or DOC)'; setCErr(x); if (Object.keys(x).length) return; setCands([{ id: uid('C'), name: cand.name.trim(), job: cand.job, stage: 'Applied', email: cand.email.trim(), phone: cand.phone, rating: 0, source: cand.source }, ...cands]); toast.success('Candidate added'); setCand(null); };
  const saveIv = () => { if (!iv) return; if (!iv.date || new Date(iv.date) <= new Date('2026-12-04')) return setIvErr('Pick a future date'); const [h] = iv.time.split(':').map(Number); if (h < 9 || h > 19) return setIvErr('Schedule between 9 AM and 7 PM'); const d = new Date(iv.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }); upd(iv.c.id, { stage: 'Interview', interview: `${d}, ${iv.time} · ${iv.who} · ${iv.mode}` }); toast.success('Interview scheduled', { description: `Invites sent to ${iv.c.name} and ${iv.who}` }); setIv(null); };
  const saveOffer = () => {
    if (!offer) return; const x: Record<string, string> = {}; const c = Number(offer.ctc);
    if (!c || c < 5000 || c > 500000) x.ctc = 'Monthly CTC must be ₹5,000 - ₹5,00,000'; if (!offer.join || new Date(offer.join) <= new Date('2026-12-04')) x.join = 'Joining date must be in the future';
    setOErr(x); if (Object.keys(x).length) return;
    const j = jobOf(offer.c.job)!; upd(offer.c.id, { stage: 'Offer', ctc: c });
    e.set({ mgmtApprovals: [{ id: uid('MA'), type: 'New hire', title: `${offer.c.name} - ${j.title}`, by: 'Anshul Malik', amount: c, detail: `Offer ${inr(c)} / month · joins ${new Date(offer.join).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}`, status: 'Pending', date: '04 Dec 2026' }, ...e.mgmtApprovals] });
    downloadText(`offer-letter-${offer.c.name.replace(/\s+/g, '-')}.txt`, `BUDGETREE TECHNOLOGY PVT. LTD.\nGreater Noida, Uttar Pradesh\n\nDate: 04 December 2026\n\nDear ${offer.c.name},\n\nWe are pleased to offer you the position of ${j.title} in our ${j.dept} team at ${j.loc}.\nYour monthly CTC will be ${inr(c)}, and your joining date is ${new Date(offer.join).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}.\n\nPlease sign and return a copy of this letter to accept the offer.\n\nWarm regards,\nAnshul Malik\nHR, Budgetree Technology Pvt. Ltd.\n`);
    toast.success('Offer letter generated', { description: 'Sent to management for approval' }); setOffer(null);
  };
  return (
    <div>
      <PageHeader title="Recruitment" sub="Jobs, candidates, interviews and offers" actions={<><Button kind="secondary" icon={Plus} onClick={() => { setCErr({}); setCand({ name: '', email: '', phone: '', job: jobs[0].id, source: 'LinkedIn', resume: '' }); }}>Add candidate</Button><Button icon={Briefcase} onClick={() => { setJErr({}); setJob({ title: '', dept: 'Engineering', openings: '1', loc: 'Noida HQ' }); }}>Post a job</Button></>} />
      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat i={0} label="Open jobs" num={jobs.filter((j) => j.status === 'Open').length} sub={`${jobs.reduce((a, j) => a + j.openings, 0)} openings`} icon={Briefcase} />
        <Stat i={1} label="Candidates" num={cands.length} sub="In the pipeline" icon={Users} tone="info" />
        <Stat i={2} label="Interviews" num={cands.filter((c) => c.stage === 'Interview').length} sub="Scheduled" icon={CalendarClock} tone="vio" />
        <Stat i={3} label="Offers out" num={cands.filter((c) => c.stage === 'Offer').length} sub={`${cands.filter((c) => c.stage === 'Hired').length} hired this month`} icon={FileSignature} tone="warn" />
      </div>
      <LineTabs id="rc" tabs={['Pipeline', 'Jobs']} value={tab} onChange={setTab} />
      <div className="mt-5">
        {tab === 'Pipeline' && <>
          <div className="mb-4"><Chips items={['All jobs', ...jobs.map((j) => j.title)]} value={jf} onChange={setJf} /></div>
          <div className="grid gap-3 lg:grid-cols-5">{STAGES.map((s) => (
            <div key={s} className="rounded-3xl bg-soft p-3"><div className="mb-2 flex items-center justify-between px-1 text-[13px] font-bold">{s}<Badge tone="neu">{list.filter((c) => c.stage === s).length}</Badge></div>
              <div className="space-y-2"><AnimatePresence>{list.filter((c) => c.stage === s).map((c) => (
                <motion.div layout key={c.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="rounded-2xl border border-line/80 bg-white p-3 shadow-card">
                  <button onClick={() => setView(c)} className="flex w-full items-center gap-2 text-left"><Avatar name={c.name} size={30} /><div className="min-w-0"><div className="truncate text-[13px] font-bold">{c.name}</div><div className="truncate text-[11px] text-muted">{jobOf(c.job)?.title}</div></div></button>
                  {c.interview && s === 'Interview' && <div className="mt-2 rounded-lg bg-teal-50 px-2 py-1 text-[10px] font-semibold text-teal-700">{c.interview}</div>}
                  <div className="mt-2 flex items-center justify-between"><div className="flex">{[1, 2, 3, 4, 5].map((n) => <Star key={n} className={cn('h-3 w-3', n <= c.rating ? 'fill-gold text-gold' : 'text-line')} />)}</div>
                    <div className="flex gap-1"><button aria-label="Move back" disabled={s === 'Applied'} onClick={() => move(c, -1)} className="rounded-lg border border-line p-1 disabled:opacity-30"><ChevronLeft className="h-3.5 w-3.5" /></button><button aria-label="Move forward" disabled={s === 'Hired'} onClick={() => move(c, 1)} className="rounded-lg border border-line p-1 disabled:opacity-30"><ChevronRight className="h-3.5 w-3.5" /></button></div></div>
                  {s === 'Hired' && <button onClick={() => router.push('/hr/onboarding')} className="mt-2 w-full rounded-lg bg-brand-50 py-1 text-[11px] font-bold text-brand-700">Start onboarding →</button>}
                </motion.div>))}</AnimatePresence></div></div>))}</div>
        </>}
        {tab === 'Jobs' && <DataTable rows={jobs} cols={[{ key: 'title', header: 'Job', render: (j: any) => <b className="text-ink">{j.title}</b> }, { key: 'dept', header: 'Department' }, { key: 'loc', header: 'Location' }, { key: 'openings', header: 'Openings' }, { key: 'c', header: 'Candidates', render: (j: any) => cands.filter((c) => c.job === j.id).length }, { key: 'posted', header: 'Posted' }, { key: 'status', header: 'Status', render: (j: any) => <Badge tone={j.status === 'Open' ? 'ok' : j.status === 'On hold' ? 'warn' : 'neu'}>{j.status}</Badge> },
          { key: 'x', header: '', render: (j: any) => <Select value={j.status} onChange={(v) => { setJobs(jobs.map((x) => (x.id === j.id ? { ...x, status: v } : x))); toast.success(`Job ${v.toLowerCase()}`); }} options={['Open', 'On hold', 'Closed']} className="w-32" /> }]} />}
      </div>
      <Drawer open={!!view} onClose={() => setView(null)} title={view?.name || ''} sub={view ? `${jobOf(view.job)?.title} · ${view.source}` : ''}>
        {view && <div className="space-y-4 p-6"><div className="flex items-center gap-3"><Avatar name={view.name} size={56} /><div><Badge tone="info">{view.stage}</Badge><div className="mt-1 flex items-center gap-1 text-xs text-muted"><Mail className="h-3.5 w-3.5" />{view.email}</div><div className="flex items-center gap-1 text-xs text-muted"><Phone className="h-3.5 w-3.5" />+91 {view.phone}</div></div></div>
          <Field label="Rating"><div className="flex gap-1">{[1, 2, 3, 4, 5].map((n) => <button key={n} aria-label={`${n} stars`} onClick={() => upd(view.id, { rating: n })}><Star className={cn('h-6 w-6', n <= view.rating ? 'fill-gold text-gold' : 'text-line')} /></button>)}</div></Field>
          {view.interview && <div className="rounded-2xl bg-soft p-3 text-[13px]"><b>Interview:</b> {view.interview}</div>}
          {view.ctc && <div className="rounded-2xl bg-soft p-3 text-[13px]"><b>Offer:</b> {inr(view.ctc)} / month</div>}
          <div className="flex flex-wrap gap-2"><Button size="sm" kind="secondary" icon={CalendarClock} onClick={() => { setIvErr(''); setIv({ c: view, date: '', time: '11:00', who: 'Arjun Mehta', mode: 'Video call' }); }}>Schedule interview</Button><Button size="sm" icon={FileSignature} onClick={() => { setOErr({}); setOffer({ c: view, ctc: '', join: '' }); }}>Make offer</Button><Button size="sm" kind="danger" onClick={() => { setCands(cands.filter((c) => c.id !== view.id)); setView(null); toast('Candidate rejected - regret email sent'); }}>Reject</Button></div>
        </div>}
      </Drawer>
      <Modal open={!!job} onClose={() => setJob(null)} width={500} title="Post a job">
        {job && <div className="grid gap-4 p-6 sm:grid-cols-2"><div className="sm:col-span-2"><Field label="Job title" req error={jErr.title}><Input value={job.title} onChange={(ev) => setJob({ ...job, title: ev.target.value.slice(0, 60) })} /></Field></div>
          <Field label="Department"><Select value={job.dept} onChange={(v) => setJob({ ...job, dept: v })} options={['Engineering', 'Sales', 'Operations', 'Product', 'People', 'Finance', 'Legal']} /></Field>
          <Field label="Openings" req error={jErr.openings}><Input value={job.openings} onChange={(ev) => setJob({ ...job, openings: ev.target.value.replace(/\D/g, '').slice(0, 2) })} /></Field>
          <div className="sm:col-span-2"><Field label="Location"><Chips items={['Noida HQ', 'Bengaluru', 'Remote', 'Field - NCR']} value={job.loc} onChange={(v) => setJob({ ...job, loc: v })} /></Field></div>
          <div className="flex justify-end gap-2.5 sm:col-span-2"><Button kind="secondary" onClick={() => setJob(null)}>Cancel</Button><Button onClick={saveJob}>Publish</Button></div></div>}
      </Modal>
      <Modal open={!!cand} onClose={() => setCand(null)} width={520} title="Add candidate">
        {cand && <div className="grid gap-4 p-6 sm:grid-cols-2"><Field label="Full name" req error={cErr.name}><Input value={cand.name} onChange={(ev) => setCand({ ...cand, name: ev.target.value.slice(0, 50) })} /></Field><Field label="Job"><Select value={jobOf(cand.job)?.title || ''} onChange={(v) => setCand({ ...cand, job: jobs.find((j) => j.title === v)!.id })} options={jobs.filter((j) => j.status === 'Open').map((j) => j.title)} /></Field>
          <Field label="Email" req error={cErr.email}><Input value={cand.email} onChange={(ev) => setCand({ ...cand, email: ev.target.value })} /></Field><Field label="Mobile" req error={cErr.phone}><Input inputMode="numeric" value={cand.phone} onChange={(ev) => setCand({ ...cand, phone: ev.target.value.replace(/\D/g, '').slice(0, 10) })} /></Field>
          <Field label="Source"><Select value={cand.source} onChange={(v) => setCand({ ...cand, source: v })} options={['LinkedIn', 'Naukri', 'Referral', 'Careers page', 'Agency']} /></Field>
          <Field label="Resume" req error={cErr.resume}><label className="flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-dashed border-line px-3 text-[13px] text-muted"><Upload className="h-4 w-4" /><span className="truncate">{cand.resume || 'Upload PDF / DOC'}</span><input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={(ev) => { const f = ev.target.files?.[0]; if (!f) return; if (!/\.(pdf|docx?)$/i.test(f.name)) return setCErr({ ...cErr, resume: 'Only PDF or DOC files' }); if (f.size > 5 * 1024 * 1024) return setCErr({ ...cErr, resume: 'Max 5 MB' }); setCErr({ ...cErr, resume: '' }); setCand({ ...cand, resume: f.name }); }} /></label></Field>
          <div className="flex justify-end gap-2.5 sm:col-span-2"><Button kind="secondary" onClick={() => setCand(null)}>Cancel</Button><Button onClick={saveCand}>Add</Button></div></div>}
      </Modal>
      <Modal open={!!iv} onClose={() => setIv(null)} width={460} title={`Schedule interview - ${iv?.c.name || ''}`}>
        {iv && <div className="grid gap-4 p-6 sm:grid-cols-2"><Field label="Date" req error={ivErr}><Input type="date" min="2026-12-05" value={iv.date} onChange={(ev) => setIv({ ...iv, date: ev.target.value })} /></Field><Field label="Time"><Input type="time" value={iv.time} onChange={(ev) => setIv({ ...iv, time: ev.target.value })} /></Field>
          <Field label="Interviewer"><Select value={iv.who} onChange={(v) => setIv({ ...iv, who: v })} options={['Arjun Mehta', 'Nisha Kapoor', 'Kabir Sethi', 'Anshul Malik']} /></Field><Field label="Mode"><Select value={iv.mode} onChange={(v) => setIv({ ...iv, mode: v })} options={['Video call', 'In person', 'Phone']} /></Field>
          <div className="flex justify-end gap-2.5 sm:col-span-2"><Button kind="secondary" onClick={() => setIv(null)}>Cancel</Button><Button onClick={saveIv}>Schedule & invite</Button></div></div>}
      </Modal>
      <Modal open={!!offer} onClose={() => setOffer(null)} width={460} title={`Make offer - ${offer?.c.name || ''}`} sub="Generates the offer letter and asks management to approve">
        {offer && <div className="grid gap-4 p-6 sm:grid-cols-2"><Field label="Monthly CTC (₹)" req error={oErr.ctc}><Input value={offer.ctc} onChange={(ev) => setOffer({ ...offer, ctc: ev.target.value.replace(/\D/g, '').slice(0, 6) })} /></Field><Field label="Joining date" req error={oErr.join}><Input type="date" min="2026-12-05" value={offer.join} onChange={(ev) => setOffer({ ...offer, join: ev.target.value })} /></Field>
          <div className="flex justify-end gap-2.5 sm:col-span-2"><Button kind="secondary" onClick={() => setOffer(null)}>Cancel</Button><Button icon={FileSignature} onClick={saveOffer}>Generate offer</Button></div></div>}
      </Modal>
      <Card className="hidden">.</Card>
    </div>
  );
}
