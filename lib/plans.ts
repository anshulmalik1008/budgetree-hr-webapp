/** Subscription plans, paid add-ons and which feature needs what. Prices are per employee per month unless flat. */
export type PlanId = 'starter' | 'growth' | 'enterprise';
export type Plan = { id: PlanId; name: string; price: number; yearly: number; tag: string; min: number; points: string[] };
export type Addon = { id: string; name: string; desc: string; price: number; unit: 'employee' | 'month' | 'payout'; includedIn?: PlanId; points: string[] };

export const PLANS: Plan[] = [
  { id: 'starter', name: 'Starter', price: 49, yearly: 39, tag: 'Core HR for small teams', min: 10, points: ['Employee records and documents', 'Attendance, leave, shifts and holidays', 'Payroll, payslips, loans and claims', 'Employee app with mobile login', 'Requests inbox and help desk', 'Policies and announcements'] },
  { id: 'growth', name: 'Growth', price: 99, yearly: 79, tag: 'Engagement for growing companies', min: 10, points: ['Everything in Starter', 'Recognition feed, awards and budgets', 'Rewards shop, gifts and celebrations', 'Surveys, eNPS, mood and action plans', 'Performance reviews, goals and training', 'Onboarding, offboarding, letters, lifecycle', 'Leaderboards, groups and quick links'] },
  { id: 'enterprise', name: 'Enterprise', price: 149, yearly: 119, tag: 'Control and insight for leadership', min: 50, points: ['Everything in Growth', 'Management portal with HR monitor and audit log', 'Access control for every module and app feature', 'Advanced reports and workforce analytics', 'Incentives, benefits and nominations', 'Dedicated success manager and 99.9% SLA'] },
];

export const ADDONS: Addon[] = [
  { id: 'geofence', name: 'Selfie + GPS attendance', desc: 'Camera selfie and office geofence on every punch, multiple sites, live HR alerts.', price: 20, unit: 'employee', includedIn: 'enterprise', points: ['Unlimited office sites', 'Selfie proof on every punch', 'Live punch alerts for HR'] },
  { id: 'copilot', name: 'AI Copilot', desc: 'Ask HR questions in plain language, AI-written appreciation and policy answers.', price: 15, unit: 'employee', points: ['Copilot for HR, management and employees', 'AI-written recognition messages', 'Policy and payroll answers'] },
  { id: 'integrations', name: 'Integrations and API', desc: '28 ready connectors, webhooks and API keys for your own systems.', price: 4999, unit: 'month', includedIn: 'enterprise', points: ['HRMS, chat, SSO, accounting, banking', 'Webhooks with signing secrets', 'API keys with read or write access'] },
  { id: 'recruitment', name: 'Recruitment (ATS)', desc: 'Job openings, candidate pipeline, interviews and offers.', price: 2999, unit: 'month', points: ['Unlimited job openings', 'Candidate pipeline and interviews', 'Offer approval by management'] },
  { id: 'wellness', name: 'Wellness and fitness', desc: 'Step challenges, fitness app sync and games.', price: 10, unit: 'employee', points: ['Google Fit, Apple Health, Strava, Fitbit', 'Company step challenges with prizes', 'Team games'] },
  { id: 'payouts', name: 'Bank payouts', desc: 'Pay salaries, advances and incentives straight from the platform.', price: 5, unit: 'payout', points: ['Bulk salary transfer', 'Instant advances and incentives', 'Bank account verification'] },
  { id: 'whitelabel', name: 'White-label app', desc: 'Your own logo, colours and app name on Android and iOS.', price: 14999, unit: 'month', points: ['Your brand on the app and portals', 'Custom domain', 'Published under your company name'] },
];

