'use client';
import { Glyph, Tile, MoodIcon, IconPick } from '@/components/glyph';
import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  FileBarChart, Wallet, Receipt, Building2, ArrowRightLeft, Landmark, Trophy, Undo2, Megaphone, ListOrdered, HeartPulse, Footprints, Gift, Lightbulb, RotateCcw,
  Users, KeyRound, LogOut, UserCog, Store, Palette, Rss, LayoutDashboard, Plug, ShieldCheck, Bot, Flag, Zap, MessageSquareText, Bell, ArrowUp, ArrowDown, Plus, Trash2, Search, Download, Share2, Clock,
} from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader, useBase } from '@/components/shell';
import { Button, Drawer, Field, Input, Select, Toggle, Chips, Check, Badge, Avatar, cn } from '@/components/ui';
import { useEngage, uid } from '@/lib/engage';
import { useApp } from '@/lib/store';
import { inr } from '@/lib/data';
import { downloadCSV } from '@/lib/download';
import { V } from '@/lib/validate';
import { FeedCard } from './feed';

type CardDef = { id: string; t: string; d: string; icon: any; href?: string; hrOnly?: boolean };
const SECTIONS: { sec: string; cards: CardDef[] }[] = [
  { sec: 'Reports', cards: [
    { id: 'r-recognition', t: 'Recognition report', d: "See who's giving and receiving recognition across teams.", icon: FileBarChart },
    { id: 'r-budget', t: 'Budget report', d: 'Track budget allocation, usage and remaining balances.', icon: FileBarChart },
    { id: 'r-redemption', t: 'Redemption report', d: 'What gets redeemed - how often, how much and what is trending.', icon: FileBarChart },
    { id: 'r-gift', t: 'Gift report', d: 'Gift activity across teams.', icon: FileBarChart },
    { id: 'r-perks', t: 'Perks store report', d: 'Perk and voucher purchases by employees.', icon: FileBarChart },
    { id: 'r-activity', t: 'Activity report', d: 'Logins, posts, comments and reactions by team.', icon: FileBarChart },
    { id: 'r-raw', t: 'Raw data', d: 'Export detailed recognition and reward data for analysis.', icon: FileBarChart },
    { id: 'r-org', t: 'My organization report', d: 'Overall adoption and insights for the platform.', icon: FileBarChart },
    { id: 'custom', t: 'Custom reports', d: 'Build, schedule and share tailored reports.', icon: Share2 },
  ] },
  { sec: 'Budgets & finance', cards: [
    { id: 'budgets', t: 'Manage budgets', d: 'Create, automate distribution and oversee reward budgets.', icon: Wallet, href: '/budgets' },
    { id: 'billing', t: 'Billing', d: 'Invoices, payments and billing details.', icon: Receipt, href: '/billing' },
    { id: 'business', t: 'Business information', d: 'Company, address and compliance details.', icon: Building2 },
    { id: 'conversion', t: 'Point currency conversion', d: 'Point value and cost-of-living factors by location.', icon: ArrowRightLeft },
    { id: 'wallets', t: 'Redemption wallets', d: 'Wallet balances and statements across all redemption wallets.', icon: Landmark },
  ] },
  { sec: 'Programs', cards: [
    { id: 'awards', t: 'Awards & core values', d: 'Create and manage awards, point tiers and core values.', icon: Trophy },
    { id: 'revoke', t: 'Revoke awards', d: 'Withdraw or cancel previously sent awards.', icon: Undo2, href: '/recognition?tab=History' },
    { id: 'campaigns', t: 'Reward campaigns', d: 'Launch nomination campaigns with governance rules.', icon: Megaphone, href: '/recognition?tab=Nominations' },
    { id: 'leaderboards', t: 'Manage leaderboards', d: 'Set up and monitor performance leaderboards.', icon: ListOrdered, href: '/leaderboard' },
    { id: 'benefits', t: 'Employee benefits', d: 'Health, wellness and financial benefits in one place.', icon: HeartPulse, href: '/benefits', hrOnly: true },
    { id: 'fitness', t: 'Fitness challenges', d: 'Run step, run and wellness challenges.', icon: Footprints, href: '/challenges', hrOnly: true },
  ] },
  { sec: 'Gifts', cards: [
    { id: 'gifts', t: 'Manage gifts', d: 'Send, add, edit or delete gifts and gift programs.', icon: Gift, href: '/gifts?tab=Gift programs', hrOnly: true },
    { id: 'ideas', t: 'Occasion gift ideas', d: 'Ready-made ideas for every occasion.', icon: Lightbulb, href: '/gifts', hrOnly: true },
    { id: 'revokegifts', t: 'Revoke gifts', d: 'Withdraw or cancel previously sent gifts.', icon: RotateCcw, href: '/gifts', hrOnly: true },
  ] },
  { sec: 'Employees', cards: [
    { id: 'employees', t: 'Manage employees', d: 'Add, edit or remove employee accounts.', icon: Users, href: '/team', hrOnly: true },
    { id: 'access', t: 'Access controls', d: 'Define access roles and permissions.', icon: KeyRound },
    { id: 'exits', t: 'Manage exits', d: 'Transfer points or reassign nominations for leavers.', icon: LogOut },
    { id: 'delegate', t: 'Delegate accounts', d: 'Let someone act for an absent approver.', icon: UserCog },
  ] },
  { sec: 'Shop & platform', cards: [
    { id: 'shop', t: 'Manage shop', d: 'The rewards catalogue and categories employees see.', icon: Store },
    { id: 'branding', t: 'Branding', d: 'Colours, logo and theme for the portal and app.', icon: Palette },
    { id: 'feed', t: 'Feed and profile settings', d: 'Personalise what every employee sees on the feed.', icon: Rss },
    { id: 'homepage', t: 'Homepage editor', d: 'Order and show widgets on the employee home.', icon: LayoutDashboard },
    { id: 'notifications', t: 'Custom notifications', d: 'Channel, timing and content per notification.', icon: Bell },
  ] },
  { sec: 'Automation', cards: [
    { id: 'automations', t: 'Automations', d: 'Birthdays, anniversaries, top-ups and reminders run on their own.', icon: Zap },
    { id: 'templates', t: 'Message templates', d: 'Edit the wording of automatic messages.', icon: MessageSquareText },
  ] },
  { sec: 'Security & integrations', cards: [
    { id: 'integrations', t: 'Integrations', d: 'HRMS, collaboration, SSO, wellness and signage apps.', icon: Plug },
    { id: 'auth', t: 'User authentication', d: 'Login methods, captcha and single sign-on.', icon: ShieldCheck },
    { id: 'ai', t: 'AI permissions', d: 'Control AI features across the platform.', icon: Bot },
    { id: 'flagged', t: 'Flagged content', d: 'Review and act on reported content.', icon: Flag },
  ] },
];

