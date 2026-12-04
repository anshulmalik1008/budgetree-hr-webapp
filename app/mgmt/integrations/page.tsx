'use client';
import { PageHeader } from '@/components/shell';
import { IntegrationsHub } from '@/components/engage/integrations';

export default function Integrations() {
  return (<div><PageHeader title="Integrations" sub="Connect HRMS, attendance devices, chat, SSO, accounting, banking, calendars and fitness apps. Add webhooks and API keys for your own systems." /><IntegrationsHub scope="mgmt" /></div>);
}
