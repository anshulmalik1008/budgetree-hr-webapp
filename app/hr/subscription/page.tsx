'use client';
import { PageHeader } from '@/components/shell';
import { SubscriptionPage } from '@/components/engage/subscription';

export default function HRSubscription() {
  return (<div><PageHeader title="Subscription" sub="What your company's plan includes. Management manages the plan and add-ons." /><SubscriptionPage canBuy={false} /></div>);
}