function Hub({ portal, only }: { portal: 'hr' | 'mgmt'; only?: string }) {
  const base = useBase(); const router = useRouter(); const qs = useSearchParams();
  const e = useEngage(); const people = useApp((s) => s.people);
  const [open, setOpen] = useState<string | null>(null);
  const [q, setQ] = useState('');
  useEffect(() => { const o = qs.get('open'); if (o) setOpen(o); }, [qs]);
  const go = (c: CardDef) => {
    if (c.href && !(portal === 'mgmt' && c.hrOnly)) return router.push(base + c.href);
    if (c.id.startsWith('r-')) return report(c);
    setOpen(c.id);
  };
  const report = (c: CardDef) => {
    const recos = e.feed.filter((f) => f.kind === 'recognition');
    const map: Record<string, (string | number)[][]> = {
      'r-recognition': [['From', 'To', 'Award', 'Value', 'Points', 'Status', 'Time'], ...recos.map((f) => [f.by, (f.to || []).join('; '), f.award || '', f.value || '', f.points || 0, f.status || '', f.time])],
      'r-budget': [['Department', 'Allocated', 'Used', 'Remaining'], ...e.deptBudgets.map((d) => [d.dept, d.allocated, d.used, d.allocated - d.used]), [], ['Person', 'Giving budget'], ...Object.entries(e.budgets)],
      'r-redemption': [['Order', 'Employee', 'Item', 'Points', 'Status', 'Date'], ...e.orders.filter((o) => o.kind === 'redeem').map((o) => [o.id, o.by, o.item, o.pts, o.status, o.date])],
      'r-gift': [['Order', 'To', 'Gift', 'Amount', 'Status', 'Date'], ...e.orders.filter((o) => o.kind === 'gift').map((o) => [o.id, o.to || '', o.item, o.cash, o.status, o.date])],
      'r-perks': [['Benefit', 'Category', 'Enrolled'], ...e.benefits.map((b) => [b.name, b.cat, b.enrolled.length])],
      'r-activity': [['Employee', 'Posts', 'Likes given', 'Comments'], ...people.map((p) => [p.name, e.feed.filter((f) => f.by === p.name).length, e.feed.filter((f) => f.likes.includes(p.name)).length, e.feed.reduce((a, f) => a + f.comments.filter((x) => x.by === p.name).length, 0)])],
      'r-raw': [['Type', 'ID', 'By', 'Text', 'Likes', 'Comments'], ...e.feed.map((f) => [f.kind, f.id, f.by, f.text, f.likes.length, f.comments.length])],
      'r-org': [['Metric', 'Value'], ['Active employees', people.filter((p) => p.status !== 'Inactive').length], ['Recognitions', recos.length], ['Groups', e.groups.length], ['eNPS', 52], ['Adoption', '91%']],
    };
    downloadCSV(c.t.toLowerCase().replace(/\s+/g, '-'), map[c.id]);
  };
  const filtered = SECTIONS.filter((s) => !only || s.sec === only).map((s) => ({ ...s, cards: s.cards.filter((c) => (c.t + c.d).toLowerCase().includes(q.toLowerCase())) })).filter((s) => s.cards.length);
  const card = SECTIONS.flatMap((s) => s.cards).find((c) => c.id === open);
  return (
    <div>
      <PageHeader title={only || 'Admin hub'} sub={only ? 'Download standard reports or build, schedule and share your own' : 'Everything you can configure, in one place'} actions={<div className="relative"><Search className="absolute left-3 top-3 h-4 w-4 text-muted" /><Input value={q} onChange={(ev) => setQ(ev.target.value)} placeholder="Find a setting" className="w-64 pl-9" /></div>} />
      <div className="space-y-6">
        {filtered.map((s, si) => (
          <motion.section key={s.sec} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: si * 0.04 }} className="rounded-[28px] border border-line/80 bg-white p-5 shadow-card">
            <h2 className="mb-4 text-[15px] font-extrabold">{s.sec}</h2>
            <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
              {s.cards.map((c) => (
                <button key={c.id} onClick={() => go(c)} className="group flex items-start gap-3 rounded-2xl border border-line2 p-4 text-left transition hover:-translate-y-0.5 hover:border-brand-200 hover:bg-brand-50/40 hover:shadow-card">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-soft text-brand-700 transition group-hover:bg-white"><c.icon className="h-[18px] w-[18px]" /></span>
                  <span className="min-w-0"><span className="block text-[13px] font-bold text-ink">{c.t}</span><span className="mt-0.5 block text-xs text-muted">{c.d}</span></span>
                  {c.id.startsWith('r-') && <Download className="ml-auto h-4 w-4 shrink-0 text-muted opacity-0 transition group-hover:opacity-100" />}
                </button>
              ))}
            </div>
          </motion.section>
        ))}
      </div>
      <Drawer open={!!open} onClose={() => setOpen(null)} title={card?.t || ''} sub={card?.d} width={560}>
        <div className="p-6">{open && <Editor id={open} portal={portal} close={() => setOpen(null)} />}</div>
      </Drawer>
    </div>
  );
}

