'use client';
import { useState } from 'react';
import { Smile, Award, MessageSquare, HeartHandshake } from 'lucide-react';
import { PageHeader } from '@/components/shell';
import { Stat, LineTabs, Card } from '@/components/ui';
import { Bars } from '@/components/charts';
import { MoodPanel, ActionPlan } from '@/components/engage/mood';
import { useEngage } from '@/lib/engage';

export default function Engagement() {
  const e = useEngage(); const [tab, setTab] = useState('Mood & sentiment');
  const recos = e.feed.filter((f) => f.kind === 'recognition');
  const vals = e.coreValues.map((v) => ({ name: v.split(' ')[0], v: recos.filter((r) => r.value === v).length + [6, 4, 3, 2, 5][e.coreValues.indexOf(v) % 5] }));
  return (
    <div>
      <PageHeader title="Engagement" sub="eNPS, mood, recognition and what to act on" />
      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat i={0} label="eNPS" num={52} sub="+6 this quarter" icon={Smile} />
        <Stat i={1} label="Recognitions" num={recos.length + 21} sub="This month" icon={Award} tone="info" />
        <Stat i={2} label="Survey response" num={89} suffix="%" sub="Pulse Q4" icon={MessageSquare} tone="vio" />
        <Stat i={3} label="Benefit enrolment" num={e.benefits.reduce((a, b) => a + b.enrolled.length, 0)} sub="Across programs" icon={HeartHandshake} tone="warn" />
      </div>
      <LineTabs id="me" tabs={['Mood & sentiment', 'Core values', 'Action plan']} value={tab} onChange={setTab} />
      <div className="mt-5">{tab === 'Mood & sentiment' && <MoodPanel />}{tab === 'Core values' && <Card title="Recognitions by core value" sub="Which values people see in action"><Bars h={240} data={vals} /></Card>}{tab === 'Action plan' && <ActionPlan />}</div>
    </div>
  );
}
