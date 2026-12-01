'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, Wallet, CalendarDays, Gift, UserPlus, CreditCard, ShieldCheck, FileText, AlertCircle, Download } from 'lucide-react';
import { PageHeader } from '@/components/shell';
import { Card, Chips, Select, Button, cn } from '@/components/ui';
import { useApp } from '@/lib/store';
import { inr } from '@/lib/data';
import { downloadCSV } from '@/lib/download';

const BASE = [
  ['Attendance', Clock, 'ok', 'Nisha Kapoor punched in', 'Noida HQ · Face verified', '09:10 AM'],
  ['Leave', CalendarDays, 'vio', 'Sara Khan applied for casual leave', '03 - 04 Dec · 2 days', '08:40 AM'],
  ['Rewards', Gift, 'warn', 'Rohan Gupta received 500 reward points', 'Top performer - November sales', '08:30 AM'],
  ['People', UserPlus, 'ok', 'Ananya Singh accepted the offer', 'Joins 07 Dec as Marketing Executive', 'Yesterday'],
  ['Payroll', CreditCard, 'warn', 'Riya Sen submitted a reimbursement claim', '₹873 · Client meeting', 'Yesterday'],
  ['People', ShieldCheck, 'info', 'Penny-drop passed for Kabir Sethi', 'HDFC Bank ••••4021', 'Yesterday'],
  ['Payroll', FileText, 'ok', '10 payslips shared on WhatsApp', 'October 2026', '30 Nov'],
  ['Attendance', AlertCircle, 'bad', 'Dev Sharma marked absent', 'No punch in by 11:00 AM', '30 Nov'],
] as const;
const TONE: Record<string, string> = { ok: 'bg-brand-100 text-brand-700', vio: 'bg-violet-50 text-violet-700', warn: 'bg-amber-50 text-amber-700', info: 'bg-blue-50 text-blue-700', bad: 'bg-red-50 text-red-600' };

export default function ActivityFeed() {
  const txns = useApp((s) => s.txns);
  const [f, setF] = useState('All');
  const live = txns.slice(0, 4).map((t) => ['Payroll', Wallet, 'info', t.title, `${t.amount > 0 ? '+' : '-'}${inr(Math.abs(t.amount))} · ${t.method}`, t.date] as const);
  const items = [...live, ...BASE].filter((x) => f === 'All' || x[0] === f);
  return (
    <div>
      <PageHeader title="Activity Feed" sub="Everything happening across Budgetree HR" actions={<Button kind="secondary" icon={Download} onClick={() => downloadCSV('activity', items.map((i) => [i[0], i[3], i[4], i[5]]))}>Export</Button>} />
      <div className="mb-5 flex flex-wrap items-center gap-3"><Chips items={['All', 'Attendance', 'Leave', 'Payroll', 'People', 'Rewards']} value={f} onChange={setF} /><div className="flex-1" /><Select value="Today" options={['Today', 'Last 7 days', 'This month']} className="w-40" label="Period" /></div>
      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <Card>
          <div className="relative">
            <div className="absolute bottom-4 left-[19px] top-4 w-0.5 bg-line2" />
            {items.map((it, i) => {
              const Icon = it[1] as any;
              return (
                <motion.div key={i + it[3]} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }} className="relative flex gap-4 py-3">
                  <span className={cn('relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ring-4 ring-white', TONE[it[2]])}><Icon className="h-[18px] w-[18px]" /></span>
                  <div className="min-w-0 flex-1"><div className="text-[13px] font-semibold">{it[3]}</div><div className="text-xs text-muted">{it[4]}</div></div>
                  <span className="whitespace-nowrap text-[11px] font-medium text-muted">{it[5]}</span>
                </motion.div>
              );
            })}
          </div>
        </Card>
        <Card title="Today in numbers" delay={0.05}>
          {[['Punches recorded', '42'], ['Leave requests', '3'], ['Claims submitted', '5'], ['Rewards sent', '1,500 pts'], ['Wallet transactions', String(txns.length)]].map(([a, b]) => (
            <div key={a} className="flex justify-between border-b border-line2 py-3 text-[13px] last:border-0"><span className="text-body">{a}</span><b>{b}</b></div>
          ))}
        </Card>
      </div>
    </div>
  );
}