/** What each route needs. Anything not listed is part of Starter. */
const NEED: [string, { plan?: PlanId; addon?: string }][] = [
  ['/hr/geofence', { addon: 'geofence' }], ['/mgmt/geofence', { addon: 'geofence' }],
  ['/hr/integrations', { addon: 'integrations' }], ['/mgmt/integrations', { addon: 'integrations' }], ['/app/integrations', { addon: 'integrations' }],
  ['/hr/copilot', { addon: 'copilot' }], ['/mgmt/copilot', { addon: 'copilot' }], ['/app/copilot', { addon: 'copilot' }],
  ['/hr/recruitment', { addon: 'recruitment' }],
  ['/hr/challenges', { addon: 'wellness' }], ['/app/challenges', { addon: 'wellness' }], ['/app/games', { addon: 'wellness' }],
  ['/hr/recognition', { plan: 'growth' }], ['/hr/rewards', { plan: 'growth' }], ['/hr/gifts', { plan: 'growth' }], ['/hr/celebrations', { plan: 'growth' }], ['/hr/leaderboard', { plan: 'growth' }], ['/hr/groups', { plan: 'growth' }], ['/hr/surveys', { plan: 'growth' }], ['/hr/performance', { plan: 'growth' }], ['/hr/goals', { plan: 'growth' }], ['/hr/training', { plan: 'growth' }], ['/hr/onboarding', { plan: 'growth' }], ['/hr/offboarding', { plan: 'growth' }], ['/hr/letters', { plan: 'growth' }], ['/hr/lifecycle', { plan: 'growth' }],
  ['/app/recognize', { plan: 'growth' }], ['/app/feed', { plan: 'growth' }], ['/app/shop', { plan: 'growth' }], ['/app/gift', { plan: 'growth' }], ['/app/leaderboard', { plan: 'growth' }], ['/app/groups', { plan: 'growth' }], ['/app/surveys', { plan: 'growth' }], ['/app/celebrations', { plan: 'growth' }],
  ['/mgmt/recognition', { plan: 'growth' }], ['/mgmt/engagement', { plan: 'growth' }], ['/mgmt/leaderboard', { plan: 'growth' }],
  ['/hr/incentives', { plan: 'enterprise' }], ['/hr/benefits', { plan: 'enterprise' }], ['/app/incentives', { plan: 'enterprise' }], ['/app/benefits', { plan: 'enterprise' }], ['/app/nominate', { plan: 'enterprise' }],
  ['/mgmt/hr-monitor', { plan: 'enterprise' }], ['/mgmt/access', { plan: 'enterprise' }], ['/mgmt/workforce', { plan: 'enterprise' }], ['/mgmt/reports', { plan: 'enterprise' }],
];
const RANK: Record<PlanId, number> = { starter: 0, growth: 1, enterprise: 2 };

export type Sub = { plan: PlanId; cycle: 'monthly' | 'yearly'; seats: number; addons: string[]; renews: string; status: 'Active' | 'Trial' };

export function needFor(path: string) {
  const hit = NEED.find(([h]) => path === h || path.startsWith(h + '/') || path.startsWith(h + '?'));
  return hit ? hit[1] : null;
}
export function hasAddon(sub: Sub, id: string) {
  const a = ADDONS.find((x) => x.id === id);
  return sub.addons.includes(id) || (!!a?.includedIn && RANK[sub.plan] >= RANK[a.includedIn]);
}
/** null when allowed, otherwise what is missing. */
export function missing(sub: Sub, path: string): { plan?: Plan; addon?: Addon } | null {
  const n = needFor(path); if (!n) return null;
  if (n.plan && RANK[sub.plan] < RANK[n.plan]) return { plan: PLANS.find((p) => p.id === n.plan) };
  if (n.addon && !hasAddon(sub, n.addon)) return { addon: ADDONS.find((a) => a.id === n.addon) };
  return null;
}
export const planPrice = (p: Plan, cycle: Sub['cycle']) => (cycle === 'yearly' ? p.yearly : p.price);
export function monthly(sub: Sub) {
  const p = PLANS.find((x) => x.id === sub.plan)!;
  const base = planPrice(p, sub.cycle) * sub.seats;
  const add = sub.addons.filter((id) => !hasAddonViaPlan(sub, id)).reduce((a, id) => { const x = ADDONS.find((y) => y.id === id)!; return a + (x.unit === 'employee' ? x.price * sub.seats : x.unit === 'month' ? x.price : 0); }, 0);
  return { base, add, total: base + add };
}
function hasAddonViaPlan(sub: Sub, id: string) { const a = ADDONS.find((x) => x.id === id); return !!a?.includedIn && RANK[sub.plan] >= RANK[a.includedIn]; }
export const addonPrice = (a: Addon) => (a.unit === 'employee' ? `₹${a.price} / employee / month` : a.unit === 'month' ? `₹${a.price.toLocaleString('en-IN')} / month` : `₹${a.price} / payout`);
export const SEED_SUB: Sub = { plan: 'growth', cycle: 'yearly', seats: 25, addons: ['geofence', 'integrations', 'payouts'], renews: '01 Apr 2027', status: 'Active' };

/** What turning on an add-on or moving to a plan does to the subscription and the bill. */
export function upgrade(sub: Sub, ref: string) {
  const [kind, id] = ref.split(':');
  const next: Sub = kind === 'addon' ? { ...sub, addons: Array.from(new Set([...sub.addons, id])) } : { ...sub, plan: id as PlanId };
  const diff = Math.max(0, monthly(next).total - monthly(sub).total);
  const months = sub.cycle === 'yearly' ? 12 : 1;
  const name = kind === 'addon' ? ADDONS.find((a) => a.id === id)?.name || id : `${PLANS.find((p) => p.id === id)?.name || id} plan`;
  return { next, diff, charge: diff * months, months, name };
}
