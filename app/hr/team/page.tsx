'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Layers, Share2, Plus, Download, Upload, ShieldCheck, Landmark, Check as CheckI, Pencil, Zap, Users, Shield, UserPlus, Copy, MessageCircle, Send, Mail, QrCode, AlertCircle, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { usePageTab } from '@/lib/navigation';
import { PageHeader } from '@/components/shell';
import { Button, Card, Stat, PillTabs, SearchBox, Select, Badge, toneOf, Person as PersonCell, Toggle, Modal, Field, Input, Chips, Progress, cn } from '@/components/ui';
import { DataTable, Col } from '@/components/table';
import { useApp, useUI } from '@/lib/store';
import { Person, inr, PRICES } from '@/lib/data';
import { verify } from '@/lib/api';
import { V, check } from '@/lib/validate';
import { downloadCSV } from '@/lib/download';

const TABS = ['Staff Details', 'Staff Verification', 'Attendance Details', 'Bank Details', 'Salary Details', 'Leave Details', 'Penalty & Overtime', 'Permissions', 'Approval Flows'];

function TeamInner() {
  const s = useApp();
  const { openPayment } = useUI();
  const router = useRouter();
  const qs = useSearchParams();
  const [tab, setTab] = usePageTab('tab', TABS);
  const [q, setQ] = useState('');
  const [branch, setBranch] = useState('All branches');
  const [dept, setDept] = useState('All departments');
  const [sel, setSel] = useState<string[]>([]);
  const addRequested = qs.get('add') === '1';
  const [add, setAdd] = useState(addRequested);
  useEffect(() => { if (addRequested) setAdd(true); }, [addRequested]);
  const [invite, setInvite] = useState(false);
  const [bulk, setBulk] = useState(false);
  const [salaryFor, setSalaryFor] = useState<Person | null>(null);
  const [sub, setSub] = useState<Record<string, string>>({ 'Attendance Details': 'Work Timings', 'Leave Details': 'Leave Balance', 'Penalty & Overtime': 'Late Coming Policy', 'Approval Flows': 'Leave Approval Flow' });
  useEffect(() => setSel([]), [tab]);

  const people = useMemo(() => s.people.filter((p) =>
    (!q || (p.name + p.role + p.id).toLowerCase().includes(q.toLowerCase())) && (branch === 'All branches' || p.branch === branch) && (dept === 'All departments' || p.dept === dept)), [s.people, q, branch, dept]);
  const nameCol: Col<Person> = { key: 'name', header: 'Employee', width: 230, render: (p) => <button onClick={() => router.push('/hr/team/profile?id=' + p.id)} className="text-left"><PersonCell name={p.name} sub={`${p.id} · ${p.role}`} link /></button>, sort: (p) => p.name };

  const selected = s.people.filter((p) => sel.includes(p.id));

  const verifyStaff = () => {
    const list = (selected.length ? selected : s.people).filter((p) => p.verify !== 'Verified');
    if (!list.length) return toast.info('All selected staff are already verified');
    openPayment({
      title: 'Verify staff via Budgetree API', subtitle: 'Aadhaar, PAN, UAN, DL, voter ID and past employment checks',
      amount: list.length * PRICES.staffVerification, purpose: `Staff verification - ${list.length} staff`,
      lines: [{ label: 'Staff', value: list.map((p) => p.name.split(' ')[0]).join(', ') }, { label: 'Price', value: `₹${PRICES.staffVerification} per staff` }, { label: 'Result in', value: 'Under 2 minutes' }],
      onSuccess: async () => { for (const p of list) { await verify({ kind: 'identity', name: p.name }); s.updatePerson(p.id, { verify: 'Verified' }); } toast.success(`${list.length} staff verified`); setSel([]); },
    });
  };
  const verifyBank = () => {
    const list = (selected.length ? selected : s.people).filter((p) => p.bankStatus !== 'Verified');
    if (!list.length) return toast.info('All selected bank accounts are already verified');
    openPayment({
      title: 'Penny-drop bank verification', subtitle: '₹1 is credited to each account and the holder name is matched',
      amount: list.length * PRICES.bankVerification, purpose: `Bank verification - ${list.length} accounts`,
      lines: [{ label: 'Accounts', value: String(list.length) }, { label: 'Price', value: `₹${PRICES.bankVerification} per account` }],
      onSuccess: async () => { for (const p of list) { await verify({ kind: 'bank', name: p.name }); s.updatePerson(p.id, { bankStatus: 'Verified' }); } toast.success(`${list.length} bank accounts verified`); setSel([]); },
    });
  };
  const autopay = () => openPayment({
    title: 'Set up automatic salary payouts', subtitle: 'Salaries are auto-credited on payday from your Budgetree Payouts wallet', amount: 1, purpose: 'Autopay mandate authorisation', source: 'gateway',
    lines: [{ label: 'Mandate', value: 'Up to ₹10,00,000 / month' }, { label: 'Authorisation fee', value: '₹1 (refunded)' }, { label: 'Runs on', value: '1st of every month' }],
    onSuccess: () => { s.set({ autopay: true }); toast.success('Autopay is live - salaries will be paid automatically'); },
  });

  let content: React.ReactNode = null;
  if (tab === 'Staff Details') {
    content = <DataTable selectable selected={sel} onSelect={setSel} pageSize={10} minWidth={1100} rows={people} cols={[
      nameCol, { key: 'role', header: 'Job title' }, { key: 'dept', header: 'Department', sort: (p) => p.dept }, { key: 'type', header: 'Employee type' },
      { key: 'doj', header: 'Date of joining' }, { key: 'phone', header: 'Mobile number' }, { key: 'branch', header: 'Branch' },
      { key: 'status', header: 'Status', render: (p) => <Badge tone={toneOf(p.status)}>{p.status}</Badge> },
    ]} />;
  } else if (tab === 'Staff Verification') {
    content = <DataTable selectable selected={sel} onSelect={setSel} minWidth={1100} rows={people} cols={[
      nameCol, { key: 'v', header: 'Status', render: (p) => <Badge tone={toneOf(p.verify)}>{p.verify}</Badge> },
      { key: 'by', header: 'Verified by', render: (p) => (p.verify === 'Verified' ? 'Riya Sen' : '-') },
      { key: 'aad', header: 'Aadhaar', render: (p, i) => `XXXX XXXX ${4120 + i * 37}` }, { key: 'pan', header: 'PAN', render: (p, i) => `ABCP${p.name[0]}${1200 + i * 41}L` },
      { key: 'face', header: 'Face match', render: (p) => (p.verify === 'Verified' ? <Badge>Matched</Badge> : '-') },
      { key: 'act', header: '', render: (p) => p.verify !== 'Verified' ? <Button size="sm" kind="ghost" onClick={() => { setSel([p.id]); setTimeout(verifyStaff); }}>Verify ₹100</Button> : null },
    ]} />;
  } else if (tab === 'Attendance Details') {
    content = <DataTable selectable selected={sel} onSelect={setSel} minWidth={1000} rows={people} cols={[
      nameCol, { key: 'st', header: 'Schedule type', render: (p) => (p.shift.includes('Flex') ? 'Flexible' : 'Fixed') }, { key: 'shift', header: 'Shift' },
      { key: 'wo', header: 'Week off', render: (p, i) => (i % 3 ? 'Sat, Sun' : 'Sun') }, { key: 'mode', header: 'Attendance mode', render: (p) => <Badge tone="info">{p.mode}</Badge> },
      { key: 'g', header: 'Grace', render: () => '10 mins' }, { key: 'view', header: 'Staff can view', render: (p, i) => <ToggleCell init={i % 4 !== 2} label="Staff can view attendance" /> },
    ]} />;
  } else if (tab === 'Bank Details') {
    content = <DataTable selectable selected={sel} onSelect={setSel} minWidth={1150} rows={people} cols={[
      nameCol, { key: 'b', header: 'Verification', render: (p) => <Badge tone={toneOf(p.bankStatus)}>{p.bankStatus}</Badge> }, { key: 'h', header: 'Account holder', render: (p) => p.name },
      { key: 'bank', header: 'Bank' }, { key: 'acct', header: 'Account no.' }, { key: 'ifsc', header: 'IFSC' }, { key: 'upi', header: 'UPI ID', render: (p) => p.upi || '-' },
      { key: 'act', header: '', render: (p) => p.bankStatus !== 'Verified' ? <Button size="sm" kind="ghost" onClick={() => { setSel([p.id]); setTimeout(verifyBank); }}>Verify ₹10</Button> : <span className="text-xs text-muted">12 Nov 2026</span> },
    ]} />;
  } else if (tab === 'Salary Details') {
    const f = (v: number) => (v ? inr(Math.round(v)) : '-');
    content = <DataTable selectable selected={sel} onSelect={setSel} minWidth={1700} rows={people} cols={[
      nameCol, { key: 'ctc', header: 'CTC', render: (p) => (p.ctc ? <b className="text-ink">{inr(p.ctc)}</b> : <span className="flex items-center gap-1 font-semibold text-red-600"><AlertCircle className="h-3.5 w-3.5" />Not set</span>), sort: (p) => p.ctc },
      { key: 'basic', header: 'Basic', render: (p) => f(p.ctc * 0.5) }, { key: 'hra', header: 'HRA', render: (p) => f(p.ctc * 0.25) }, { key: 'med', header: 'Medical', render: (p) => f(p.ctc && 1250) },
      { key: 'spl', header: 'Special allowance', render: (p) => f(p.ctc && p.ctc * 0.25 - 2850) }, { key: 'conv', header: 'Conveyance', render: (p) => f(p.ctc && 1600) },
      { key: 'epf', header: 'Employer PF', render: (p) => f(Math.min(p.ctc * 0.5, 15000) * 0.12) }, { key: 'pt', header: 'Professional tax', render: (p) => f(p.ctc && 200) },
      { key: 'pf', header: 'Employee PF', render: (p) => f(Math.min(p.ctc * 0.5, 15000) * 0.12) },
      { key: 'e', header: '', render: (p) => <Button size="sm" kind="secondary" icon={Pencil} onClick={() => setSalaryFor(p)}>Edit</Button> },
    ]} total={['Grand total', inr(people.reduce((a, p) => a + p.ctc, 0)), inr(people.reduce((a, p) => a + p.ctc * 0.5, 0)), inr(people.reduce((a, p) => a + p.ctc * 0.25, 0)), '', '', '', '', '', '', '']} />;
  } else if (tab === 'Leave Details') {
    content = <DataTable selectable selected={sel} onSelect={setSel} minWidth={1000} rows={people} cols={[
      nameCol, { key: 'pol', header: 'Policy', render: () => 'Standard 2026' }, { key: 'sick', header: 'Sick', render: (p, i) => ((i * 1.5) % 7 + 1).toFixed(1) },
      { key: 'cas', header: 'Casual', render: (p, i) => ((i * 2.5) % 8 + 0.5).toFixed(1) }, { key: 'pl', header: 'Privileged', render: (p, i) => ((i * 3) % 12 + 2).toFixed(1) },
      { key: 'co', header: 'Comp off', render: (p, i) => (i % 3).toFixed(1) }, { key: 'u', header: 'Utilisation', width: 200, render: (p, i) => <div className="flex items-center gap-2"><Progress value={((i * 7) % 10 + 2) * 7} /><span className="w-9 text-xs font-semibold">{((i * 7) % 10 + 2) * 7}%</span></div> },
    ]} />;
  } else if (tab === 'Penalty & Overtime') {
    content = <DataTable selectable selected={sel} onSelect={setSel} minWidth={1000} rows={people} cols={[
      nameCol, { key: 'a', header: 'Allowed late days', render: (p, i) => (i % 3 ? 3 : 2) }, { key: 'g', header: 'Grace period', render: () => '15 mins' },
      { key: 'r', header: 'Deduction rate', render: (p, i) => ['Half day', '1x salary/hr', '₹200 fixed'][i % 3] }, { key: 't', header: 'Deduction type', render: (p, i) => ['Per instance', 'Hourly', 'Fixed'][i % 3] },
      { key: 'on', header: 'Policy active', render: (p, i) => <ToggleCell init={i % 5 !== 4} label="Policy active" /> }, { key: 'l', header: 'Late this month', render: (p, i) => i % 4 },
    ]} />;
  } else if (tab === 'Permissions') {
    content = <DataTable minWidth={1000} rows={people} cols={[
      nameCol, { key: 'dept', header: 'Department' },
      { key: 'role2', header: 'Role', width: 220, render: (p, i) => <RoleSelect init={['Employee', 'Branch Admin', 'Employee', 'Employee', 'Payroll Manager', 'Attendance Manager'][i % 6]} name={p.name} /> },
      { key: 'branch', header: 'Branch' }, { key: 'acc', header: 'Data access', render: (p, i) => ['Self only', 'All staff', 'Team'][i % 3] },
      { key: 'ap', header: 'Can approve', render: (p, i) => <ToggleCell init={i % 3 === 1} label="Can approve" /> },
    ]} />;
  } else {
    content = <DataTable selectable selected={sel} onSelect={setSel} minWidth={1000} rows={people} cols={[
      nameCol, { key: 'dept', header: 'Department' }, { key: 'manager', header: 'Reporting manager' },
      { key: 'flow', header: 'Approval flow', render: (p, i) => (i % 5 === 3 ? <span className="flex items-center gap-1 font-semibold text-red-600"><AlertCircle className="h-3.5 w-3.5" />No flow assigned</span> : <b className="text-ink">{i % 2 ? '1-level: Manager' : '2-level: Manager → HR'}</b>) },
      { key: 'sla', header: 'SLA', render: () => '24 hrs' }, { key: 'esc', header: 'Escalation', render: (p, i) => (i % 2 ? '-' : <Badge tone="info">Auto-escalate</Badge>) },
    ]} />;
  }

  const subTabs: Record<string, string[]> = { 'Attendance Details': ['Work Timings', 'Attendance Modes', 'Automation Rules'], 'Leave Details': ['Leave Balance', 'Leave Policy'], 'Penalty & Overtime': ['Early Leaving Policy', 'Late Coming Policy', 'Overtime Pay Policy'], 'Approval Flows': ['Leave Approval Flow', 'Reimbursement Approval Flow', 'Advance Approval Flow'] };
  const tabAction: Record<string, React.ReactNode> = {
    'Staff Verification': <><Button kind="secondary" icon={CheckI} onClick={() => { if (!sel.length) return toast.error('Select staff first'); sel.forEach((id) => s.updatePerson(id, { verify: 'Verified' })); toast.success('Marked as verified'); setSel([]); }}>Mark as verified</Button><Button icon={ShieldCheck} onClick={verifyStaff}>Verify via Budgetree API</Button></>,
    'Bank Details': <><Button kind="secondary" icon={CheckI} onClick={() => { if (!sel.length) return toast.error('Select staff first'); sel.forEach((id) => s.updatePerson(id, { bankStatus: 'Verified' })); toast.success('Marked as verified'); setSel([]); }}>Mark as verified</Button><Button icon={Landmark} onClick={verifyBank}>Penny-drop verify</Button></>,
    'Salary Details': <><Button kind="secondary" icon={Upload} onClick={() => setBulk(true)}>Import salary</Button><Button icon={Pencil} onClick={() => setSalaryFor(selected[0] || s.people[10])}>Update staff salary</Button></>,
    'Attendance Details': <Button icon={Clock} onClick={() => toast.success(`Work timings updated for ${sel.length || people.length} staff`)}>Update {sub['Attendance Details'].toLowerCase()}</Button>,
    'Leave Details': <><Button kind="secondary" icon={Upload} onClick={() => setBulk(true)}>Import balances</Button><Button onClick={() => toast.success('Leave policy assigned')}>Assign leave policy</Button></>,
    'Penalty & Overtime': <Button icon={Pencil} onClick={() => toast.success(`${sub['Penalty & Overtime']} updated`)}>Update {sub['Penalty & Overtime'].toLowerCase()}</Button>,
    'Permissions': <Button icon={Shield} onClick={() => useUI.getState().openUpgrade('Custom roles', 'Create roles like Payroll Manager with exactly the access they need.')}>Create custom role</Button>,
    'Approval Flows': <Button icon={Pencil} onClick={() => toast.success(`${sub['Approval Flows']} updated for ${sel.length || people.length} staff`)}>Update flow</Button>,
  };

  return (
    <div>
      <PageHeader title="My Team" sub="Manage staff records, verification, salary and policies" actions={<>
        <div className="relative">
          <Button kind="secondary" icon={Layers} onClick={() => setBulk(!bulk)}>Bulk actions</Button>
        </div>
        <Button kind="secondary" icon={Share2} onClick={() => setInvite(true)}>Invite staff</Button>
        <Button icon={Plus} onClick={() => setAdd(true)}>Add staff</Button>
      </>} />

      <AnimatePresence>
        {!s.autopay && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0, marginBottom: 0 }} className="relative mb-5 flex flex-wrap items-center gap-4 overflow-hidden rounded-2xl bg-brand p-5 text-white">
            <motion.div className="absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white/10" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 30, ease: 'linear' }} />
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15"><Zap className="h-6 w-6" /></span>
            <div className="relative flex-1"><div className="text-[17px] font-bold">Pay salaries in one click with Budgetree Payouts</div><div className="text-[13px] text-brand-100">Auto-credit to bank or UPI on payday, with UTR tracking for every transfer</div></div>
            <button onClick={autopay} className="relative h-10 rounded-[10px] bg-white px-5 text-[13px] font-bold text-brand-800 transition hover:-translate-y-0.5 hover:shadow-lg">Set up payouts</button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat i={0} label="Total staff" num={s.people.length} sub={`${s.people.filter((p) => p.status !== 'Inactive').length} active · ${s.people.filter((p) => p.status === 'Inactive').length} inactive`} icon={Users} />
        <Stat i={1} label="Verified staff" num={s.people.filter((p) => p.verify === 'Verified').length} sub={`${s.people.filter((p) => p.verify !== 'Verified').length} pending verification`} icon={ShieldCheck} tone="info" />
        <Stat i={2} label="Bank verified" num={s.people.filter((p) => p.bankStatus === 'Verified').length} sub={`${s.people.filter((p) => p.bankStatus !== 'Verified').length} accounts not verified`} subTone="text-amber-700 font-medium" icon={Landmark} tone="warn" />
        <Stat i={3} label="Joining this month" num={3} sub="1 joined today" icon={UserPlus} tone="vio" />
      </div>

      <PillTabs id="team-tabs" tabs={TABS} value={tab} onChange={setTab} />
      {subTabs[tab] && <div className="mt-4"><Chips items={subTabs[tab]} value={sub[tab]} onChange={(v) => setSub({ ...sub, [tab]: v })} /></div>}
      <div className="my-4 flex flex-wrap items-center gap-3">
        <SearchBox value={q} onChange={setQ} className="w-full sm:w-60" />
        <Select value={branch} onChange={setBranch} options={['All branches', 'Noida HQ', 'Bengaluru']} className="w-40" label="Branch" />
        <Select value={dept} onChange={setDept} options={['All departments', ...Array.from(new Set(s.people.map((p) => p.dept)))]} className="w-44" label="Department" />
        {sel.length > 0 && <Badge tone="info">{sel.length} selected</Badge>}
        <div className="flex-1" />
        {tabAction[tab]}
        <Button kind="secondary" icon={Download} onClick={() => downloadCSV(`staff-${tab.toLowerCase().replace(/\W+/g, '-')}`, [['ID', 'Name', 'Role', 'Department', 'Type', 'DOJ', 'Phone', 'Branch', 'CTC', 'Bank', 'Bank status', 'Verification'], ...people.map((p) => [p.id, p.name, p.role, p.dept, p.type, p.doj, p.phone, p.branch, p.ctc, p.bank, p.bankStatus, p.verify])])}>Export</Button>
      </div>
      <div>{content}</div>

      <AddStaff open={add} onClose={() => setAdd(false)} />
      <InviteStaff open={invite} onClose={() => setInvite(false)} />
      <BulkModal open={bulk} onClose={() => setBulk(false)} />
      <SalaryModal person={salaryFor} onClose={() => setSalaryFor(null)} />
    </div>
  );
}

