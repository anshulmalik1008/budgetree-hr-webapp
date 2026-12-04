'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Briefcase, Layers, LayoutGrid, FileText, User, Users, Pencil, UserMinus, Tag, Key, Clock, Activity, Camera, QrCode, Monitor, Fingerprint, ShieldCheck, Eye, AlertCircle, CalendarDays, Sliders, Gift, RefreshCw, Percent, IndianRupee, Zap, Wallet, Bell, Lock, Link2, LogOut, ChevronRight, Crown, Copy, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shell';
import { Button, Card, Toggle, Modal, Field, Input, Select, Badge, cn } from '@/components/ui';
import { useApp, useUI } from '@/lib/store';
import { usePremium } from '@/components/payments';

type Row = { i: any; t: string; d: string; key?: string; premium?: boolean; href?: string; act?: string; isNew?: boolean };

export default function Settings() {
  const s = useApp();
  const router = useRouter();
  const premium = usePremium();
  const { openPayment } = useUI();
  const [api, setApi] = useState(false);
  const [keyName, setKeyName] = useState('');
  const [keys, setKeys] = useState<{ name: string; key: string }[]>([]);
  const [feat, setFeat] = useState(false);
  const [featText, setFeatText] = useState('');
  const [salaryMonth, setSalaryMonth] = useState('30 day month');
  const [cycle, setCycle] = useState('1');

  const onToggle = (r: Row, v: boolean) => {
    if (r.premium && v && !premium(r.t, r.d)) return;
    s.toggle(r.key!, v);
    toast.success(`${r.t} ${v ? 'enabled' : 'disabled'}`);
  };
  const groups: [string, Row[]][] = [
    ['Company details', [{ i: Briefcase, t: 'Budgetree Technology Pvt. Ltd.', d: 'Edit company details, logo and GSTIN', href: '/hr/billing' }, { i: Layers, t: 'My branches', d: 'Noida HQ, Bengaluru', act: 'branches' }, { i: LayoutGrid, t: 'My departments', d: '10 departments', href: '/hr/directory?view=departments' }, { i: FileText, t: 'Company report', d: 'Reports for the whole company', href: '/hr/reports' }]],
    ['My team', [{ i: User, t: 'Admins', d: 'Add more admins to your company', href: '/hr/team?tab=Permissions' }, { i: Users, t: 'Employees & managers', d: 'Manage staff and reporting lines', href: '/hr/team' }, { i: Pencil, t: 'Custom fields', d: 'Asset, model, RAM and 4 more', act: 'fields' },
      { i: UserMinus, t: 'Inactive employees', d: `${s.people.filter((p) => p.status === 'Inactive').length} inactive`, href: '/hr/offboarding' }, { i: Tag, t: 'Auto-generate employee ID', d: 'Prefix BT- · next BT-115', key: 'autoEmpId' }, { i: Key, t: 'Custom roles', d: 'Payroll Manager, Attendance Manager', key: 'customRoles', premium: true }]],
    ['Attendance', [{ i: Clock, t: 'Shifts', d: '6 shifts', href: '/hr/shifts' }, { i: Activity, t: 'Breaks', d: 'Lunch, tea', href: '/hr/shifts' }, { i: Camera, t: 'AI face recognition', d: 'Verify face on punch in and out', key: 'faceRecognition' },
      { i: QrCode, t: 'QR codes', d: 'Attendance via office QR', key: 'qr', premium: true, isNew: true }, { i: Monitor, t: 'Attendance kiosk', d: 'Shared tablet at reception', key: 'kiosk', premium: true, isNew: true },
      { i: Fingerprint, t: 'Biometric', d: `${s.devices} devices`, href: '/hr/billing' }, { i: ShieldCheck, t: 'Device verification', d: 'Only approved devices can punch', key: 'deviceVerification' },
      { i: Eye, t: 'Liveness detection', d: 'Blocks photo and video spoofing', key: 'liveness', premium: true }, { i: AlertCircle, t: 'Block fake GPS', d: 'Stops mock location apps', key: 'fakeGps' }]],
    ['Leaves & holidays', [{ i: CalendarDays, t: 'Custom paid leaves', d: 'Casual, sick, privileged, comp off', href: '/hr/leave' }, { i: Sliders, t: 'Leave approval flow', d: '2-level: Manager → HR', href: '/hr/team?tab=Approval Flows' }, { i: Gift, t: 'Holiday list', d: '12 holidays in 2026', href: '/hr/holidays' }]],
    ['Salary', [{ i: CalendarDays, t: 'Salary month', d: salaryMonth, act: 'month' }, { i: RefreshCw, t: 'Attendance cycle', d: `${cycle}${cycle === '1' ? 'st' : 'th'} to end of month`, act: 'cycle' }, { i: FileText, t: 'Salary templates', d: 'Standard, Sales, Intern', act: 'templates' },
      { i: Percent, t: 'Incentive types', d: 'Sales target, Referral bonus', href: '/hr/payroll?tab=Incentives' }, { i: IndianRupee, t: 'Round off total salary', d: 'To nearest rupee', key: 'roundOff' }, { i: Zap, t: 'Auto-calculate TDS', d: 'From declared investments', key: 'autoTds' },
      { i: Wallet, t: 'Earned wage access', d: 'Up to 50% of earned salary', key: 'ewa', isNew: true }]],
    ['Alerts, security & integrations', [{ i: Bell, t: 'App notifications', d: 'Punches, requests and payroll alerts', key: 'notifications' }, { i: Lock, t: 'Two-factor login for admins', d: 'OTP on every new device', key: 'twoFactor' },
      { i: Key, t: 'API keys', d: 'Connect Budgetree HR with other tools', act: 'api' }, { i: Link2, t: 'Integrations', d: 'Tally, Google Workspace, Slack', act: 'integrations' }, { i: Eye, t: 'Support ticket visibility', d: 'Staff can see all company tickets', key: 'ticketVisibility' },
      { i: MessageSquare, t: 'Request a feature', d: 'Tell us what to build next', act: 'feature' }, { i: LogOut, t: 'Log out from all devices', d: 'Ends every active session', act: 'logout' }]],
  ];
  const onAct = (r: Row) => {
    if (r.href) return router.push(r.href);
    if (r.act === 'api') { if (premium('API keys', 'Create keys to connect Budgetree HR with your ERP, Tally or custom tools.')) setApi(true); return; }
    if (r.act === 'feature') return setFeat(true);
    if (r.act === 'logout') return window.confirm('Log out from all devices?') && toast.success('Logged out from 3 other devices');
    if (r.act === 'month') { const n = salaryMonth === '30 day month' ? 'Calendar month' : salaryMonth === 'Calendar month' ? '26 day month' : '30 day month'; setSalaryMonth(n); return toast.success(`Salary month: ${n}`); }
    if (r.act === 'cycle') { const n = cycle === '1' ? '26' : '1'; setCycle(n); return toast.success(`Attendance cycle starts on day ${n}`); }
    if (r.act === 'integrations') return openPayment({ title: 'Connect Tally integration', subtitle: 'Sync payroll journals to Tally every month', amount: 2999, purpose: 'Tally integration - annual', source: 'either', lines: [{ label: 'Billing', value: 'Yearly' }, { label: 'Setup', value: 'Free, guided by our team' }], onSuccess: () => toast.success('Tally integration activated') });
    toast.success(`${r.t} opened`);
  };
  const half = Math.ceil(groups.length / 2);
  return (
    <div>
      <PageHeader title="Settings" sub="Company, team, attendance, payroll and security settings" actions={<><Badge tone={s.plan.name === 'Growth' ? 'neu' : 'warn'}>{s.plan.name} plan</Badge><Button kind="secondary" icon={MessageSquare} onClick={() => setFeat(true)}>Request a feature</Button></>} />
      <div className="grid gap-5 xl:grid-cols-2">
        {[groups.slice(0, half), groups.slice(half)].map((col, ci) => (
          <div key={ci} className="space-y-5">
            {col.map(([title, rows], gi) => (
              <Card key={title} title={title} delay={(ci + gi) * 0.05} pad={false} className="overflow-hidden">
                <div className="divide-y divide-line2">
                  {rows.map((r) => (
                    <motion.div key={r.t} whileHover={{ backgroundColor: '#F7FAF8' }} onClick={() => !r.key && onAct(r)} className={cn('flex items-center gap-3.5 px-5 py-3.5', !r.key && 'cursor-pointer')}>
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-brand-100 text-brand-700"><r.i className="h-[18px] w-[18px]" /></span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-[14px] font-semibold">{r.t}{r.isNew && <Badge tone="info">New</Badge>}{r.premium && s.plan.name === 'Growth' && <Crown className="h-3.5 w-3.5 text-amber-500" />}</div>
                        <div className="truncate text-xs text-muted">{r.d}</div>
                      </div>
                      {r.key ? <Toggle on={!!s.settings[r.key]} label={r.t} onChange={(v) => onToggle(r, v)} /> : <ChevronRight className="h-4 w-4 text-muted" />}
                    </motion.div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        ))}
      </div>

      <Modal open={api} onClose={() => setApi(false)} width={520} title="API keys" sub="Keys give full read/write access - keep them secret">
        <div className="space-y-4 p-6">
          <div className="flex gap-2"><Input value={keyName} onChange={(e) => setKeyName(e.target.value.slice(0, 30))} placeholder="Key name, e.g. Tally sync" />
            <Button disabled={keyName.trim().length < 3} onClick={() => { const k = 'bt_live_' + Math.random().toString(36).slice(2, 14) + Math.random().toString(36).slice(2, 10); setKeys([{ name: keyName.trim(), key: k }, ...keys]); setKeyName(''); toast.success('API key created - copy it now, it will not be shown again'); }}>Create</Button></div>
          {keyName && keyName.trim().length < 3 && <div className="text-[11px] text-red-600">Name must be at least 3 characters</div>}
          {keys.length === 0 ? <div className="rounded-xl bg-soft p-6 text-center text-[13px] text-muted">No API keys yet</div> : keys.map((k) => (
            <div key={k.key} className="flex items-center gap-2 rounded-xl border border-line p-3"><Key className="h-4 w-4 text-brand-700" /><div className="min-w-0 flex-1"><div className="text-[13px] font-semibold">{k.name}</div><div className="truncate font-mono text-[11px] text-muted">{k.key}</div></div>
              <Button size="sm" kind="secondary" icon={Copy} onClick={() => { navigator.clipboard?.writeText(k.key); toast.success('Copied'); }}>Copy</Button></div>
          ))}
        </div>
      </Modal>
      <Modal open={feat} onClose={() => setFeat(false)} width={500} title="Request a feature" sub="Our product team reads every request">
        <div className="space-y-4 p-6">
          <Field label="What should we build?" req error={featText && featText.trim().length < 15 ? 'Describe it in at least 15 characters' : null}>
            <textarea value={featText} onChange={(e) => setFeatText(e.target.value.slice(0, 500))} rows={4} className="w-full rounded-[10px] border border-line p-3 text-[13px] outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100" placeholder="e.g. Auto-remind managers about pending approvals every evening" />
          </Field>
          <div className="text-right text-[11px] text-muted">{featText.length}/500</div>
          <div className="flex justify-end gap-2.5"><Button kind="secondary" onClick={() => setFeat(false)}>Cancel</Button><Button disabled={featText.trim().length < 15} onClick={() => { toast.success('Thanks! Request #FR-' + Math.floor(1000 + Math.random() * 9000) + ' submitted'); setFeatText(''); setFeat(false); }}>Submit</Button></div>
        </div>
      </Modal>
    </div>
  );
}
