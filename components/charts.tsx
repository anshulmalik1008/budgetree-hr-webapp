'use client';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Line, LineChart } from 'recharts';

const tip = { contentStyle: { borderRadius: 12, border: '1px solid #E1EAE4', boxShadow: '0 14px 36px rgba(11,31,23,.12)', fontSize: 12 }, cursor: { fill: 'rgba(4,120,87,.06)' } };

export function Bars({ data, h = 220, color = 'url(#gbar)', fmt }: { data: { name: string; v: number }[]; h?: number; color?: string; fmt?: (v: number) => string }) {
  return (
    <ResponsiveContainer width="100%" height={h}>
      <BarChart data={data} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}>
        <defs><linearGradient id="gbar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#10B981" /><stop offset="1" stopColor="#065F46" /></linearGradient></defs>
        <CartesianGrid vertical={false} stroke="rgb(var(--line))" />
        <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#7F938A' }} />
        <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#7F938A' }} tickFormatter={fmt} />
        <Tooltip {...tip} formatter={(v: number) => (fmt ? fmt(v) : v)} />
        <Bar dataKey="v" fill={color} radius={[8, 8, 4, 4]} maxBarSize={36} animationDuration={1100} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function AreaTrend({ data, h = 220, fmt }: { data: { name: string; v: number }[]; h?: number; fmt?: (v: number) => string }) {
  return (
    <ResponsiveContainer width="100%" height={h}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <defs><linearGradient id="garea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0DA678" stopOpacity={0.35} /><stop offset="1" stopColor="#0DA678" stopOpacity={0} /></linearGradient></defs>
        <CartesianGrid vertical={false} stroke="rgb(var(--line))" />
        <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#7F938A' }} />
        <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#7F938A' }} tickFormatter={fmt} />
        <Tooltip {...tip} formatter={(v: number) => (fmt ? fmt(v) : v)} />
        <Area type="monotone" dataKey="v" stroke="#10B981" strokeWidth={2.5} fill="url(#garea)" animationDuration={1300} dot={{ r: 3, fill: 'rgb(var(--surface))', stroke: '#10B981', strokeWidth: 2 }} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function Lines({ data, keys, h = 220 }: { data: any[]; keys: { k: string; c: string }[]; h?: number }) {
  return (
    <ResponsiveContainer width="100%" height={h}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="rgb(var(--line))" />
        <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#7F938A' }} />
        <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#7F938A' }} />
        <Tooltip {...tip} />
        {keys.map((k) => <Line key={k.k} type="monotone" dataKey={k.k} stroke={k.c} strokeWidth={2.5} dot={false} animationDuration={1200} />)}
      </LineChart>
    </ResponsiveContainer>
  );
}

export function Donut({ data, h = 180, center, sub }: { data: { name: string; v: number; c: string }[]; h?: number; center?: string; sub?: string }) {
  return (
    <div className="relative" style={{ height: h }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Tooltip {...tip} />
          <Pie data={data} dataKey="v" nameKey="name" innerRadius="70%" outerRadius="96%" paddingAngle={2} stroke="none" animationDuration={1100}>
            {data.map((d) => <Cell key={d.name} fill={d.c} />)}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      {center && <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"><div className="text-2xl font-bold">{center}</div>{sub && <div className="text-[11px] text-muted">{sub}</div>}</div>}
    </div>
  );
}
