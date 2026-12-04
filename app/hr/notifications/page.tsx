'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCheck, Settings, Camera, BellOff } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/shell';
import { LiveNotes } from '@/components/engage/app-punches';
import { useEngage } from '@/lib/engage';
import { Card, Button, Avatar, Select, SearchBox, Empty, cn } from '@/components/ui';
import { useApp } from '@/lib/store';
import { NOTIFICATIONS } from '@/lib/data';

export default function Notifications() {
  const s = useApp();
  const router = useRouter();
  const [q, setQ] = useState('');
  const [type, setType] = useState('All notifications');
  const [read, setRead] = useState<Record<number, boolean>>({});
  const list = NOTIFICATIONS.map((n, i) => ({ ...n, i, unread: n.unread && !s.readAll && !read[i] })).filter((n) => (!q || n.who.toLowerCase().includes(q.toLowerCase())) && (type === 'All notifications' || (type === 'Unread' ? n.unread : n.text.toLowerCase().includes(type.toLowerCase().replace(/s$/, '')))));
  const unread = list.filter((n) => n.unread).length;
  return (
    <div>
      <PageHeader title="Notifications" sub={`${unread} unread`} actions={<><Button kind="secondary" icon={CheckCheck} disabled={!unread} onClick={() => { s.set({ readAll: true }); useEngage.getState().set({ hrNotes: useEngage.getState().hrNotes.map((n) => ({ ...n, read: true })) }); toast.success('All notifications marked as read'); }}>Mark all as read</Button><Button kind="secondary" icon={Settings} onClick={() => router.push('/hr/settings')}>Notification settings</Button></>} />
      <LiveNotes />
      <div className="mb-4 flex flex-wrap gap-3"><Select value={type} onChange={setType} options={['All notifications', 'Unread', 'Punched', 'Leave', 'Document']} className="w-48" label="Type" /><Select value="All branches" options={['All branches', 'Noida HQ', 'Bengaluru']} className="w-40" label="Branch" /><SearchBox value={q} onChange={setQ} placeholder="Search employee" className="w-full sm:w-60" /></div>
      <Card pad={false}>
        {list.length === 0 ? <Empty icon={BellOff} title="No notifications" sub="Try a different filter." /> : (
          <div className="divide-y divide-line2 p-2">
            <AnimatePresence>
              {list.map((n, k) => (
                <motion.button layout key={n.i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: k * 0.03 }} onClick={() => setRead({ ...read, [n.i]: true })}
                  className={cn('flex w-full items-start gap-3 rounded-xl p-3 text-left transition', n.unread ? 'bg-brand-50/60 hover:bg-brand-50' : 'hover:bg-soft')}>
                  <Avatar name={n.who} size={40} />
                  <div className="min-w-0 flex-1">
                    <div className={cn('text-[13px]', n.unread ? 'font-bold' : 'font-medium')}>{n.text}</div>
                    <div className="text-xs text-muted">{n.sub}</div>
                    {n.text.includes('punched in') && <div className="mt-2 flex h-9 w-16 items-center justify-center rounded-lg bg-line2"><Camera className="h-4 w-4 text-muted" /></div>}
                  </div>
                  <div className="flex flex-col items-end gap-2"><span className="text-[11px] text-muted">{n.when}</span>{n.unread && <span className="h-2 w-2 rounded-full bg-brand-600" />}</div>
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
        )}
      </Card>
    </div>
  );
}