function ToggleCell({ init, label }: { init: boolean; label: string }) {
  const [on, setOn] = useState(init);
  return <Toggle on={on} label={label} onChange={(v) => { setOn(v); toast.success(`${label}: ${v ? 'on' : 'off'}`); }} />;
}
function RoleSelect({ init, name }: { init: string; name: string }) {
  const [v, setV] = useState(init);
  return <Select value={v} label="Role" onChange={(x) => { setV(x); toast.success(`${name} is now ${x}`); }} options={['Employee', 'Reporting Manager', 'Branch Admin', 'Attendance Manager', 'Payroll Manager', 'Admin']} />;
}

function AddStaff({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useApp();
  const { openPayment } = useUI();
  const [mode, setMode] = useState<'phone' | 'form'>('phone');
  const [phone, setPhone] = useState('');
  const [f, setF] = useState({ name: '', role: '', dept: 'Engineering', branch: 'Noida HQ', type: 'Full Time', doj: '2026-12-07', ctc: '', email: '', manager: 'Arjun Mehta', shift: 'General 09:30 - 18:30' });
  const [invite, setInvite] = useState(true);
  const [err, setErr] = useState<Record<string, string>>({});
  useEffect(() => { if (open) { setMode('phone'); setPhone(''); setErr({}); setF((x) => ({ ...x, name: '', role: '', ctc: '', email: '' })); } }, [open]);
  const nextId = 'BT-' + (115 + s.people.length - 14);
  const save = (verified: boolean) => {
    const e = check({ ...f, phone }, { name: V.name, role: V.text('Job title'), phone: V.mobile, email: V.emailOpt, ctc: V.ctcOpt, doj: V.date('Date of joining') }) as Record<string, string>;
    if (!e.phone && s.people.some((p) => p.phone.replace(/\D/g, '').endsWith(phone))) e.phone = 'A staff member with this mobile already exists';
    if (!e.email && f.email && s.people.some((p) => p.email.toLowerCase() === f.email.toLowerCase())) e.email = 'This email is already in use';
    setErr(e);
    if (Object.keys(e).length) return toast.error('Please fix the highlighted fields');
    const d = f.doj.split('-').reverse().join('/');
    s.addPerson({
      id: nextId, name: f.name, role: f.role, dept: f.dept, type: f.type, doj: d, phone: '+91 ' + (phone || '98765 43210'), email: f.email || f.name.split(' ')[0].toLowerCase() + '@budgetree.in',
      branch: f.branch, ctc: Number(f.ctc) || 0, days: 30, bank: '-', acct: '-', ifsc: '-', bankStatus: 'Not verified', verify: verified ? 'Verified' : 'Not started', manager: f.manager, shift: f.shift,
      mode: 'Face + GPS', status: f.type === 'Full Time' ? 'Active' : 'Probation', dob: '-', gender: '-', blood: '-',
    });
    toast.success(`${f.name} added as ${nextId}`, { description: invite ? 'App invite sent on WhatsApp & SMS' : undefined });
    onClose();
  };
  const verifyAndAdd = () => {
    const pe = V.mobile(phone);
    setErr(pe ? { phone: pe } : {});
    if (pe) return;
    if (s.people.some((p) => p.phone.replace(/\D/g, '').endsWith(phone))) return setErr({ phone: 'A staff member with this mobile already exists' });
    openPayment({
      title: 'Verify & add staff', subtitle: `+91 ${phone} · details fetched from Aadhaar-linked records`, amount: PRICES.addStaffVerified, purpose: 'Verify & add staff',
      lines: [{ label: 'Includes', value: 'Aadhaar, PAN & UAN lookup' }, { label: 'Auto-filled', value: 'Name, DOB, address' }],
      onSuccess: () => { setF((x) => ({ ...x, name: 'Ananya Singh', role: 'Marketing Executive', dept: 'Marketing', email: 'ananya@budgetree.in' })); setMode('form'); toast.success('Verified - details auto-filled'); },
    });
  };
  const u = (k: string) => (e: any) => setF({ ...f, [k]: e.target ? e.target.value : e });
  return (
    <Modal open={open} onClose={onClose} width={mode === 'phone' ? 480 : 680} title="Add a new staff member" sub={mode === 'phone' ? 'Verify mobile to auto-fill details, or enter manually' : `Employee ID ${nextId} will be assigned`}>
      {mode === 'phone' ? (
        <div className="p-6">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-100 text-brand-700"><UserPlus className="h-8 w-8" /></div>
          <Field label="Mobile number" req error={err.phone}>
            <div className="flex gap-2"><span className="flex h-10 items-center rounded-[10px] border border-line bg-soft px-3 text-[13px] font-semibold">+91</span><Input value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="98765 43210" inputMode="numeric" /></div>
          </Field>
          <Button className="mt-4 w-full" icon={ShieldCheck} onClick={verifyAndAdd}>Verify and add staff (₹{PRICES.addStaffVerified})</Button>
          <button onClick={() => setMode('form')} className="mt-4 w-full text-center text-[13px] font-semibold text-brand-700 hover:underline">or enter staff details manually</button>
        </div>
      ) : (
        <div className="p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" req error={err.name}><Input value={f.name} onChange={u('name')} placeholder="Full name" /></Field>
            <Field label="Mobile number" req error={err.phone}><Input value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="98765 43210" /></Field>
            <Field label="Job title" req error={err.role}><Input value={f.role} onChange={u('role')} placeholder="e.g. Marketing Executive" /></Field>
            <Field label="Department" req><Select value={f.dept} onChange={u('dept')} options={['Engineering', 'Product', 'Sales', 'Marketing', 'Operations', 'People', 'Finance', 'Quality', 'Legal', 'Admin']} /></Field>
            <Field label="Branch" req><Select value={f.branch} onChange={u('branch')} options={['Noida HQ', 'Bengaluru']} /></Field>
            <Field label="Reporting manager"><Select value={f.manager} onChange={u('manager')} options={s.people.map((p) => p.name)} /></Field>
            <Field label="Employee type" req><Select value={f.type} onChange={u('type')} options={['Full Time', 'Probation', 'Intern', 'Contract']} /></Field>
            <Field label="Date of joining" req error={err.doj}><Input type="date" value={f.doj} onChange={u('doj')} /></Field>
            <Field label="Monthly CTC (₹)" error={err.ctc}><Input value={f.ctc} onChange={(e) => setF({ ...f, ctc: e.target.value.replace(/\D/g, '') })} placeholder="48000" /></Field>
            <Field label="Shift"><Select value={f.shift} onChange={u('shift')} options={['General 09:30 - 18:30', 'Morning 08:00 - 17:00', 'Night 21:00 - 06:00', 'Field 10:00 - 19:00']} /></Field>
            <Field label="Official email" error={err.email}><Input value={f.email} onChange={u('email')} placeholder="name@budgetree.in" /></Field>
            <Field label="Salary template"><Select value="Standard (Basic 50%)" options={['Standard (Basic 50%)', 'Sales with incentives', 'Intern stipend']} /></Field>
          </div>
          <label className="mt-5 flex cursor-pointer items-center gap-3 rounded-xl bg-brand-50 p-4">
            <input type="checkbox" checked={invite} onChange={(e) => setInvite(e.target.checked)} className="h-4 w-4 accent-brand-700" />
            <div><div className="text-[13px] font-semibold">Send app invite on WhatsApp & SMS</div><div className="text-xs text-muted">Staff can mark attendance, apply leave and download payslips</div></div>
          </label>
          <div className="mt-5 flex justify-end gap-2.5"><Button kind="secondary" onClick={onClose}>Cancel</Button><Button icon={CheckI} onClick={() => save(f.name === 'Ananya Singh')}>Add staff</Button></div>
        </div>
      )}
    </Modal>
  );
}

function InviteStaff({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [nums, setNums] = useState('');
  const [approval, setApproval] = useState(true);
  const [nerr, setNerr] = useState('');
  const link = 'https://hr.budgetree.in/join/BT-2019-NOIDA';
  return (
    <Modal open={open} onClose={onClose} width={580} title="Invite staff to Budgetree HR" sub="Share a joining link - staff fill their own details for HR approval">
      <div className="space-y-5 p-6">
        <div className="flex items-center gap-2 rounded-xl border border-line bg-soft p-3">
          <span className="flex-1 truncate text-[13px] font-medium">{link}</span>
          <Button size="sm" kind="ghost" icon={Copy} onClick={() => { navigator.clipboard?.writeText(link); toast.success('Invite link copied'); }}>Copy link</Button>
        </div>
        <div className="grid grid-cols-4 gap-3">
          {[[MessageCircle, 'WhatsApp', `https://wa.me/?text=${encodeURIComponent('Join Budgetree HR: ' + link)}`], [Send, 'SMS', `sms:?body=${encodeURIComponent('Join Budgetree HR: ' + link)}`], [Mail, 'Email', `mailto:?subject=Join Budgetree HR&body=${encodeURIComponent(link)}`], [QrCode, 'QR code', '']].map(([I, l, h]) => {
            const Icon = I as any;
            return (
              <motion.a whileHover={{ y: -3 }} key={l as string} href={(h as string) || undefined} target="_blank" rel="noreferrer" onClick={() => !h && toast.success('QR code ready - show it at the reception')} className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-line p-4 text-xs font-semibold text-body transition hover:border-brand-300 hover:bg-brand-50">
                <Icon className="h-6 w-6 text-brand-700" />{l as string}
              </motion.a>
            );
          })}
        </div>
        <Field label="Or invite by mobile numbers" error={nerr} hint="Separate numbers with commas. Invites expire in 7 days."><Input value={nums} onChange={(e) => setNums(e.target.value)} placeholder="98100 22334, 98990 11223" /></Field>
        <div className="flex items-center justify-between"><span className="text-[13px] font-semibold">Approval required before staff joins</span><Toggle on={approval} onChange={setApproval} /></div>
        <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={onClose}>Cancel</Button>
          <Button icon={Send} onClick={() => { const list = nums.split(',').map((x) => x.trim()).filter(Boolean); if (!list.length) return setNerr('Add at least one mobile number'); const bad = list.filter((x) => V.mobile(x)); if (bad.length) return setNerr(`Invalid number${bad.length > 1 ? 's' : ''}: ${bad.join(', ')}`); setNerr(''); toast.success(`${list.length} invite${list.length > 1 ? 's' : ''} sent`); setNums(''); onClose(); }}>Send invites</Button></div>
      </div>
    </Modal>
  );
}

function BulkModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [file, setFile] = useState<string | null>(null);
  const [pct, setPct] = useState(0);
  useEffect(() => { if (!open) { setFile(null); setPct(0); } }, [open]);
  const start = (name: string) => { setFile(name); setPct(0); const t = setInterval(() => setPct((p) => { if (p >= 100) { clearInterval(t); return 100; } return p + 10; }), 120); };
  return (
    <Modal open={open} onClose={onClose} width={560} title="Bulk actions" sub="Add or update many staff at once using Excel">
      <div className="space-y-3 p-6">
        {[['Add staff in bulk (via Excel)', 'Download template, fill it and upload'], ['Update staff in bulk (via Excel)', 'Edit details for many staff at once'], ["Update staff's branches", 'Move staff across branches'], ["Update staff's departments", 'Reassign departments']].map(([t, d]) => (
          <div key={t} className="flex items-center gap-3 rounded-xl border border-line p-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-100 text-brand-700"><Layers className="h-4 w-4" /></span>
            <div className="flex-1"><div className="text-[13px] font-semibold">{t}</div><div className="text-xs text-muted">{d}</div></div>
            <Button size="sm" kind="secondary" icon={Download} onClick={() => downloadCSV('budgetree-staff-template', [['Full name', 'Mobile', 'Job title', 'Department', 'Branch', 'Employee type', 'Date of joining (DD/MM/YYYY)', 'Monthly CTC'], ['Ananya Singh', '9876543210', 'Marketing Executive', 'Marketing', 'Noida HQ', 'Full Time', '07/12/2026', '48000']])}>Template</Button>
          </div>
        ))}
        <label className={cn('flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition', file ? 'border-brand-500 bg-brand-50' : 'border-line hover:border-brand-300')}>
          <input type="file" accept=".csv,.xlsx,.xls" className="hidden" onChange={(e) => e.target.files?.[0] && start(e.target.files[0].name)} />
          <Upload className="h-8 w-8 text-brand-700" />
          <div className="mt-2 text-[13px] font-semibold">{file || 'Drop your Excel / CSV file here or click to browse'}</div>
          {file && <div className="mt-3 w-full max-w-xs"><Progress value={pct} /><div className="mt-1 text-xs text-muted">{pct < 100 ? `Validating rows… ${pct}%` : 'File validated - 0 errors'}</div></div>}
        </label>
        <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={onClose}>Close</Button><Button disabled={pct < 100} onClick={() => { toast.success('Bulk update applied'); onClose(); }}>Apply changes</Button></div>
      </div>
    </Modal>
  );
}

function SalaryModal({ person, onClose }: { person: Person | null; onClose: () => void }) {
  const s = useApp();
  const [ctc, setCtc] = useState('');
  useEffect(() => { if (person) setCtc(String(person.ctc || '')); }, [person]);
  const c = Number(ctc) || 0;
  return (
    <Modal open={!!person} onClose={onClose} width={560} title={`Update salary - ${person?.name}`} sub="Effective from December 2026 · Template: Standard (Basic 50%)">
      <div className="space-y-4 p-6">
        <Field label="Monthly CTC (₹)" req error={ctc ? V.ctc(ctc) : null}><Input value={ctc} onChange={(e) => setCtc(e.target.value.replace(/\D/g, '').slice(0, 8))} placeholder="e.g. 48000" /></Field>
        <div className="divide-y divide-line2 rounded-xl border border-line text-[13px]">
          {[['Basic (50%)', c * 0.5], ['HRA (50% of basic)', c * 0.25], ['Conveyance', c ? 1600 : 0], ['Medical', c ? 1250 : 0], ['Special allowance', c ? c * 0.25 - 2850 : 0], ['Employee PF', -Math.min(c * 0.5, 15000) * 0.12], ['Professional tax', c ? -200 : 0]].map(([a, b]) => (
            <div key={a as string} className="flex justify-between px-4 py-2.5"><span className="text-muted">{a}</span><span className={cn('font-semibold', (b as number) < 0 && 'text-red-600')}>{inr(Math.round(b as number))}</span></div>
          ))}
          <div className="flex justify-between bg-brand-50 px-4 py-3 font-bold text-brand-800"><span>Estimated in-hand</span><span>{inr(Math.round(c - Math.min(c * 0.5, 15000) * 0.12 - (c ? 200 : 0)))}</span></div>
        </div>
        <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={onClose}>Cancel</Button><Button disabled={!!V.ctc(ctc)} onClick={() => { if (V.ctc(ctc)) return; s.updatePerson(person!.id, { ctc: c }); toast.success(`Salary updated for ${person!.name}`); onClose(); }}>Save salary</Button></div>
      </div>
    </Modal>
  );
}

export default function TeamPage() {
  return <Suspense><TeamInner /></Suspense>;
}
