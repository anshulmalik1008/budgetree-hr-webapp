'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, AlertCircle, Save, ShieldCheck, Pencil, Upload, Download, FileText, Clock, Camera, Zap, Eye, Lock, Plus, Trash2, Briefcase, CalendarDays, Heart, Star, X } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Button, Card, Badge, toneOf, Field, Input, Select, Toggle, Stat, Chips, cn, Empty } from '@/components/ui';
import { DataTable } from '@/components/table';
import { useApp, useUI } from '@/lib/store';
import { inr, payrollRow, PRICES } from '@/lib/data';
import { V, check } from '@/lib/validate';
import { verify } from '@/lib/api';
import { downloadText } from '@/lib/download';

const MENU = ['Personal Details', 'Employment Details', 'Staff Verification', 'Bank Account', 'Salary Details', 'Attendance Details', 'Leave Details', 'Tax Declarations', 'Documents', 'Assets', 'Additional Settings'];

function ProfileInner() {
  const qs = useSearchParams();
  const router = useRouter();
  const s = useApp();
  const { openPayment } = useUI();
  const p = s.people.find((x) => x.id === qs.get('id')) || s.people[6];
  const [sec, setSec] = useState(qs.get('sec') || 'Personal Details');
  const [edit, setEdit] = useState(false);
  const [f, setF] = useState<Record<string, string>>({});
  const [err, setErr] = useState<Record<string, string>>({});
  useEffect(() => {
    setF({ name: p.name, phone: p.phone.replace('+91 ', ''), email: p.email, personal: p.name.split(' ')[0].toLowerCase() + '@gmail.com', dob: '1996-05-12', gender: p.gender, blood: p.blood, guardian: 'Rakesh ' + p.name.split(' ')[1],
      ec: 'Neha ' + p.name.split(' ')[1], ecRel: 'Sister', ecPhone: '9667772821', aadhaar: '4012 3456 7890', pan: 'ABCP' + p.name[0] + '1234K', uan: '101234567890', addr: 'C-170, Sector 37, Greater Noida, UP 201310',
      role: p.role, dept: p.dept, branch: p.branch, type: p.type, manager: p.manager, holder: p.name, bank: p.bank === '-' ? '' : p.bank, acct: '50100234567' + p.id.slice(-2), acct2: '50100234567' + p.id.slice(-2), ifsc: p.ifsc === '-' ? '' : p.ifsc, upi: p.upi || '' });
    setEdit(false); setErr({});
  }, [p.id]);
  const u = (k: string) => (e: any) => setF({ ...f, [k]: e?.target ? e.target.value : e });

  const saveSec = (rules: Record<string, (v: string) => string | null>, patch: () => void) => {
    const e = check(f, rules) as Record<string, string>;
    setErr(e);
    if (Object.keys(e).length) return toast.error('Please fix the highlighted fields');
    patch(); setEdit(false); toast.success(`${sec} saved`);
  };

  const verifyBank = (save: boolean) => {
    const e = check(f, { holder: V.name, bank: V.text('Bank name'), acct: V.account, ifsc: V.ifsc, upi: V.upiOpt }) as Record<string, string>;
    if (!e.acct && f.acct !== f.acct2) e.acct2 = 'Account numbers do not match';
    setErr(e);
    if (Object.keys(e).length) return toast.error('Please fix the highlighted fields');
    const patch = { bank: f.bank, ifsc: f.ifsc.toUpperCase(), acct: 'XXXXXX' + f.acct.slice(-4), upi: f.upi };
    if (!save) { s.updatePerson(p.id, patch); return toast.success('Bank details saved (not verified)'); }
    openPayment({
      title: 'Save & verify bank account', subtitle: `${f.bank} · ••••${f.acct.slice(-4)} · ${f.ifsc.toUpperCase()}`, amount: PRICES.bankVerification, purpose: `Bank verification - ${p.name}`,
      lines: [{ label: 'Method', value: 'Penny-drop (₹1 credit)' }, { label: 'Checks', value: 'Account active + holder name match' }],
      onSuccess: async () => { const r = await verify({ kind: 'bank', name: f.holder }); s.updatePerson(p.id, { ...patch, bankStatus: 'Verified' }); toast.success(r.message, { description: `Ref ${r.reference}` }); },
    });
  };
  const verifyStaff = () => openPayment({
    title: 'Verify staff', subtitle: `${p.name} · Aadhaar, PAN, UAN and past employment`, amount: PRICES.staffVerification, purpose: `Staff verification - ${p.name}`,
    lines: [{ label: 'Checks', value: 'Aadhaar, PAN, UAN, DL, voter ID' }, { label: 'Turnaround', value: 'Under 2 minutes' }],
    onSuccess: async () => { const r = await verify({ kind: 'identity', name: p.name }); s.updatePerson(p.id, { verify: 'Verified' }); toast.success(r.message, { description: `Ref ${r.reference}` }); },
  });

  const pr = payrollRow(p);
  const F = ({ k, label, req, type = 'text', ro, opts }: { k: string; label: string; req?: boolean; type?: string; ro?: boolean; opts?: string[] }) => (
    <Field label={label} req={req} error={err[k]}>
      {opts ? <Select value={f[k] || opts[0]} onChange={u(k)} options={opts} /> : <Input type={type} value={f[k] || ''} onChange={u(k)} readOnly={!edit || ro} className={cn((!edit || ro) && 'bg-soft')} />}
    </Field>
  );

  let body: React.ReactNode;
  if (sec === 'Personal Details') {
    body = (
      <Card title="Personal Details" sub="Basic and contact information" right={edit ? <><Button kind="secondary" size="sm" onClick={() => { setEdit(false); setErr({}); }}>Cancel</Button><Button size="sm" icon={Save} onClick={() => saveSec({ name: V.name, phone: V.mobile, personal: V.emailOpt, ecPhone: V.mobileOpt, aadhaar: V.aadhaar, pan: V.pan, uan: V.uanOpt }, () => s.updatePerson(p.id, { name: f.name, phone: '+91 ' + f.phone, gender: f.gender, blood: f.blood }))}>Save</Button></> : <Button size="sm" icon={Pencil} onClick={() => setEdit(true)}>Edit</Button>}>
        {[['Basic details', [['name', 'Full name', true], ['phone', 'Mobile number', true], ['personal', 'Personal email'], ['dob', 'Date of birth', false, 'date'], ['gender', 'Gender', false, '', ['Female', 'Male', 'Other']], ['blood', 'Blood group', false, '', ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']], ['guardian', "Father's / guardian's name"]]],
          ['Emergency contact', [['ec', 'Contact name'], ['ecRel', 'Relationship', false, '', ['Sister', 'Brother', 'Father', 'Mother', 'Spouse', 'Friend']], ['ecPhone', 'Mobile number']]],
          ['Identity', [['aadhaar', 'Aadhaar', true], ['pan', 'PAN', true], ['uan', 'UAN']]], ['Address', [['addr', 'Current address']]]].map(([t, list]: any) => (
          <div key={t} className="mb-5">
            <div className="mb-3 rounded-lg bg-soft px-3 py-2 text-xs font-bold text-body">{t}</div>
            <div className="grid gap-4 sm:grid-cols-2">{list.map(([k, l, r, ty, o]: any) => <div key={k}>{F({ k, label: l, req: r, type: ty || 'text', opts: edit ? o : undefined })}</div>)}</div>
          </div>
        ))}
      </Card>
    );
  } else if (sec === 'Employment Details') {
    body = (
      <Card title="Employment Details" sub="Role, reporting and statutory numbers" right={edit ? <><Button kind="secondary" size="sm" onClick={() => setEdit(false)}>Cancel</Button><Button size="sm" icon={Save} onClick={() => saveSec({ role: V.text('Job title') }, () => s.updatePerson(p.id, { role: f.role, dept: f.dept, branch: f.branch, type: f.type, manager: f.manager }))}>Save</Button></> : <Button size="sm" icon={Pencil} onClick={() => setEdit(true)}>Edit</Button>}>
        <div className="grid gap-4 sm:grid-cols-2">
          {F({ k: "branch", label: "Branch", req: true, opts: edit ? ['Noida HQ', 'Bengaluru'] : undefined })}{F({ k: "dept", label: "Department", req: true, opts: edit ? ['Engineering', 'Product', 'Sales', 'Operations', 'People', 'Finance', 'Quality', 'Legal', 'Admin', 'Marketing'] : undefined })}
          {F({ k: "role", label: "Job title", req: true })}{F({ k: "type", label: "Employee type", req: true, opts: edit ? ['Full Time', 'Probation', 'Intern', 'Contract'] : undefined })}
          <Field label="Date of joining"><Input readOnly value={p.doj} className="bg-soft" /></Field>{F({ k: 'manager', label: 'Reporting manager', opts: edit ? s.people.map((x) => x.name) : undefined })}
          <Field label="Employee ID"><Input readOnly value={p.id} className="bg-soft" /></Field><Field label="Official email"><Input readOnly value={p.email} className="bg-soft" /></Field>
          <Field label="PF number"><Input readOnly value={`UP/NOI/0012345/000/0${p.id.slice(-3)}`} className="bg-soft" /></Field><Field label="Notice period"><Input readOnly value="30 days" className="bg-soft" /></Field>
        </div>
        <div className="mt-6 mb-3 text-sm font-bold">Employment history</div>
        <DataTable rows={[{ id: '1', d: p.doj, c: 'Joined as ' + p.role, o: '-', n: 'L2', by: 'Riya Sen' }, { id: '2', d: '01/08/2026', c: 'Salary revision', o: inr(Math.round(p.ctc * 0.9)), n: inr(p.ctc), by: 'Riya Sen' }]}
          cols={[{ key: 'd', header: 'Effective from' }, { key: 'c', header: 'Change' }, { key: 'o', header: 'Old value' }, { key: 'n', header: 'New value' }, { key: 'by', header: 'Updated by' }]} />
      </Card>
    );
  } else if (sec === 'Staff Verification') {
    const done = p.verify === 'Verified';
    body = (
      <Card title="Staff Verification" sub="Powered by Budgetree Verification APIs">
        <div className={cn('mb-5 flex items-center gap-4 rounded-2xl p-5', done ? 'bg-brand-50' : 'bg-amber-50')}>
          <motion.div animate={done ? { scale: [1, 1.15, 1] } : {}} className={cn('flex h-14 w-14 items-center justify-center rounded-2xl', done ? 'bg-brand text-white' : 'bg-amber-100 text-amber-700')}><ShieldCheck className="h-7 w-7" /></motion.div>
          <div className="flex-1"><div className="text-[15px] font-bold">{done ? 'Verified' : 'Not verified yet'}</div><div className="text-[13px] text-body">{done ? 'Aadhaar, PAN and UAN matched on 12 Nov 2026' : `₹${PRICES.staffVerification} will be deducted from your payout wallet`}</div></div>
          {!done && <Button icon={ShieldCheck} onClick={verifyStaff}>Verify staff · ₹{PRICES.staffVerification}</Button>}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {['Aadhaar', 'PAN', 'UAN', 'Driving licence', 'Voter ID', 'Past employment', 'Face match', 'Address'].map((c, i) => (
            <div key={c} className="flex items-center gap-3 rounded-xl border border-line p-3"><span className="flex-1 text-[13px] font-semibold">{c}</span><Badge tone={done ? 'ok' : i > 5 ? 'neu' : 'warn'}>{done ? 'Matched' : i > 5 ? 'Optional' : 'Pending'}</Badge></div>
          ))}
        </div>
      </Card>
    );
  } else if (sec === 'Bank Account') {
    body = (
      <Card title="Bank Account" sub="Salary is paid to this account through Budgetree Payouts" right={<Badge tone={toneOf(p.bankStatus)}>{p.bankStatus}</Badge>}>
        <div className="grid gap-4 sm:grid-cols-2">
          {[['holder', 'Account holder name', true], ['bank', 'Bank name', true], ['acct', 'Account number', true], ['acct2', 'Re-enter account number', true], ['ifsc', 'IFSC code', true], ['upi', 'UPI ID (optional)']].map(([k, l, r]: any) => (
            <Field key={k} label={l} req={r} error={err[k]} hint={k === 'ifsc' && f.ifsc && !V.ifsc(f.ifsc) ? `✓ ${f.ifsc.slice(0, 4)} bank branch found` : undefined}>
              <Input value={f[k] || ''} onChange={(e) => setF({ ...f, [k]: k === 'ifsc' ? e.target.value.toUpperCase().slice(0, 11) : k.startsWith('acct') ? e.target.value.replace(/\D/g, '').slice(0, 18) : e.target.value })} />
            </Field>
          ))}
        </div>
        {p.bankStatus !== 'Verified' && <div className="mt-5 flex items-start gap-3 rounded-xl bg-amber-50 p-4 text-[13px]"><AlertCircle className="h-5 w-5 text-amber-700" /><div><b className="text-amber-800">Account not verified yet.</b> Penny-drop sends ₹1 to the account and matches the holder name. ₹{PRICES.bankVerification} is deducted from your payout wallet.</div></div>}
        <div className="mt-5 flex justify-end gap-2.5"><Button kind="secondary" onClick={() => verifyBank(false)}>Save details</Button><Button icon={ShieldCheck} onClick={() => verifyBank(true)}>Save & verify · ₹{PRICES.bankVerification}</Button></div>
      </Card>
    );
  } else if (sec === 'Salary Details') {
    const c = p.ctc;
    body = (
      <Card title="Salary Details" sub="Template: Standard (Basic 50%)" right={<Button size="sm" icon={Pencil} onClick={() => router.push('/team?tab=Salary Details')}>Update salary</Button>}>
        {!c ? <Empty icon={AlertCircle} title="CTC not set" sub="Salary will be ₹0 until CTC is added." action={<Button onClick={() => router.push('/team?tab=Salary Details')}>Add CTC</Button>} /> : (
          <>
            <DataTable rows={[['Basic', c * 0.5], ['HRA', c * 0.25], ['Conveyance', 1600], ['Medical', 1250], ['Special allowance', c * 0.25 - 2850]].map(([a, b], i) => ({ id: String(i), a, b: inr(b as number), y: inr((b as number) * 12) }))}
              cols={[{ key: 'a', header: 'Earnings' }, { key: 'b', header: 'Monthly', align: 'right' }, { key: 'y', header: 'Annual', align: 'right' }]} total={['Total CTC', inr(c), inr(c * 12)]} />
            <div className="mt-4"><DataTable rows={[['Employee PF', pr.pf], ['Professional tax', pr.pt], ['TDS', pr.tds]].map(([a, b], i) => ({ id: String(i), a, b: inr(b as number) }))} cols={[{ key: 'a', header: 'Deductions' }, { key: 'b', header: 'Monthly', align: 'right' }]} /></div>
            <div className="mt-4 flex flex-wrap justify-between gap-2 rounded-xl bg-brand-50 p-4 font-bold text-brand-800"><span>CTC {inr(c)} / month</span><span>Estimated in-hand {inr(c - pr.ded)} / month</span></div>
          </>
        )}
      </Card>
    );
  } else if (sec === 'Attendance Details') {
    body = (
      <Card title="Attendance Details" sub="Shift, punch rules and automation">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat i={0} label="Present" num={18} sub="of 21 working days" icon={Clock} /><Stat i={1} label="Absent" num={1} sub="19 Nov" icon={X} tone="bad" />
          <Stat i={2} label="Late marks" num={3} sub="Avg 12 mins" icon={Clock} tone="warn" /><Stat i={3} label="Overtime" value="6.5 hrs" sub="₹1,170 payable" icon={Zap} tone="info" />
        </div>
        <div className="mt-5 divide-y divide-line2 rounded-xl border border-line">
          {[[Clock, 'Work timings', p.shift], [Camera, 'Attendance mode', p.mode], [Zap, 'Automation rules', 'Auto half-day if hours < 4.5']].map(([I, t, d]: any) => (
            <button key={t} onClick={() => toast(`${t}: ${d}`)} className="flex w-full items-center gap-3 p-4 text-left hover:bg-soft"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-100 text-brand-700"><I className="h-4 w-4" /></span><div className="flex-1"><div className="text-[13px] font-semibold">{t}</div><div className="text-xs text-muted">{d}</div></div><ChevronRight className="h-4 w-4 text-muted" /></button>
          ))}
          {[['Staff can view own attendance', true], ['Allow punch from any device', false]].map(([t, v]: any) => <SettingToggle key={t} label={t} init={v} />)}
        </div>
      </Card>
    );
  } else if (sec === 'Leave Details') {
    body = (
      <Card title="Leave Details" sub="Policy: Standard 2026 · Resets on 1 Jan" right={<Button size="sm" icon={CalendarDays} onClick={() => router.push('/leave')}>Apply leave</Button>}>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat i={0} label="Casual" value="4.5" sub="of 8 days" icon={CalendarDays} /><Stat i={1} label="Sick" value="6" sub="of 8 days" icon={Heart} tone="bad" />
          <Stat i={2} label="Privileged" value="9" sub="of 15 days" icon={Star} tone="info" /><Stat i={3} label="Comp off" value="1" sub="expires 31 Dec" icon={Clock} tone="vio" />
        </div>
        <div className="mt-5"><DataTable rows={[['20 - 21 Nov 2026', 'Casual', 2, 'Family function', 'Approved'], ['14 Nov 2026', 'Sick', 1, 'Fever', 'Approved'], ['09 - 11 Nov 2026', 'Unpaid', 3, 'Personal travel', 'Approved'], ['24 Dec 2026', 'Privileged', 1, 'Christmas travel', 'Pending']].map((r, i) => ({ id: String(i), d: r[0], t: r[1], n: r[2], r: r[3], s: r[4] }))}
          cols={[{ key: 'd', header: 'Dates' }, { key: 't', header: 'Type' }, { key: 'n', header: 'Days' }, { key: 'r', header: 'Reason' }, { key: 's', header: 'Status', render: (x: any) => <Badge tone={toneOf(x.s)}>{x.s}</Badge> }]} /></div>
      </Card>
    );
  } else if (sec === 'Tax Declarations') {
    body = <TaxCard ctc={p.ctc} />;
  } else if (sec === 'Documents') {
    body = <DocsCard name={p.name} />;
  } else if (sec === 'Assets') {
    const mine = s.assets.filter((a) => a.to === p.name);
    body = (
      <Card title="Assigned assets" sub={`${mine.length} assets`} right={<Button size="sm" icon={Plus} onClick={() => router.push('/assets')}>Assign asset</Button>}>
        {mine.length ? <DataTable rows={mine.map((a, i) => ({ ...a, id: String(i) }))} cols={[{ key: 'name', header: 'Asset' }, { key: 'cat', header: 'Category' }, { key: 'serial', header: 'Serial no.' }, { key: 'value', header: 'Value', render: (a: any) => inr(a.value) }, { key: 'status', header: 'Status', render: (a: any) => <Badge tone={toneOf(a.status)}>{a.status}</Badge> }]} />
          : <Empty icon={Briefcase} title="No assets assigned" sub="Assign a laptop, phone or ID card from the asset register." />}
      </Card>
    );
  } else {
    body = (
      <Card title="Additional settings">
        <div className="divide-y divide-line2 rounded-xl border border-line">
          {[['Show in leaderboard', true], ['Eligible for rewards (Budgetree Redemption Portal)', true], ['Earned wage access', false], ['Exit interview access', false]].map(([t, v]: any) => <SettingToggle key={t} label={t} init={v} />)}
        </div>
        <div className="mt-5 flex justify-end"><Button kind="danger" icon={Trash2} onClick={() => { if (confirmRemoval()) { s.updatePerson(p.id, { status: 'Inactive' }); toast.success(`${p.name} marked inactive`); } }}>Mark as inactive</Button></div>
      </Card>
    );
  }

  return (
    <div>
      <PageHeader back="/team" person={p.name} title={p.name} tag={<Badge tone={toneOf(p.status)}>{p.status}</Badge>} sub={`${p.id} · ${p.role} · ${p.dept} · ${p.branch}`}
        actions={<><Button kind="secondary" icon={Download} onClick={() => downloadText(`${p.id}-profile.txt`, Object.entries(p).map(([k, v]) => `${k}: ${v}`).join('\n'))}>Export</Button><Button icon={FileText} onClick={() => router.push('/payslips')}>Payslips</Button></>} />
      <div className="grid gap-5 lg:grid-cols-[250px_1fr]">
        <nav className="h-fit rounded-2xl border border-line bg-white p-2 shadow-card lg:sticky lg:top-24">
          {MENU.map((m) => {
            const warn = (m === 'Staff Verification' && p.verify !== 'Verified') || (m === 'Bank Account' && p.bankStatus !== 'Verified');
            return (
              <button key={m} onClick={() => { setSec(m); setEdit(false); setErr({}); }} className={cn('relative flex w-full items-center gap-2 rounded-[10px] px-3 py-2.5 text-left text-[13px] font-semibold transition', sec === m ? 'text-brand-700' : 'text-body hover:bg-soft')}>
                {sec === m && <motion.span layoutId="prof" className="absolute inset-0 rounded-[10px] bg-brand-100" />}
                <span className="relative flex-1">{m}{warn && <span className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-red-600"><AlertCircle className="h-3 w-3" />Not verified</span>}</span>
                <ChevronRight className="relative h-4 w-4 text-muted" />
              </button>
            );
          })}
        </nav>
        <motion.div key={sec} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>{body}</motion.div>
      </div>
    </div>
  );
}

function confirmRemoval() { return typeof window !== 'undefined' ? window.confirm('Mark this employee as inactive? They will lose app access.') : false; }

function SettingToggle({ label, init }: { label: string; init: boolean }) {
  const [on, setOn] = useState(init);
  return <div className="flex items-center gap-3 p-4"><span className="flex-1 text-[13px] font-semibold">{label}</span><Toggle on={on} label={label} onChange={(v) => { setOn(v); toast.success(`${label} ${v ? 'enabled' : 'disabled'}`); }} /></div>;
}

function TaxCard({ ctc }: { ctc: number }) {
  const [regime, setRegime] = useState('New regime');
  const earn = ctc * 12;
  const newTax = Math.max(0, (earn - 75000 - 700000) * 0.05);
  const oldTaxable = Math.max(0, earn - 54000 - 50000 - 150000);
  const oldTax = oldTaxable > 500000 ? 12500 + (oldTaxable - 500000) * 0.2 : Math.max(0, (oldTaxable - 250000) * 0.05);
  const [dec, setDec] = useState({ c80: '150000', d80: '25000', nps: '50000', rent: '144000' });
  const [err, setErr] = useState<Record<string, string>>({});
  const save = () => {
    const e: Record<string, string> = {};
    if (Number(dec.c80) > 150000) e.c80 = '80C limit is ₹1,50,000';
    if (Number(dec.d80) > 100000) e.d80 = '80D limit is ₹1,00,000';
    if (Number(dec.nps) > 50000) e.nps = '80CCD(1B) limit is ₹50,000';
    setErr(e);
    if (Object.keys(e).length) return toast.error('Declaration exceeds allowed limits');
    toast.success('Declarations saved - TDS recalculated');
  };
  return (
    <Card title="Tax declarations · FY 2026-27" sub={`Chosen regime: ${regime}`} right={<Chips items={['New regime', 'Old regime']} value={regime} onChange={(v) => { setRegime(v); toast.success(`Switched to ${v}`); }} />}>
      <DataTable rows={[['Earnings', earn, earn], ['Exemptions', 0, 54000], ['Standard deduction', 75000, 50000], ['Chapter VI-A', 0, 150000], ['Taxable income', Math.max(0, earn - 75000), oldTaxable], ['Tax liability', newTax, oldTax]].map((r, i) => ({ id: String(i), a: r[0], n: inr(r[1] as number), o: inr(r[2] as number) }))}
        cols={[{ key: 'a', header: 'Component' }, { key: 'n', header: 'New regime', align: 'right' }, { key: 'o', header: 'Old regime', align: 'right' }]} />
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {[['c80', '80C - PPF, ELSS, LIC (max ₹1,50,000)'], ['d80', '80D - Health insurance (max ₹1,00,000)'], ['nps', '80CCD(1B) - NPS (max ₹50,000)'], ['rent', 'Annual house rent']].map(([k, l]) => (
          <Field key={k} label={l} error={err[k]}><Input value={(dec as any)[k]} onChange={(e) => setDec({ ...dec, [k]: e.target.value.replace(/\D/g, '').slice(0, 8) })} /></Field>
        ))}
      </div>
      <div className="mt-5 flex justify-end"><Button icon={Save} onClick={save}>Save declarations</Button></div>
    </Card>
  );
}

function DocsCard({ name }: { name: string }) {
  const [docs, setDocs] = useState([
    { id: '1', n: 'Offer letter.pdf', t: 'Offer letter', d: '10 Jul 2024', s: 'Signed' }, { id: '2', n: 'Aadhaar card.pdf', t: 'Identity', d: '19 Jul 2024', s: 'Verified' },
    { id: '3', n: 'PAN card.jpg', t: 'Identity', d: '19 Jul 2024', s: 'Verified' }, { id: '4', n: 'B.Tech degree.pdf', t: 'Education', d: '19 Jul 2024', s: 'Pending review' },
    { id: '5', n: 'NDA.pdf', t: 'Agreement', d: '19 Jul 2024', s: 'Pending e-sign' },
  ]);
  const onFile = (file?: File) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) return toast.error('File is larger than 10 MB');
    if (!/\.(pdf|jpe?g|png)$/i.test(file.name)) return toast.error('Only PDF, JPG or PNG files are allowed');
    setDocs([{ id: String(Date.now()), n: file.name, t: 'Other', d: 'Today', s: 'Pending review' }, ...docs]);
    toast.success(`${file.name} uploaded`);
  };
  return (
    <Card title="Documents" sub={`${docs.length} files`} right={<label className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-[10px] bg-brand px-3 text-xs font-semibold text-white shadow-glow"><Upload className="h-4 w-4" />Add document<input type="file" className="hidden" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => onFile(e.target.files?.[0])} /></label>}>
      <DataTable rows={docs} cols={[
        { key: 'n', header: 'Document', render: (d: any) => <span className="flex items-center gap-2 font-semibold text-ink"><FileText className="h-4 w-4 text-brand-700" />{d.n}</span> },
        { key: 't', header: 'Type' }, { key: 'd', header: 'Added on' }, { key: 's', header: 'Status', render: (d: any) => <Badge tone={toneOf(d.s)}>{d.s}</Badge> },
        { key: 'a', header: '', render: (d: any) => <div className="flex gap-1"><button aria-label="View" onClick={() => toast(`Opening ${d.n}`)} className="rounded-lg p-1.5 hover:bg-soft"><Eye className="h-4 w-4 text-muted" /></button><button aria-label="Download" onClick={() => downloadText(d.n.replace(/\.\w+$/, '.txt'), `${d.n} for ${name}`)} className="rounded-lg p-1.5 hover:bg-soft"><Download className="h-4 w-4 text-muted" /></button><button aria-label="Delete" onClick={() => { setDocs(docs.filter((x) => x.id !== d.id)); toast.success('Document removed'); }} className="rounded-lg p-1.5 hover:bg-red-50"><Trash2 className="h-4 w-4 text-red-500" /></button></div> },
      ]} />
    </Card>
  );
}

export default function Profile() {
  return <Suspense><ProfileInner /></Suspense>;
}
