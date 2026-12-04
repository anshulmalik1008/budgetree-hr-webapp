'use client';
import { Copy, Package } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/components/ui';
import { AppHeader, ACard, useMe, Empty2 } from '@/components/app-ui';
import { useEngage } from '@/lib/engage';

export default function Orders() {
  const me = useMe(); const e = useEngage();
  const list = e.orders.filter((o) => o.by === me.name || o.to === me.name);
  return (
    <div><AppHeader title="My vouchers" sub="Redemptions and gifts" back="/app/wallet" />
      <div className="space-y-3 px-4">{!list.length && <Empty2 emoji="🎟️" title="No vouchers yet" sub="Redeem points in the shop" />}
        {list.map((o, i) => (
          <ACard key={o.id} delay={i * 0.04} className="relative overflow-hidden !p-0">
            <div className="flex items-center gap-3 p-4"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-soft"><Package className="h-5 w-5" /></span><div className="min-w-0 flex-1"><div className="truncate text-[13px] font-bold">{o.item}</div><div className="text-[11px] text-muted">{o.date}{o.to === me.name ? ` · gift from ${o.by}` : ''}</div></div><span className={cn('rounded-full px-2.5 py-1 text-[10px] font-bold', o.status === 'Delivered' ? 'bg-brand-50 text-brand-700' : o.status === 'Processing' ? 'bg-amber-100 text-amber-700' : 'bg-red-50 text-red-600')}>{o.status}</span></div>
            <div className="flex items-center justify-between border-t border-dashed border-black/10 bg-soft px-4 py-3"><span className="font-mono text-[13px] font-bold tracking-wider">{o.code}</span>{o.status === 'Delivered' && <button onClick={() => { navigator.clipboard?.writeText(o.code); toast.success('Code copied'); }} className="flex items-center gap-1 text-xs font-bold text-brand-600"><Copy className="h-3.5 w-3.5" />Copy</button>}</div>
          </ACard>))}</div>
    </div>
  );
}
