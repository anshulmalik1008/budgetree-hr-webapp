'use client';
import { IndianRupee, Wallet, Landmark, TrendingUp, Download } from 'lucide-react';
import { PageHeader } from '@/components/shell';
import { Card, Stat, Button, Progress } from '@/components/ui';
import { DataTable } from '@/components/table';
import { AreaTrend, Bars } from '@/components/charts';
import { useApp } from '@/lib/store';
import { useEngage } from '@/lib/engage';
import { inr, payrollRow } from '@/lib/data';
import { downloadCSV } from '@/lib/download';

export default function Cost() {
  const s = useApp(); const e = useEngage();
  const act = s.people.filter((p) => p.status !== 'Inactive' && p.ctc > 0);
  const rows = act.map((p) => ({ id: p.id, name: p.name, dept: p.dept, ...payrollRow(p), ctc: p.ctc }));
  const gross = rows.reduce((a, r) => a + r.earned, 0); const ded = rows.reduce((a, r) => a + r.ded, 0);
  const depts = Array.from(new Set(rows.map((r) => r.dept))).map((d) => ({ dept: d, id: d, n: rows.filter((r) => r.dept === d).length, cost: rows.filter((r) => r.dept === d).reduce((a, r) => a + r.earned, 0) })).sort((a, b) => b.cost - a.cost);
  const rewards = e.deptBudgets.reduce((a, d) => a + d.used, 0) * e.pointValue;
  return (
    <div>
      <PageHeader title="Cost & payroll" sub="Where the money goes - salaries, statutory and rewards" actions={<Button kind="secondary" icon={Download} onClick={() => downloadCSV('people-cost-by-department', [['Department', 'Headcount', 'Monthly cost'], ...depts.map((d) => [d.dept, d.n, d.cost])])}>Export</Button>} />
      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat i={0} label="Gross payroll" num={gross} prefix="₹" sub="This month" icon={Wallet} />
        <Stat i={1} label="Statutory & tax" num={ded} prefix="₹" sub="PF, PT, TDS" icon={Landmark} tone="info" />
        <Stat i={2} label="Rewards spend" num={rewards} prefix="₹" sub="Recognition & gifts" icon={TrendingUp} tone="vio" />
        <Stat i={3} label="Annual run-rate" num={gross * 12} prefix="₹" sub="People cost" icon={IndianRupee} tone="warn" />
      </div>
      <div className="mb-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Card title="Monthly people cost"><AreaTrend data={['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m, i) => ({ name: m, v: Math.round(gross * [0.88, 0.9, 0.93, 0.96, 1, 1.02][i]) }))} fmt={(v) => inr(v)} /></Card>
        <Card title="By department">{depts.map((d) => <div key={d.dept} className="py-2"><div className="mb-1 flex justify-between text-xs"><span className="font-semibold">{d.dept} · {d.n}</span><b>{inr(d.cost)}</b></div><Progress value={(d.cost / depts[0].cost) * 100} /></div>)}</Card>
      </div>
      <Card title="Cost per employee" className="mb-6"><Bars h={200} data={rows.map((r) => ({ name: r.name.split(' ')[0], v: r.earned }))} fmt={(v) => inr(v)} /></Card>
      <DataTable rows={rows} cols={[{ key: 'name', header: 'Employee' }, { key: 'dept', header: 'Department' }, { key: 'ctc', header: 'Monthly CTC', render: (r: any) => inr(r.ctc), sort: (r: any) => r.ctc }, { key: 'earned', header: 'Gross', render: (r: any) => inr(r.earned) }, { key: 'ded', header: 'Deductions', render: (r: any) => inr(r.ded) }, { key: 'net', header: 'Net', render: (r: any) => <b>{inr(r.net)}</b> }]} />
    </div>
  );
}