function Editor({ id, portal, close }: { id: string; portal: 'hr' | 'mgmt'; close: () => void }) {
  const e = useEngage(); const people = useApp((s) => s.people).filter((p) => p.status !== 'Inactive');
  const S = e.settings; const setS = (p: Partial<typeof S>) => e.set({ settings: { ...S, ...p } });
  const [f, setF] = useState<any>({}); const [err, setErr] = useState<Record<string, string>>({});
  useEffect(() => { setErr({}); setF({}); }, [id]);

  if (id === 'custom') {
    const ds = f.ds || 'Recognitions'; const COLS: Record<string, string[]> = { Recognitions: ['From', 'To', 'Award', 'Points', 'Status', 'Time'], Redemptions: ['Employee', 'Item', 'Points', 'Status', 'Date'], Employees: ['ID', 'Name', 'Department', 'Role', 'Status'], Budgets: ['Department', 'Allocated', 'Used'] };
    const cols: string[] = f.cols || COLS[ds];
    const build = () => {
      const rows = ds === 'Recognitions' ? e.feed.filter((x) => x.kind === 'recognition').map((x) => ({ From: x.by, To: (x.to || []).join('; '), Award: x.award, Points: x.points, Status: x.status, Time: x.time }))
        : ds === 'Redemptions' ? e.orders.map((o) => ({ Employee: o.by, Item: o.item, Points: o.pts, Status: o.status, Date: o.date }))
          : ds === 'Employees' ? people.map((p) => ({ ID: p.id, Name: p.name, Department: p.dept, Role: p.role, Status: p.status })) : e.deptBudgets.map((d) => ({ Department: d.dept, Allocated: d.allocated, Used: d.used }));
      return [cols, ...rows.map((r: any) => cols.map((c) => r[c] ?? ''))];
    };
    return (
      <div className="space-y-5">
        <Field label="Data set"><Chips items={Object.keys(COLS)} value={ds} onChange={(v) => setF({ ...f, ds: v, cols: COLS[v] })} /></Field>
        <Field label="Columns" error={err.cols}><div className="grid grid-cols-2 gap-2">{COLS[ds].map((c) => <label key={c} className="flex items-center gap-2 text-[13px]"><Check on={cols.includes(c)} onChange={(v) => setF({ ...f, cols: v ? [...cols, c] : cols.filter((x) => x !== c) })} />{c}</label>)}</div></Field>
        <Button icon={Download} onClick={() => { if (!cols.length) return setErr({ cols: 'Pick at least one column' }); downloadCSV(`custom-${ds.toLowerCase()}`, build()); }}>Download now</Button>
        <div className="rounded-2xl bg-soft p-4"><div className="mb-3 flex items-center gap-2 text-[13px] font-bold"><Clock className="h-4 w-4" />Schedule and share</div>
          <div className="space-y-3"><Field label="Send to" error={err.to} hint="Comma separated, up to 5"><Input value={f.to || ''} onChange={(ev) => setF({ ...f, to: ev.target.value })} placeholder="ceo@budgetree.in, finance@budgetree.in" /></Field>
            <Field label="Frequency"><Chips items={['Weekly', 'Monthly', 'Quarterly']} value={f.freq || 'Monthly'} onChange={(v) => setF({ ...f, freq: v })} /></Field>
            <Button kind="secondary" icon={Share2} onClick={() => { const l = (f.to || '').split(',').map((x: string) => x.trim()).filter(Boolean); if (!l.length) return setErr({ to: 'Add at least one email' }); const bad = l.find((x: string) => V.email(x)); if (bad) return setErr({ to: `Invalid email: ${bad}` }); if (l.length > 5) return setErr({ to: 'Maximum 5 recipients' }); setErr({}); toast.success(`${ds} report scheduled ${(f.freq || 'Monthly').toLowerCase()}`, { description: `Shared with ${l.length} people` }); close(); }}>Schedule</Button></div></div>
      </div>
    );
  }
  if (id === 'business') {
    const v = { name: S.companyName, gstin: '09AAKCB1234M1Z5', pan: 'AAKCB1234M', cin: 'U72900UP2019PTC123456', addr: 'Plot 12, Sector Knowledge Park II', city: 'Greater Noida', pin: '201310', ...f };
    const save = () => {
      const x: Record<string, string> = {};
      if (v.name.trim().length < 3) x.name = 'Legal name is required';
      if (!/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(v.gstin.toUpperCase())) x.gstin = 'Enter a valid 15-character GSTIN';
      else if (v.gstin.toUpperCase().slice(2, 12) !== v.pan.toUpperCase()) x.gstin = 'GSTIN must contain the company PAN';
      if (V.pan(v.pan.toUpperCase())) x.pan = V.pan(v.pan.toUpperCase())!;
      if (!/^[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/.test(v.cin.toUpperCase())) x.cin = 'Enter a valid 21-character CIN';
      if (v.addr.trim().length < 8) x.addr = 'Address is required';
      if (!/^[1-9]\d{5}$/.test(v.pin)) x.pin = 'Enter a valid 6-digit PIN code';
      setErr(x); if (Object.keys(x).length) return;
      setS({ companyName: v.name.trim() }); toast.success('Business information saved'); close();
    };
    return (<div className="space-y-4">{[['name', 'Legal name'], ['gstin', 'GSTIN'], ['pan', 'Company PAN'], ['cin', 'CIN'], ['addr', 'Registered address'], ['city', 'City'], ['pin', 'PIN code']].map(([k, l]) => <Field key={k} label={l} req error={err[k]}><Input value={v[k]} onChange={(ev) => setF({ ...v, [k]: ['gstin', 'pan', 'cin'].includes(k) ? ev.target.value.toUpperCase().slice(0, k === 'cin' ? 21 : k === 'gstin' ? 15 : 10) : k === 'pin' ? ev.target.value.replace(/\D/g, '').slice(0, 6) : ev.target.value })} /></Field>)}<Button onClick={save}>Save</Button></div>);
  }
  if (id === 'conversion') return (<div className="space-y-4"><Field label="1 point equals (₹)"><Input value={String(f.pv ?? e.pointValue)} onChange={(ev) => setF({ ...f, pv: ev.target.value })} /></Field>{err.pv && <div className="text-xs font-semibold text-red-600">{err.pv}</div>}
    <div className="text-xs font-bold uppercase text-muted">Cost of living factor</div>{e.colFactors.map((c) => <div key={c.location} className="flex items-center gap-3 rounded-2xl bg-soft p-3 text-[13px]"><b className="flex-1">{c.location}</b><span className="text-muted">{c.currency}</span><span className="font-bold">× {c.factor}</span></div>)}
    <Button onClick={() => { const n = Number(f.pv ?? e.pointValue); if (!n || n < 0.01 || n > 10) return setErr({ pv: 'Enter a value between 0.01 and 10' }); e.set({ pointValue: n }); toast.success(`1 point = ₹${n}`); close(); }}>Save</Button></div>);
  if (id === 'wallets') return (<div className="space-y-3">{e.wallets.map((w) => <div key={w.id} className="flex items-center gap-3 rounded-2xl border border-line p-4"><Landmark className="h-5 w-5 text-brand-700" /><div className="flex-1"><b className="text-[13px]">{w.name}</b><div className="text-xs text-muted">Owner {w.owner} · {w.criteria}</div></div><b>{inr(w.balance)}</b><Button size="sm" kind="secondary" icon={Download} onClick={() => downloadCSV(`statement-${w.id}`, [['Date', 'Description', 'Amount'], ['01 Dec 2026', 'Opening balance', w.balance]])}>Statement</Button></div>)}</div>);
  if (id === 'awards') {
    const a = f.edit;
    return (<div className="space-y-4">
      {e.awards.map((x) => <div key={x.id} className="flex items-center gap-3 rounded-2xl border border-line p-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-soft text-gold"><Glyph e={x.emoji} /></span><div className="flex-1"><b className="text-[13px]">{x.name}</b><div className="text-xs text-muted">{x.points} pts{x.approval ? ' · needs approval' : ''}</div></div><Toggle on={x.active} onChange={(v) => e.set({ awards: e.awards.map((y) => (y.id === x.id ? { ...y, active: v } : y)) })} /><Button size="sm" kind="secondary" onClick={() => setF({ ...f, edit: { ...x, points: String(x.points) } })}>Edit</Button></div>)}
      <Button size="sm" kind="ghost" icon={Plus} onClick={() => setF({ ...f, edit: { name: '', emoji: '⭐', points: '100', approval: false, active: true } })}>New award</Button>
      {a && <div className="space-y-3 rounded-2xl bg-soft p-4"><Field label="Award name" req error={err.name}><Input value={a.name} onChange={(ev) => setF({ ...f, edit: { ...a, name: ev.target.value.slice(0, 30) } })} /></Field>
        <Field label="Points" req error={err.points} hint="Tiers: 50 / 100 / 250 / 500 / 1000 or any value"><Input value={a.points} onChange={(ev) => setF({ ...f, edit: { ...a, points: ev.target.value.replace(/\D/g, '').slice(0, 5) } })} /></Field>
        <Field label="Badge"><IconPick items={['⭐', '🏆', '🚀', '💡', '🤝', '🦸', '🎯', '🔥']} value={a.emoji} onChange={(v) => setF({ ...f, edit: { ...a, emoji: v } })} /></Field>
        <label className="flex items-center gap-2 text-[13px]"><Check on={a.approval} onChange={(v) => setF({ ...f, edit: { ...a, approval: v } })} />Needs approval before going live</label>
        <Button onClick={() => { const x: Record<string, string> = {}; if (a.name.trim().length < 3) x.name = 'Name is required'; else if (e.awards.some((y) => y.id !== a.id && y.name.toLowerCase() === a.name.trim().toLowerCase())) x.name = 'Award already exists'; const p = Number(a.points); if (!p || p > 50000) x.points = 'Points must be 1 - 50,000'; setErr(x); if (Object.keys(x).length) return; const row = { ...a, name: a.name.trim(), points: p }; e.set({ awards: a.id ? e.awards.map((y) => (y.id === a.id ? row : y)) : [...e.awards, { ...row, id: uid('aw') }] }); toast.success('Award saved'); setF({ ...f, edit: null }); }}>Save award</Button></div>}
      <div className="pt-2 text-xs font-bold uppercase text-muted">Core values</div>
      <div className="flex flex-wrap gap-2">{e.coreValues.map((c) => <span key={c} className="flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-800">{c}<button aria-label={`Remove ${c}`} onClick={() => e.coreValues.length > 1 ? e.set({ coreValues: e.coreValues.filter((x) => x !== c) }) : toast.error('Keep at least one core value')}><Trash2 className="h-3 w-3" /></button></span>)}</div>
      <div className="flex gap-2"><Input value={f.cv || ''} onChange={(ev) => setF({ ...f, cv: ev.target.value.slice(0, 24) })} placeholder="New core value" /><Button onClick={() => { const v = (f.cv || '').trim(); if (v.length < 3) return setErr({ cv: 'At least 3 characters' }); if (e.coreValues.some((x) => x.toLowerCase() === v.toLowerCase())) return setErr({ cv: 'Already exists' }); e.set({ coreValues: [...e.coreValues, v] }); setF({ ...f, cv: '' }); setErr({}); }}>Add</Button></div>{err.cv && <div className="text-xs font-semibold text-red-600">{err.cv}</div>}
    </div>);
  }
  if (['benefits', 'fitness', 'gifts', 'ideas', 'revokegifts', 'employees'].includes(id)) return <div className="rounded-2xl bg-soft p-5 text-sm text-body">This area is run by the HR team. Ask Copilot or open Reports for a summary. <Badge tone="info" className="ml-1">HR managed</Badge></div>;
  if (id === 'access') {
    const MODS = ['People', 'Payroll', 'Engagement', 'Reports', 'Settings', 'Insights', 'Approvals', 'Budgets', 'Admin hub', 'Team', 'Self service'];
    return (<div className="space-y-4"><div className="overflow-x-auto rounded-2xl border border-line"><table className="w-full text-[12px]"><thead><tr className="bg-soft"><th className="p-2 text-left">Module</th>{Object.keys(S.roles).map((r) => <th key={r} className="p-2">{r}</th>)}</tr></thead>
      <tbody>{MODS.map((m) => <tr key={m} className="border-t border-line2"><td className="p-2 font-semibold">{m}</td>{Object.keys(S.roles).map((r) => <td key={r} className="p-2 text-center"><span className="inline-flex"><Check on={S.roles[r].includes(m)} onChange={(v) => setS({ roles: { ...S.roles, [r]: v ? [...S.roles[r], m] : S.roles[r].filter((x) => x !== m) } })} /></span></td>)}</tr>)}</tbody></table></div>
      <div className="flex gap-2"><Input value={f.role || ''} onChange={(ev) => setF({ ...f, role: ev.target.value.slice(0, 24) })} placeholder="New role, e.g. Payroll Manager" /><Button onClick={() => { const r = (f.role || '').trim(); if (r.length < 3) return setErr({ role: 'Role name is required' }); if (S.roles[r]) return setErr({ role: 'Role exists' }); setS({ roles: { ...S.roles, [r]: [] } }); setF({}); setErr({}); toast.success('Role added'); }}>Add role</Button></div>{err.role && <div className="text-xs font-semibold text-red-600">{err.role}</div>}</div>);
  }
  if (id === 'exits') {
    const v = { who: 'Tanya Bose', to: people[0].name, ...f };
    return (<div className="space-y-4"><Field label="Leaving employee"><Select value={v.who} onChange={(x) => setF({ ...v, who: x })} options={useApp.getState().people.filter((p) => p.status === 'Inactive' || p.type === 'Contract').map((p) => p.name)} /></Field>
      <div className="rounded-2xl bg-soft p-4 text-[13px]">Points balance: <b>{(e.points[v.who] || 0).toLocaleString('en-IN')}</b> · giving budget: <b>{(e.budgets[v.who] || 0).toLocaleString('en-IN')}</b> · open nominations: <b>{e.nominations.filter((n) => n.by === v.who).length}</b></div>
      <Field label="Transfer budget and nominations to"><Select value={v.to} onChange={(x) => setF({ ...v, to: x })} options={people.map((p) => p.name)} /></Field>
      <Field label="Unredeemed points"><Chips items={['Pay out in F&F', 'Let them redeem for 30 days', 'Forfeit']} value={v.pts || 'Pay out in F&F'} onChange={(x) => setF({ ...v, pts: x })} /></Field>
      <Button onClick={() => { if (v.who === v.to) return toast.error('Pick a different person'); e.set({ budgets: { ...e.budgets, [v.to]: (e.budgets[v.to] || 0) + (e.budgets[v.who] || 0), [v.who]: 0 }, nominations: e.nominations.map((n) => (n.by === v.who ? { ...n, by: v.to } : n)) }); toast.success(`Transferred to ${v.to}`, { description: `Points: ${(v.pts || 'Pay out in F&F').toLowerCase()}` }); close(); }}>Transfer</Button></div>);
  }
  if (id === 'delegate') return (<div className="space-y-4">{S.delegates.map((d, i) => <div key={i} className="flex items-center gap-2 rounded-2xl border border-line p-3 text-[13px]"><Avatar name={d.from} size={26} /><b>{d.from}</b>→<Avatar name={d.to} size={26} /><b>{d.to}</b><span className="ml-auto text-xs text-muted">till {d.till}</span><button aria-label="Remove" onClick={() => setS({ delegates: S.delegates.filter((_, k) => k !== i) })}><Trash2 className="h-4 w-4 text-red-400" /></button></div>)}
    <div className="grid gap-3 rounded-2xl bg-soft p-4 sm:grid-cols-2"><Field label="Absent approver"><Select value={f.from || people[0].name} onChange={(v) => setF({ ...f, from: v })} options={people.map((p) => p.name)} /></Field><Field label="Delegate to"><Select value={f.to || people[1].name} onChange={(v) => setF({ ...f, to: v })} options={people.map((p) => p.name)} /></Field>
      <Field label="Until" req error={err.till}><Input type="date" min="2026-12-05" value={f.till || ''} onChange={(ev) => setF({ ...f, till: ev.target.value })} /></Field>
      <div className="flex items-end"><Button onClick={() => { const from = f.from || people[0].name, to = f.to || people[1].name; if (from === to) return setErr({ till: 'Pick two different people' }); if (!f.till || new Date(f.till) <= new Date('2026-12-04')) return setErr({ till: 'Pick a future date' }); setS({ delegates: [...S.delegates, { from, to, till: new Date(f.till).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) }] }); setErr({}); setF({}); toast.success('Delegation added'); }}>Add</Button></div></div></div>);
  if (id === 'shop') { const cats = Array.from(new Set(e.catalog.map((c) => c.cat))); return (<div className="space-y-3">{cats.map((c) => { const items = e.catalog.filter((x) => x.cat === c); const on = items.some((x) => x.enabled); return <div key={c} className="flex items-center gap-3 rounded-2xl border border-line p-3"><Store className="h-4 w-4 text-brand-700" /><div className="flex-1"><b className="text-[13px]">{c}</b><div className="text-xs text-muted">{items.filter((x) => x.enabled).length} of {items.length} items visible</div></div><Toggle on={on} onChange={(v) => { e.set({ catalog: e.catalog.map((x) => (x.cat === c ? { ...x, enabled: v } : x)) }); toast.success(`${c} ${v ? 'shown' : 'hidden'} in the shop`); }} /></div>; })}{portal === 'hr' && <div className="text-xs text-muted">Edit individual items in Shop & gifts → Manage shop.</div>}</div>); }
  if (id === 'branding') {
    const v = { color: S.brandColor, logo: S.logoText, ...f };
    return (<div className="space-y-4"><Field label="Product name" req error={err.logo}><Input value={v.logo} onChange={(ev) => setF({ ...v, logo: ev.target.value.slice(0, 24) })} /></Field>
      <Field label="Brand colour" error={err.color}><div className="flex flex-wrap items-center gap-2">{['#047857', '#0F766E', '#1D4ED8', '#64748B', '#BE123C', '#C2410C', '#111827'].map((c) => <button key={c} aria-label={c} onClick={() => setF({ ...v, color: c })} className={cn('h-9 w-9 rounded-xl ring-offset-2', v.color === c && 'ring-2 ring-ink')} style={{ background: c }} />)}<Input value={v.color} onChange={(ev) => setF({ ...v, color: ev.target.value.slice(0, 7) })} className="w-28" /></div></Field>
      <div className="overflow-hidden rounded-2xl border border-line"><div className="flex items-center gap-2 p-3 text-white" style={{ background: v.color }}><div className="h-6 w-6 rounded-lg bg-white/20" /><b className="text-sm">{v.logo || 'Preview'}</b></div><div className="p-4 text-xs text-muted">Live preview of the app header and buttons<div className="mt-2 inline-block rounded-full px-4 py-2 text-xs font-bold text-white" style={{ background: v.color }}>Recognize</div></div></div>
      <Button onClick={() => { const x: Record<string, string> = {}; if (v.logo.trim().length < 2) x.logo = 'Name is required'; if (!/^#[0-9a-fA-F]{6}$/.test(v.color)) x.color = 'Use a hex colour like #047857'; setErr(x); if (Object.keys(x).length) return; setS({ brandColor: v.color, logoText: v.logo.trim() }); toast.success('Branding updated'); close(); }}>Save branding</Button></div>);
  }
  if (id === 'feed') { const labels: Record<string, string> = { comments: 'Allow comments', reactions: 'Allow reactions', media: 'Allow photo posts', polls: 'Allow polls', classifieds: 'Allow classifieds', birthdaysOnFeed: 'Post birthdays on the feed', profileDob: 'Show date of birth on profiles' }; return (<div className="divide-y divide-line2">{Object.entries(S.feed).map(([k, v]) => <div key={k} className="flex items-center justify-between py-3 text-[13px] font-semibold">{labels[k] || k}<Toggle on={v} onChange={(x) => { setS({ feed: { ...S.feed, [k]: x } }); toast.success('Saved'); }} /></div>)}</div>); }
  if (id === 'homepage') return (<div className="space-y-2"><div className="mb-2 text-xs text-muted">This is the order employees see on the app home. Changes apply instantly.</div>{S.home.map((w, i) => <motion.div layout key={w} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3"><span className="w-5 text-xs font-bold text-muted">{i + 1}</span><b className="flex-1 text-[13px]">{w}</b>
    <button aria-label="Move up" disabled={i === 0} onClick={() => { const h = [...S.home]; [h[i - 1], h[i]] = [h[i], h[i - 1]]; setS({ home: h }); }} className="rounded-lg p-1.5 hover:bg-soft disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
    <button aria-label="Move down" disabled={i === S.home.length - 1} onClick={() => { const h = [...S.home]; [h[i + 1], h[i]] = [h[i], h[i + 1]]; setS({ home: h }); }} className="rounded-lg p-1.5 hover:bg-soft disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
    <Toggle on={S.homeOn[w]} onChange={(v) => setS({ homeOn: { ...S.homeOn, [w]: v } })} /></motion.div>)}</div>);
  if (id === 'notifications') return (<div className="overflow-x-auto rounded-2xl border border-line"><table className="w-full text-[12px]"><thead><tr className="bg-soft"><th className="p-2 text-left">Event</th>{['App', 'Email', 'WhatsApp', 'Slack'].map((c) => <th key={c} className="p-2">{c}</th>)}<th className="p-2">Timing</th></tr></thead><tbody>{e.notifConfig.map((n, i) => <tr key={n.event} className="border-t border-line2"><td className="p-2 font-semibold">{n.event}</td>{(['app', 'email', 'whatsapp', 'slack'] as const).map((c) => <td key={c} className="p-2 text-center"><span className="inline-flex"><Check on={n[c]} onChange={(v) => e.set({ notifConfig: e.notifConfig.map((x, k) => (k === i ? { ...x, [c]: v } : x)) })} /></span></td>)}<td className="p-2"><select aria-label="Timing" value={n.timing} onChange={(ev) => e.set({ notifConfig: e.notifConfig.map((x, k) => (k === i ? { ...x, timing: ev.target.value } : x)) })} className="rounded-lg border border-line bg-white px-1.5 py-1">{['Instant', '9:00 AM', 'Daily digest', '7 days before'].map((t) => <option key={t}>{t}</option>)}</select></td></tr>)}</tbody></table></div>);
  if (id === 'automations') return (<div className="space-y-3">{e.automations.map((a) => <div key={a.id} className={cn('rounded-2xl border p-4', a.on ? 'border-brand-200 bg-brand-50/40' : 'border-line')}><div className="flex items-start gap-3"><Zap className={cn('mt-0.5 h-4 w-4', a.on ? 'text-brand-700' : 'text-muted')} /><div className="flex-1"><b className="text-[13px]">{a.name}</b><div className="text-xs text-muted">When: {a.trigger}</div><div className="text-xs text-body">Then: {a.action}</div></div><Toggle on={a.on} onChange={(v) => { e.set({ automations: e.automations.map((x) => (x.id === a.id ? { ...x, on: v } : x)) }); toast.success(v ? 'Automation on' : 'Automation paused'); }} /></div>
    {a.value > 0 && <div className="mt-3 flex items-center gap-2 pl-7 text-xs"><span className="text-muted">Value</span><Input className="h-8 w-28" value={String(a.value)} onChange={(ev) => { const n = Number(ev.target.value.replace(/\D/g, '').slice(0, 6)); e.set({ automations: e.automations.map((x) => (x.id === a.id ? { ...x, value: n } : x)) }); }} /></div>}</div>)}</div>);
  if (id === 'templates') return (<div className="space-y-4">{e.templates.map((t, i) => <Field key={t.id} label={t.name} error={err[t.id]} hint="Placeholders: {name} {company} {years} {month} {buddy}"><textarea rows={3} value={t.body} onChange={(ev) => { const body = ev.target.value.slice(0, 300); e.set({ templates: e.templates.map((x, k) => (k === i ? { ...x, body } : x)) }); setErr({ ...err, [t.id]: body.includes('{name}') ? '' : 'Template must include {name}' }); }} className="w-full rounded-xl border border-line p-3 text-[13px] outline-none focus:border-brand-500" /></Field>)}</div>);
  if (id === 'integrations') {
    const G: [string, string[]][] = [['HRMS', ['Darwinbox', 'Zoho People', 'Keka', 'SAP SuccessFactors', 'Workday']], ['Collaboration', ['Slack', 'Microsoft Teams', 'Google Chat', 'Google Workspace']], ['Single sign-on', ['Okta', 'Azure AD', 'Google', 'SAML 2.0']], ['Accounting', ['Tally', 'Zoho Books']], ['Wellness', ['Google Fit', 'Apple Health', 'Strava']], ['TV & signage', ['ScreenCloud', 'Yodeck']]];
    return (<div className="space-y-5">{G.map(([g, list]) => <div key={g}><div className="mb-2 text-xs font-bold uppercase text-muted">{g}</div><div className="grid gap-2 sm:grid-cols-2">{list.map((n) => { const on = S.integrations.includes(n); return <div key={n} className="flex items-center gap-3 rounded-2xl border border-line p-3"><span className="flex h-8 w-8 items-center justify-center rounded-xl bg-soft text-xs font-extrabold">{n.slice(0, 2)}</span><span className="flex-1 text-[13px] font-semibold">{n}</span><Toggle on={on} onChange={(v) => { setS({ integrations: v ? [...S.integrations, n] : S.integrations.filter((x) => x !== n) }); toast.success(v ? `${n} connected` : `${n} disconnected`); }} /></div>; })}</div></div>)}</div>);
  }
  if (id === 'auth') { const a = S.auth; return (<div className="space-y-1 divide-y divide-line2">{[['emailOtp', 'Work email + OTP'], ['mobileOtp', 'Mobile OTP for the app'], ['captcha', 'Captcha on login'], ['sso', 'Single sign-on (SSO)']].map(([k, l]) => <div key={k} className="flex items-center justify-between py-3 text-[13px] font-semibold">{l}<Toggle on={(a as any)[k]} onChange={(v) => { if (k === 'emailOtp' && !v && !a.sso) return toast.error('Keep at least one admin login method on'); setS({ auth: { ...a, [k]: v } }); toast.success('Saved'); }} /></div>)}
    <div className="flex items-center justify-between py-3 text-[13px] font-semibold">Session timeout (hours)<Input className="h-9 w-20" value={String(a.sessionHours)} onChange={(ev) => { const n = Number(ev.target.value.replace(/\D/g, '')); if (n >= 1 && n <= 24) setS({ auth: { ...a, sessionHours: n } }); }} /></div>
    <div className="pt-3 text-xs text-muted">Allowed login domain: <b>budgetree.in</b>. Personal email domains are always blocked.</div></div>); }
  if (id === 'ai') { const labels: Record<string, string> = { copilot: 'Copilot assistant', writingAssist: 'AI-written appreciation', sentiment: 'Mood sentiment themes', surveyInsights: 'Survey insights & action plans', moderation: 'Auto-flag harmful posts' }; return (<div className="divide-y divide-line2">{Object.entries(S.ai).map(([k, v]) => <div key={k} className="flex items-center justify-between py-3 text-[13px] font-semibold">{labels[k]}<Toggle on={v} onChange={(x) => { setS({ ai: { ...S.ai, [k]: x } }); toast.success('Saved'); }} /></div>)}</div>); }
  if (id === 'flagged') { const fl = e.feed.filter((x) => x.flagged); return (<div className="space-y-4">{!fl.length && <div className="rounded-2xl bg-soft p-5 text-sm text-muted">No flagged content</div>}{fl.map((x) => <div key={x.id} className="space-y-2"><FeedCard f={x} me="Admin" admin /><div className="flex justify-end gap-2"><Button size="sm" kind="secondary" onClick={() => { e.set({ feed: e.feed.map((y) => (y.id === x.id ? { ...y, flagged: false } : y)) }); toast.success('Kept'); }}>Keep</Button><Button size="sm" kind="danger" onClick={() => { e.set({ feed: e.feed.filter((y) => y.id !== x.id) }); toast.success('Removed'); }}>Remove</Button></div></div>)}</div>); }
  return <div className="text-sm text-muted">Nothing to configure here.</div>;
}

export function AdminHub({ portal, only }: { portal: 'hr' | 'mgmt'; only?: string }) { return <Suspense><Hub portal={portal} only={only} /></Suspense>; }
