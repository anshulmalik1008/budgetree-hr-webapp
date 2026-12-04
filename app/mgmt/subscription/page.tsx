'use client';
import { PageHeader } from '@/components/shell';
import { SubscriptionPage } from '@/components/engage/subscription';

export default function MgmtSubscription() {
  return (<div><PageHeader title="Subscription" sub="Your Budgetree HR plan, employees billed, premium add-ons and invoices." /><SubscriptionPage canBuy /></div>);
}
