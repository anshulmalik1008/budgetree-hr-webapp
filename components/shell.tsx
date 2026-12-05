'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Command } from 'cmdk';
import {
  Home, Bell, Users, BookUser, Network, UserPlus, UserMinus, Briefcase, Clock, CalendarDays, LayoutGrid, CalendarHeart,
  Wallet, FileText, IndianRupee, CreditCard, ShieldCheck, Star, Target, Award, Gift, MessageSquare, Cake, Inbox, BarChart3, LifeBuoy,
  Settings, Search, HelpCircle, Megaphone, ChevronDown, Menu, X, ChevronRight, Sparkles, RotateCcw, LogOut, ChevronsLeft, ChevronsRight,
  PanelRight, Bot, Trophy, Users2, Footprints, HeartHandshake, Coins, ShoppingBag, Building2, PieChart, TrendingUp, CheckSquare, Activity, Smile, Crown, Link2, Gamepad2,
} from 'lucide-react';
import { ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { useApp, useUI } from '@/lib/store';
import { useEngage } from '@/lib/engage';
import { useSession, ADMIN_ACCOUNTS, Portal } from '@/lib/session';
import { inr, NOTIFICATIONS } from '@/lib/data';
import { Avatar, cn, Badge } from './ui';
import { toast } from 'sonner';
import { EmployeeAppShell } from './app-shell';
import { blocked } from '@/lib/features';
import { missing } from '@/lib/plans';
import { SyncBadge } from './sync-badge';
import { resetCloud } from '@/lib/sync';
import { UpgradeWall } from './engage/subscription';
import { Lock, MapPinned, Plug, ToggleRight, Route, Laptop, GraduationCap, FileSignature, ScrollText, Eye, UserCheck, Inbox as InboxI, CalendarCheck as CalChk, Menu as MenuI, LayoutDashboard as LDash, Bell as BellI, ShieldCheck as ShieldI } from 'lucide-react';
import { ThemeToggle } from './theme-toggle';
import { BrandLogo, BrandMark } from './brand';

type NavItem = { name: string; href: string; icon: any; badge?: 'req' | 'notif' | 'mgmt' | 'reco' };
type NavGroup = { sec: string; icon: any; items: NavItem[] };

export const HR_PINNED: NavItem[] = [
  { name: 'Home', href: '/hr', icon: Home }, { name: 'Inbox & requests', href: '/hr/requests', icon: Inbox, badge: 'req' }, { name: 'Copilot', href: '/hr/copilot', icon: Bot },
];
export const HR_NAV: NavGroup[] = [
  { sec: 'People', icon: Users, items: [{ name: 'My team', href: '/hr/team', icon: Users }, { name: 'Recruitment', href: '/hr/recruitment', icon: Briefcase }, { name: 'Directory', href: '/hr/directory', icon: BookUser }, { name: 'Org chart', href: '/hr/org-chart', icon: Network }, { name: 'Onboarding', href: '/hr/onboarding', icon: UserPlus }, { name: 'Offboarding & exits', href: '/hr/offboarding', icon: UserMinus }, { name: 'Lifecycle & journey', href: '/hr/lifecycle', icon: Route }, { name: 'Assets', href: '/hr/assets', icon: Laptop }] },
  { sec: 'Time & leave', icon: Clock, items: [{ name: 'Attendance', href: '/hr/attendance', icon: Clock }, { name: 'Geofence', href: '/hr/geofence', icon: MapPinned }, { name: 'Leave', href: '/hr/leave', icon: CalendarDays }, { name: 'Shifts & breaks', href: '/hr/shifts', icon: LayoutGrid }, { name: 'Holidays', href: '/hr/holidays', icon: CalendarHeart }] },
  { sec: 'Payroll & money', icon: Wallet, items: [{ name: 'Payroll', href: '/hr/payroll', icon: Wallet }, { name: 'Payslips', href: '/hr/payslips', icon: FileText }, { name: 'Loans & early wages', href: '/hr/loans', icon: IndianRupee }, { name: 'Expenses', href: '/hr/expenses', icon: CreditCard }, { name: 'Incentives', href: '/hr/incentives', icon: TrendingUp }, { name: 'Compliance', href: '/hr/compliance', icon: ShieldCheck }] },
  { sec: 'Engagement', icon: HeartHandshake, items: [{ name: 'Recognition', href: '/hr/recognition', icon: Award, badge: 'reco' }, { name: 'Rewards & budgets', href: '/hr/rewards', icon: Coins }, { name: 'Shop & gifts', href: '/hr/gifts', icon: Gift }, { name: 'Celebrations', href: '/hr/celebrations', icon: Cake }, { name: 'Leaderboards', href: '/hr/leaderboard', icon: Trophy }, { name: 'Groups & social', href: '/hr/groups', icon: Users2 }, { name: 'Challenges & games', href: '/hr/challenges', icon: Footprints }, { name: 'Benefits', href: '/hr/benefits', icon: HeartHandshake }, { name: 'Surveys & mood', href: '/hr/surveys', icon: Smile }, { name: 'Announcements', href: '/hr/announcements', icon: Megaphone }] },
  { sec: 'Performance & growth', icon: Star, items: [{ name: 'Reviews', href: '/hr/performance', icon: Star }, { name: 'Goals & KPIs', href: '/hr/goals', icon: Target }, { name: 'Training', href: '/hr/training', icon: GraduationCap }] },
  { sec: 'Admin', icon: Settings, items: [{ name: 'Admin hub', href: '/hr/admin', icon: LayoutGrid }, { name: 'Integrations', href: '/hr/integrations', icon: Plug }, { name: 'Subscription', href: '/hr/subscription', icon: Crown }, { name: 'Letters & documents', href: '/hr/letters', icon: FileSignature }, { name: 'Policies', href: '/hr/policies', icon: ScrollText }, { name: 'Reports', href: '/hr/reports', icon: BarChart3 }, { name: 'Helpdesk', href: '/hr/helpdesk', icon: LifeBuoy }, { name: 'Billing & wallet', href: '/hr/billing', icon: Wallet }, { name: 'Settings', href: '/hr/settings', icon: Settings }, { name: 'Activity log', href: '/hr/activity', icon: Activity }] },
];
export const MG_PINNED: NavItem[] = [
  { name: 'Overview', href: '/mgmt', icon: Home }, { name: 'Approvals', href: '/mgmt/approvals', icon: CheckSquare, badge: 'mgmt' }, { name: 'Copilot', href: '/mgmt/copilot', icon: Bot },
];
export const MG_NAV: NavGroup[] = [
  { sec: 'Insights', icon: PieChart, items: [{ name: 'Workforce', href: '/mgmt/workforce', icon: Users }, { name: 'Cost & payroll', href: '/mgmt/cost', icon: IndianRupee }, { name: 'Engagement', href: '/mgmt/engagement', icon: Smile }, { name: 'Goals & OKRs', href: '/mgmt/goals', icon: Target }] },
  { sec: 'Culture', icon: Crown, items: [{ name: 'Recognition', href: '/mgmt/recognition', icon: Award }, { name: 'Budgets', href: '/mgmt/budgets', icon: Coins }, { name: 'Leaderboard', href: '/mgmt/leaderboard', icon: Trophy }, { name: 'Announcements', href: '/mgmt/announcements', icon: Megaphone }, { name: 'Org chart', href: '/mgmt/org-chart', icon: Network }] },
  { sec: 'HR monitor', icon: Eye, items: [{ name: 'HR monitor', href: '/mgmt/hr-monitor', icon: Activity }, { name: 'HR team', href: '/mgmt/hr-team', icon: UserCheck }, { name: 'Geofence', href: '/mgmt/geofence', icon: MapPinned }, { name: 'Attendance', href: '/hr/attendance', icon: Clock }, { name: 'Leave', href: '/hr/leave', icon: CalendarDays }, { name: 'Requests', href: '/hr/requests', icon: Inbox }, { name: 'Payroll', href: '/hr/payroll', icon: Wallet }, { name: 'Employees', href: '/hr/team', icon: Users }, { name: 'Recruitment', href: '/hr/recruitment', icon: Briefcase }, { name: 'Expenses', href: '/hr/expenses', icon: CreditCard }, { name: 'Compliance', href: '/hr/compliance', icon: ShieldCheck }] },
  { sec: 'Control', icon: Building2, items: [{ name: 'Access & features', href: '/mgmt/access', icon: ToggleRight }, { name: 'Subscription', href: '/mgmt/subscription', icon: Crown }, { name: 'Integrations', href: '/mgmt/integrations', icon: Plug }, { name: 'Admin hub', href: '/mgmt/admin', icon: LayoutGrid }, { name: 'Reports', href: '/mgmt/reports', icon: BarChart3 }, { name: 'Billing', href: '/mgmt/billing', icon: Wallet }] },
];

export function useBase() { const p = usePathname(); return p.startsWith('/mgmt') ? '/mgmt' : '/hr'; }

export function usePendingCount() {
  const s = useApp(); const reqs = useEngage((e) => e.empReqs);
  const c = (o: Record<string, string>) => Object.values(o).filter((v) => v === 'Pending').length;
  return c(s.leaveStatus) + c(s.claimStatus) + c(s.regStatus) + c(s.advStatus) + reqs.filter((r) => r.status === 'Pending' && r.kind !== 'ticket').length;
}

function NavLink({ it, on, collapsed, badge, onNavigate }: { it: NavItem; on: boolean; collapsed: boolean; badge: number; onNavigate?: () => void }) {
  const locked = useEngage((e) => !!missing(e.sub, it.href));
  return (
    <Link href={it.href} onClick={onNavigate} title={collapsed ? it.name : undefined}
      className={cn('group relative flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition-colors', collapsed && 'justify-center px-0', on ? 'text-brand-800' : 'text-body hover:bg-soft hover:text-ink')}>
      {on && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-xl bg-brand-50 ring-1 ring-brand-200" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
      {on && <motion.span layoutId="nav-bar" className="absolute -left-3 top-1.5 bottom-1.5 w-1 rounded-r-full bg-brand-600" />}
      <it.icon className={cn('relative h-[18px] w-[18px] shrink-0', on ? 'text-brand-700' : 'text-muted group-hover:text-ink')} />
      {locked && collapsed && <Crown className="absolute right-1 top-1 h-3 w-3 text-gold" />}
      {!collapsed && <span className="relative flex-1 truncate">{it.name}</span>}
      {locked && !collapsed && <Crown className="relative h-3.5 w-3.5 shrink-0 text-gold" aria-label="Premium" />}
      {badge > 0 && (collapsed ? <span className="absolute right-2 top-1.5 h-2 w-2 rounded-full bg-red-500" /> : <span className="relative rounded-full bg-red-500 px-1.5 text-[10px] font-bold text-white">{badge}</span>)}
    </Link>
  );
}

function Sidebar({ portal, collapsed, setCollapsed, onNavigate }: { portal: Portal; collapsed: boolean; setCollapsed?: (v: boolean) => void; onNavigate?: () => void }) {
  const path = usePathname();
  const pending = usePendingCount();
  const readAll = useApp((s) => s.readAll);
  const mg = useEngage((e) => e.mgmtApprovals.filter((a) => a.status === 'Pending').length + e.budgetReqs.filter((b) => b.status === 'Pending').length);
  const reco = useEngage((e) => e.feed.filter((f) => f.status === 'Pending').length);
  const featHR = useEngage((e) => e.featHR);
  const keep = (i: NavItem) => portal !== 'hr' || i.href === '/hr' || featHR[i.href] !== false;
  const pinned = (portal === 'hr' ? HR_PINNED : MG_PINNED).filter(keep);
  const groups = (portal === 'hr' ? HR_NAV : MG_NAV).map((g) => ({ ...g, items: g.items.filter(keep) })).filter((g) => g.items.length);
  const root = portal === 'hr' ? '/hr' : '/mgmt';
  const active = (h: string) => (h === root ? path === root : path === h || path.startsWith(h + '/'));
  const current = groups.find((g) => g.items.some((i) => active(i.href)))?.sec;
  const [open, setOpen] = useState<string | undefined>(current);
  useEffect(() => { if (current) setOpen(current); }, [current]);
  const b = (x?: string) => (x === 'req' ? pending : x === 'notif' ? (readAll ? 0 : 6) : x === 'mgmt' ? mg : x === 'reco' ? reco : 0);
  return (
    <div className="flex h-full flex-col">
      <div className={cn('flex items-center gap-3 px-4 pb-3 pt-4', collapsed && 'justify-center px-0')}>
        <BrandMark size={40} />
        {!collapsed && <div className="min-w-0"><div className="flex items-center gap-1.5"><BrandLogo className="h-[18px]" /><span className="rounded-md bg-brand-50 px-1.5 py-px text-[10px] font-bold text-brand-700">Engage</span></div><div className="mt-0.5 text-[11px] font-medium text-muted">{portal === 'hr' ? 'HR Admin portal' : 'Management portal'}</div></div>}
      </div>
      <nav className="no-scrollbar flex-1 space-y-0.5 overflow-y-auto px-3 pb-3 pt-1">
        {pinned.map((it) => <NavLink key={it.href} it={it} on={active(it.href)} collapsed={collapsed} badge={b(it.badge)} onNavigate={onNavigate} />)}
        <div className="my-3 h-px bg-line2" />
        {groups.map((g) => {
          const isOpen = open === g.sec || collapsed;
          const has = g.items.some((i) => active(i.href));
          return (
            <div key={g.sec}>
              {!collapsed && (
                <button onClick={() => setOpen(open === g.sec ? undefined : g.sec)} className={cn('flex w-full items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-semibold transition hover:bg-soft', has ? 'text-ink' : 'text-body')}>
                  <g.icon className="h-[18px] w-[18px] text-muted" /><span className="flex-1 text-left">{g.sec}</span>
                  {!isOpen && g.items.some((i) => b(i.badge) > 0) && <span className="h-1.5 w-1.5 rounded-full bg-red-500" />}
                  <ChevronDown className={cn('h-4 w-4 text-muted transition-transform', isOpen && 'rotate-180')} />
                </button>
              )}
              {collapsed && <div className="mx-auto my-2 h-px w-6 bg-line2" />}
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22 }} className={cn('overflow-hidden', !collapsed && 'ml-[21px] border-l border-line2 pl-2')}>
                    {g.items.map((it) => <NavLink key={it.href} it={it} on={active(it.href)} collapsed={collapsed} badge={b(it.badge)} onNavigate={onNavigate} />)}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </nav>
      {setCollapsed && (
        <button onClick={() => setCollapsed(!collapsed)} className="mx-3 mb-3 flex items-center justify-center gap-2 rounded-xl border border-line2 py-2 text-xs font-semibold text-muted transition hover:bg-soft hover:text-ink" aria-label="Collapse sidebar">
          {collapsed ? <ChevronsRight className="h-4 w-4" /> : <><ChevronsLeft className="h-4 w-4" />Collapse</>}
        </button>
      )}
    </div>
  );
}

/* ---------------- Right rail: shortcuts, budget, celebrations, notifications ---------------- */
export function RightRail({ portal, onClose }: { portal: Portal; onClose?: () => void }) {
  const s = useApp(); const e = useEngage(); const { openAddFunds } = useUI(); const router = useRouter();
  const [wished, setWished] = useState<string[]>([]);
  const shortcuts = portal === 'hr'
    ? [[Wallet, 'Run payroll', '/hr/payroll'], [UserPlus, 'Add staff', '/hr/team?add=1'], [Award, 'Recognize', '/hr/recognition?give=1'], [Megaphone, 'Announce', '/hr/announcements'], [Gift, 'Send gift', '/hr/gifts'], [BarChart3, 'Reports', '/hr/reports']]
    : [[CheckSquare, 'Approvals', '/mgmt/approvals'], [Coins, 'Fund budget', '/mgmt/budgets'], [Award, 'Recognize', '/mgmt/recognition?give=1'], [Megaphone, 'Message all', '/mgmt/announcements'], [BarChart3, 'Reports', '/mgmt/reports'], [Bot, 'Ask Copilot', '/mgmt/copilot']];
  const go = (h: string) => { router.push(h); onClose?.(); };
  const live = e.hrNotes.slice(0, 4).map((n) => ({ who: n.who, text: n.text, sub: n.sub, when: 'Today ' + n.at, unread: !n.read, photo: n.photo }));
  const sub = e.sub; const budgetPend = e.budgetReqs.filter((b) => b.status === 'Pending').length; const upg = e.mgmtApprovals.filter((a: any) => a.type === 'Upgrade request' && a.status === 'Pending').length;
  const mg = [
    upg ? { who: 'HR team', text: `${upg} upgrade request${upg > 1 ? 's' : ''} from HR`, sub: 'Approve and pay in Approvals', when: 'Waiting', unread: true } : null,
    budgetPend ? { who: 'Budgets', text: `${budgetPend} budget top-up request${budgetPend > 1 ? 's' : ''}`, sub: 'Managers asked for more points', when: 'Waiting', unread: true } : null,
    { who: 'Payroll', text: 'December payroll due on 31 Dec', sub: 'HR will send it for your release', when: 'This month', unread: false },
    { who: 'TDS', text: 'TDS deposit due on 7 Dec', sub: 'Challan prepared by HR', when: 'This week', unread: false },
    { who: 'Engage', text: `Subscription renews ${sub.renews}`, sub: `${sub.seats} seats · ${sub.cycle} billing`, when: 'Plan', unread: false },
  ].filter(Boolean) as { who: string; text: string; sub: string; when: string; unread: boolean }[];
  const notes = portal === 'hr' ? [...live, ...NOTIFICATIONS].slice(0, 5) : mg.slice(0, 4);
  const pendingMg = e.mgmtApprovals.filter((a) => a.status === 'Pending');
  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-line bg-white p-4">
        <div className="mb-3 flex items-center justify-between"><span className="text-[13px] font-bold">Shortcuts</span>{onClose && <button onClick={onClose} aria-label="Close" className="rounded-lg p-1 hover:bg-soft"><X className="h-4 w-4" /></button>}</div>
        <div className="grid grid-cols-3 gap-2">
          {shortcuts.map(([I, t, h]: any) => (
            <motion.button whileHover={{ y: -2 }} whileTap={{ scale: 0.95 }} key={t} onClick={() => go(h)} className="flex flex-col items-center gap-1.5 rounded-2xl bg-soft px-1 py-3 text-[11px] font-semibold text-body transition hover:bg-brand-50 hover:text-brand-800">
              <I className="h-[18px] w-[18px] text-brand-700" />{t}
            </motion.button>
          ))}
        </div>
      </div>
      {portal === 'hr' ? (
        <button onClick={() => openAddFunds()} className="group relative w-full overflow-hidden rounded-3xl hero-dark p-4 text-left text-white">
          <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/10" />
          <div className="text-[11px] font-medium text-white/60">Payouts wallet</div>
          <motion.div key={s.wallet} initial={{ scale: 1.06 }} animate={{ scale: 1 }} className="mt-1 text-xl font-extrabold text-gold-grad">{inr(s.wallet, true)}</motion.div>
          <div className="mt-2 flex items-center gap-1 text-[11px] font-semibold text-gold">Add funds <ChevronRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" /></div>
        </button>
      ) : (
        <div className="rounded-3xl border border-line bg-white p-4">
          <div className="flex items-center justify-between"><span className="text-[13px] font-bold">Needs your decision</span><Badge tone="warn">{pendingMg.length}</Badge></div>
          {pendingMg.slice(0, 3).map((a) => <button key={a.id} onClick={() => go('/mgmt/approvals')} className="mt-2 block w-full rounded-xl bg-soft p-2.5 text-left text-xs hover:bg-brand-50"><b className="block truncate text-ink">{a.title}</b><span className="text-muted">{a.type}{a.amount ? ` · ${inr(a.amount)}` : ''}</span></button>)}
          {!pendingMg.length && <div className="mt-2 text-xs text-muted">All caught up</div>}
        </div>
      )}
      <div className="rounded-3xl border border-line bg-white p-4">
        <div className="mb-2 flex items-center gap-2 text-[13px] font-bold"><Cake className="h-4 w-4 text-rose-500" />Celebrations today</div>
        {[['Riya Sen', 'Birthday'], ['Arjun Mehta', '3 yrs work anniversary']].map(([n, k]) => (
          <div key={n} className="flex items-center gap-2.5 py-1.5">
            <Avatar name={n} size={32} /><div className="min-w-0 flex-1"><div className="truncate text-[13px] font-semibold">{n}</div><div className="text-[11px] text-muted">{k}</div></div>
            <button disabled={wished.includes(n)} onClick={() => { setWished([...wished, n]); e.post({ kind: 'celebration', by: portal === 'hr' ? 'Anshul Malik' : 'CEO', text: `Wishing ${n} a very happy ${k.includes('Birthday') ? 'birthday' : 'work anniversary'}!` }); toast.success(`Wish posted for ${n}`); }} className="rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-600 transition hover:bg-rose-100 disabled:bg-soft disabled:text-muted">{wished.includes(n) ? 'Sent' : 'Wish'}</button>
          </div>
        ))}
      </div>
      <div className="rounded-3xl border border-line bg-white p-4">
        <div className="mb-1 flex items-center justify-between"><span className="flex items-center gap-2 text-[13px] font-bold"><Bell className="h-4 w-4 text-brand-700" />{portal === 'hr' ? 'Notifications' : 'For your attention'}</span><button onClick={() => go(portal === 'hr' ? '/hr/notifications' : '/mgmt/approvals')} className="text-[11px] font-semibold text-brand-700">See all</button></div>
        {notes.map((n, i) => (
          <div key={i} className="flex gap-2.5 border-b border-line2 py-2 last:border-0">
            {(n as any).photo ? <img src={(n as any).photo} alt="" className="h-7 w-7 rounded-full object-cover" /> : <Avatar name={n.who} size={28} />}<div className="min-w-0 flex-1"><div className="truncate text-xs font-semibold text-ink">{n.text}</div><div className="truncate text-[11px] text-muted">{n.when}</div></div>
            {n.unread && !s.readAll && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-500" />}
          </div>
        ))}
      </div>
      <div className="rounded-3xl bg-gradient-to-br from-amber-50 to-amber-50 p-4 ring-1 ring-amber-100">
        <div className="text-[11px] font-bold uppercase tracking-wide text-amber-700">Next holiday</div>
        <div className="mt-1 text-[15px] font-bold text-ink">Christmas · Fri, 25 Dec</div>
        <div className="text-xs text-body">21 days to go · long weekend</div>
      </div>
    </div>
  );
}

function Topbar({ portal, onMenu, onRail }: { portal: Portal; onMenu: () => void; onRail: () => void }) {
  const { setPalette } = useUI();
  const readAll = useApp((s) => s.readAll);
  const hrUnread = useEngage((e) => e.hrNotes.filter((n) => !n.read).length);
  const resetApp = useApp((s) => s.reset); const resetEng = useEngage((s) => s.reset);
  const { email, logout } = useSession();
  const acc = ADMIN_ACCOUNTS[email] || (portal === 'hr' ? ADMIN_ACCOUNTS['hr@budgetree.in'] : ADMIN_ACCOUNTS['ceo@budgetree.in']);
  const [menu, setMenu] = useState(false);
  const router = useRouter();
  return (
    <header className="fixed inset-x-0 top-0 z-30 flex h-[64px] items-center gap-2 border-b border-line bg-white/95 px-3 backdrop-blur-xl sm:gap-2.5 sm:px-4 lg:left-[var(--sb)] lg:right-3 lg:top-3 lg:h-[68px] lg:rounded-[20px] lg:border lg:px-4 lg:shadow-card">
      <button onClick={onMenu} className="rounded-xl border border-line bg-white p-2 lg:hidden" aria-label="Open menu"><Menu className="h-5 w-5" /></button>
      <div className="flex items-center gap-2 lg:hidden"><BrandMark size={34} /></div>
      <button onClick={() => setPalette(true)} aria-label="Search" className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-white text-muted sm:hidden"><Search className="h-[18px] w-[18px]" /></button>
      <button onClick={() => setPalette(true)} className="hidden h-10 min-w-0 items-center gap-2 rounded-2xl border border-line bg-white px-3.5 text-[13px] text-muted transition hover:border-brand-300 sm:flex sm:w-[240px] md:w-[300px] lg:w-auto lg:max-w-[420px] lg:flex-1">
        <Search className="h-4 w-4 shrink-0" /><span className="truncate">Search people, pages or actions</span>
        <kbd className="ml-auto hidden shrink-0 rounded-md border border-line bg-soft px-1.5 text-[11px] font-semibold md:block">Ctrl K</kbd>
      </button>
      <div className="flex-1" />
      <SyncBadge className="hidden md:inline-flex" />
      <span className={cn('hidden rounded-full px-3 py-1.5 text-[11px] font-bold xl:block', portal === 'hr' ? 'bg-brand-50 text-brand-800' : 'bg-slate-50 text-slate-700')}>{portal === 'hr' ? 'HR Admin' : 'Management'}</span>
      <ThemeToggle />
      <Link href={portal === 'hr' ? '/hr/help' : '/mgmt/copilot'} className="hidden rounded-xl border border-line bg-white p-2 transition hover:bg-soft sm:block" aria-label="Help"><HelpCircle className="h-[18px] w-[18px] text-body" /></Link>
      <Link href={portal === 'hr' ? '/hr/notifications' : '/mgmt/approvals'} className="relative rounded-xl border border-line bg-white p-2 transition hover:bg-soft" aria-label="Notifications">
        <Bell className="h-[18px] w-[18px] text-body" />{portal === 'hr' && hrUnread > 0 ? <span className="absolute -right-1 -top-1 min-w-[18px] rounded-full bg-red-500 px-1 text-center text-[10px] font-bold leading-[18px] text-white">{hrUnread}</span> : !readAll && <span className="absolute right-1.5 top-1.5 h-2 w-2 animate-pulsering rounded-full bg-red-500" />}
      </Link>
      <button onClick={onRail} className="hidden rounded-xl border border-line bg-white p-2 transition hover:bg-soft lg:block" aria-label="Show or hide the shortcuts panel" title="Shortcuts panel"><PanelRight className="h-[18px] w-[18px] text-body" /></button>
      <div className="relative">
        <button onClick={() => setMenu(!menu)} className="flex items-center gap-2 rounded-2xl border border-line bg-white p-1 transition hover:bg-soft sm:pr-2.5">
          <Avatar name={acc.name} size={32} />
          <div className="hidden max-w-[140px] text-left lg:block"><div className="truncate text-[12px] font-bold leading-tight">{acc.name}</div><div className="truncate whitespace-nowrap text-[10px] text-muted">{acc.title}</div></div>
          <ChevronDown className="hidden h-4 w-4 text-muted lg:block" />
        </button>
        <AnimatePresence>
          {menu && (
            <motion.div initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6 }} className="absolute right-0 top-12 w-64 rounded-2xl border border-line bg-white p-1.5 shadow-pop">
              <div className="px-3 py-2"><div className="text-[13px] font-bold">{acc.name}</div><div className="text-[11px] text-muted">{email || 'Signed in'} · Budgetree Technology</div></div>
              {portal === 'hr' && <button onClick={() => { setMenu(false); router.push('/hr/settings'); }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-[13px] hover:bg-soft"><Settings className="h-4 w-4" />Settings</button>}
              <button onClick={() => { setMenu(false); window.open('/app', '_blank'); }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-[13px] hover:bg-soft"><Sparkles className="h-4 w-4" />Open employee app</button>
              <button onClick={() => { resetApp(); resetEng(); resetCloud(); setMenu(false); toast.success('Demo data reset', { description: 'Reset on every connected device' }); }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-[13px] hover:bg-soft"><RotateCcw className="h-4 w-4" />Reset demo data</button>
              <button onClick={() => { logout(); router.replace('/'); toast('Signed out'); }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-[13px] text-red-600 hover:bg-red-50"><LogOut className="h-4 w-4" />Sign out</button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}

function Palette({ portal }: { portal: Portal }) {
  const { palette, setPalette } = useUI();
  const people = useApp((s) => s.people);
  const router = useRouter();
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette(!palette); } };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [palette, setPalette]);
  const go = (h: string) => { setPalette(false); router.push(h); };
  const items = (portal === 'hr' ? [...HR_PINNED, ...HR_NAV.flatMap((g) => g.items)] : [...MG_PINNED, ...MG_NAV.flatMap((g) => g.items)]);
  const actions = portal === 'hr' ? [['Run payroll', '/hr/payroll'], ['Add staff', '/hr/team?add=1'], ['Recognize someone', '/hr/recognition?give=1'], ['Approve requests', '/hr/requests'], ['Download reports', '/hr/reports']] : [['Review approvals', '/mgmt/approvals'], ['Allocate budget', '/mgmt/budgets'], ['Recognize someone', '/mgmt/recognition?give=1'], ['Download reports', '/mgmt/reports']];
  const head = '[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-bold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:text-muted';
  const row = 'flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2.5 text-[13px] data-[selected=true]:bg-brand-50 data-[selected=true]:text-brand-800';
  return (
    <AnimatePresence>
      {palette && (
        <motion.div className="fixed inset-0 z-[60] flex items-start justify-center p-4 pt-[12vh]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-ink/40 backdrop-blur-sm" onClick={() => setPalette(false)} />
          <motion.div initial={{ scale: 0.96, y: -10 }} animate={{ scale: 1, y: 0 }} className="relative w-full max-w-xl overflow-hidden rounded-3xl bg-white shadow-pop">
            <Command label="Search">
              <div className="flex items-center gap-2 border-b border-line px-4"><Search className="h-4 w-4 text-muted" /><Command.Input autoFocus placeholder="Search pages, people, actions" className="h-14 flex-1 bg-transparent text-[14px] outline-none" /><kbd className="rounded border border-line px-1.5 text-[11px] text-muted">ESC</kbd></div>
              <Command.List className="max-h-[60vh] overflow-y-auto p-2">
                <Command.Empty className="p-6 text-center text-sm text-muted">No results</Command.Empty>
                <Command.Group heading="Quick actions" className={head}>{actions.map(([n, h]) => <Command.Item key={n} onSelect={() => go(h)} className={row}><Sparkles className="h-4 w-4" />{n}</Command.Item>)}</Command.Group>
                <Command.Group heading="Pages" className={head}>{items.map((it) => <Command.Item key={it.href} onSelect={() => go(it.href)} className={row}><it.icon className="h-4 w-4" />{it.name}</Command.Item>)}</Command.Group>
                <Command.Group heading="People" className={head}>
                  {people.map((p) => <Command.Item key={p.id} value={p.name + ' ' + p.role + ' ' + p.id} onSelect={() => go(portal === 'hr' ? '/hr/team/profile?id=' + p.id : '/mgmt/workforce?q=' + encodeURIComponent(p.name))} className={row}><Avatar name={p.name} size={26} /><span className="font-semibold">{p.name}</span><span className="text-muted">{p.role}</span></Command.Item>)}
                </Command.Group>
              </Command.List>
            </Command>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Shows live toasts in the HR portal when employees punch or raise requests (syncs across tabs). */
function LiveNotifier() {
  const notes = useEngage((e) => e.hrNotes);
  const seen = useRef<Set<string> | null>(null);
  useEffect(() => {
    const h = (ev: StorageEvent) => { if (ev.key === 'budgetree-engage-v1') useEngage.persist.rehydrate(); else if (ev.key === 'budgetree-hr-v1') useApp.persist.rehydrate(); };
    window.addEventListener('storage', h); return () => window.removeEventListener('storage', h);
  }, []);
  useEffect(() => {
    if (!seen.current) { seen.current = new Set(notes.map((n) => n.id)); return; }
    notes.filter((n) => !seen.current!.has(n.id)).reverse().forEach((n) => {
      seen.current!.add(n.id);
      toast(n.text, { description: n.sub, icon: n.photo ? <img src={n.photo} alt="" className="h-8 w-8 rounded-full object-cover" /> : undefined, duration: 6000 });
    });
  }, [notes]);
  return null;
}

function Tour({ portal }: { portal: Portal }) {
  const key = 'budgetree-tour-' + portal;
  const [step, setStep] = useState(-1);
  useEffect(() => { try { if (!localStorage.getItem(key)) setStep(0); } catch {} }, [key]);
  const S = portal === 'hr'
    ? [['Welcome to Engage', 'Everything for people, payroll and culture lives here. Here is a 20-second tour.', Sparkles], ['Left: your modules', 'Grouped by area. Only the section you are in stays open, so the menu never gets crowded.', Menu], ['Centre: your work', 'Home shows what needs you today, sorted by urgency. Click any item to act on it.', Home], ['Right: shortcuts & people', 'Quick actions, your payouts wallet, today’s celebrations and notifications.', PanelRight], ['Find anything fast', 'Press Ctrl K to search pages, people and actions. Switch light or dark mode from the top bar.', Search]]
    : [['Welcome, leadership', 'A calm view of people, cost and culture - and the decisions that need you.', Sparkles], ['Approvals first', 'Payroll release, salary revisions, new hires and budgets wait in Approvals.', CheckSquare], ['Control what others see', 'Access & features lets you turn HR modules and employee app features on or off with one tick.', ToggleRight], ['Find anything fast', 'Press Ctrl K to search. Switch light or dark mode from the top bar.', Search]];
  const close = () => { try { localStorage.setItem(key, '1'); } catch {} setStep(-1); };
  if (step < 0) return null;
  const [t, d, I] = S[step] as [string, string, any];
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center p-4 sm:items-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" onClick={close} />
      <motion.div key={step} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }} className="relative w-full max-w-md overflow-hidden rounded-3xl border border-line bg-white p-6 shadow-pop">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold-soft text-gold"><I className="h-6 w-6" /></span>
        <div className="mt-4 text-lg font-extrabold text-ink">{t}</div><p className="mt-1 text-sm text-body">{d}</p>
        <div className="mt-6 flex items-center gap-3"><div className="flex flex-1 gap-1.5">{S.map((_, i) => <span key={i} className={cn('h-1.5 rounded-full transition-all', i === step ? 'w-6 bg-brand-600' : 'w-1.5 bg-line')} />)}</div>
          <button onClick={close} className="text-xs font-semibold text-muted hover:text-ink">Skip</button>
          <button onClick={() => (step === S.length - 1 ? close() : setStep(step + 1))} className="rounded-xl bg-brand-700 px-4 py-2 text-[13px] font-semibold text-white">{step === S.length - 1 ? 'Get started' : 'Next'}</button></div>
      </motion.div>
    </div>
  );
}

function Loading() {
  return <div className="flex h-screen items-center justify-center bg-canvas"><div className="flex flex-col items-center gap-4"><BrandMark size={52} className="animate-pulse" /><BrandLogo className="h-5 opacity-70" /></div></div>;
}

function PortalShell({ portal, children }: { portal: Portal; children: ReactNode }) {
  const featHR = useEngage((e) => e.featHR); const sub = useEngage((e) => e.sub);
  const [open, setOpen] = useState(false);
  const [rail, setRail] = useState(false);
  const [dock, setDock] = useState(true);
  useEffect(() => { try { setDock(localStorage.getItem('bt-rail') !== '0'); } catch {} }, []);
  const toggleRail = () => { if (typeof window !== 'undefined' && window.innerWidth >= 1440) { const v = !dock; setDock(v); try { localStorage.setItem('bt-rail', v ? '1' : '0'); } catch {} } else setRail(true); };
  const [collapsed, setCollapsed] = useState(false);
  const path = usePathname();
  useEffect(() => { setOpen(false); setRail(false); }, [path]);
  const w = collapsed ? 84 : 256;
  const lock = missing(sub, path);
  return (
    <div className="min-h-screen bg-canvas">
      <aside style={{ width: w }} className="fixed inset-y-0 left-0 z-40 hidden p-3 pr-0 transition-[width] duration-300 lg:block">
        <div className="h-full rounded-[26px] border border-line bg-white shadow-card"><Sidebar portal={portal} collapsed={collapsed} setCollapsed={setCollapsed} /></div>
      </aside>
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} />
            <motion.aside initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }} transition={{ type: 'spring', stiffness: 320, damping: 34 }} className="absolute inset-y-0 left-0 w-[272px] bg-white">
              <button onClick={() => setOpen(false)} className="absolute right-3 top-5 z-10 rounded-lg p-1.5 hover:bg-soft" aria-label="Close menu"><X className="h-4 w-4" /></button>
              <Sidebar portal={portal} collapsed={false} onNavigate={() => setOpen(false)} />
            </motion.aside>
          </motion.div>
        )}
        {rail && (
          <motion.div className="fixed inset-0 z-50 min-[1440px]:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-ink/30" onClick={() => setRail(false)} />
            <motion.aside initial={{ x: 340 }} animate={{ x: 0 }} exit={{ x: 340 }} transition={{ type: 'spring', stiffness: 320, damping: 34 }} className="absolute inset-y-0 right-0 w-[330px] overflow-y-auto bg-canvas p-4">
              <RightRail portal={portal} onClose={() => setRail(false)} />
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
      <div className={cn('pb-28 lg:pb-12 transition-[padding] duration-300 lg:pl-[var(--sb)]', dock && 'min-[1440px]:pr-[300px] min-[1660px]:pr-[336px]')} style={{ ['--sb' as any]: `${w + 16}px` }}>
        <Topbar portal={portal} onMenu={() => setOpen(true)} onRail={toggleRail} />
        <div className="mx-auto max-w-[1400px] px-3 pt-[80px] min-[1800px]:max-w-[1680px] min-[2300px]:max-w-[2000px] sm:px-4 md:px-6 lg:pt-[92px] [overflow-x:clip]">
          <main>{portal === 'hr' && path !== '/hr' && blocked(featHR, path) ? <ModuleOff /> : lock ? <UpgradeWall need={lock} /> : children}</main>
        </div>
      </div>
      {dock && <aside className="fixed inset-y-0 right-0 hidden w-[300px] overflow-y-auto p-3 pl-1 min-[1440px]:block min-[1660px]:w-[336px] no-scrollbar"><div className="pt-[80px]"><RightRail portal={portal} /></div></aside>}
      <Palette portal={portal} />
      <Tour portal={portal} />
      {portal === 'hr' && <LiveNotifier />}
      <MobileTabs portal={portal} onMenu={() => setOpen(true)} />
    </div>
  );
}

function MobileTabs({ portal, onMenu }: { portal: Portal; onMenu: () => void }) {
  const path = usePathname(); const { setPalette } = useUI();
  const hrN = useEngage((e) => e.hrNotes.filter((n) => !n.read).length);
  const pend = useEngage((e) => e.empReqs.filter((r) => r.status === 'Pending').length);
  const tabs = portal === 'hr'
    ? [{ h: '/hr', l: 'Home', i: LDash }, { h: '/hr/requests', l: 'Requests', i: InboxI, n: pend }, { h: '/hr/attendance', l: 'Attendance', i: CalChk }, { h: '/hr/notifications', l: 'Alerts', i: BellI, n: hrN }]
    : [{ h: '/mgmt', l: 'Home', i: LDash }, { h: '/mgmt/hr-monitor', l: 'HR monitor', i: Eye }, { h: '/mgmt/hr-team', l: 'HR team', i: CalChk }, { h: '/mgmt/access', l: 'Access', i: ShieldI }];
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[max(env(safe-area-inset-bottom),6px)] backdrop-blur-xl lg:hidden">
      <div className="mx-auto flex max-w-lg items-stretch justify-around px-1 pt-1.5">
        {tabs.map((t) => { const on = t.h === '/hr' || t.h === '/mgmt' ? path === t.h : path.startsWith(t.h); return (
          <Link key={t.h} href={t.h} className="relative flex flex-1 flex-col items-center gap-0.5 py-1.5">
            {on && <span className="absolute -top-1.5 h-[3px] w-8 rounded-full bg-brand-600" />}
            <span className="relative"><t.i className={cn('h-[22px] w-[22px]', on ? 'text-brand-700' : 'text-muted')} strokeWidth={on ? 2.2 : 1.8} />{!!(t as any).n && <span className="absolute -right-2 -top-1 min-w-[16px] rounded-full bg-red-600 px-1 text-center text-[9px] font-bold leading-4 text-white">{Math.min((t as any).n, 99)}</span>}</span>
            <span className={cn('text-[10.5px] font-semibold', on ? 'text-brand-700' : 'text-muted')}>{t.l}</span>
          </Link>); })}
        <button onClick={onMenu} className="flex flex-1 flex-col items-center gap-0.5 py-1.5"><MenuI className="h-[22px] w-[22px] text-muted" strokeWidth={1.8} /><span className="text-[10.5px] font-semibold text-muted">Menu</span></button>
      </div>
    </nav>
  );
}

function MonitorBar() {
  return (
    <div className="mb-5 flex flex-wrap items-center gap-2 rounded-2xl border border-gold/30 bg-gold-soft px-4 py-2.5 text-[13px] text-ink">
      <Eye className="h-4 w-4 text-gold" /><b>Monitoring the HR workspace</b><span className="text-body">You see exactly what HR sees. Actions you take are recorded in the audit log.</span>
      <Link href="/mgmt/hr-monitor" className="ml-auto text-xs font-bold text-brand-700">HR monitor →</Link>
    </div>
  );
}

export function ModuleOff({ app }: { app?: boolean }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex h-16 w-16 items-center justify-center rounded-3xl bg-gold-soft text-gold"><Lock className="h-7 w-7" /></motion.div>
      <div className="mt-4 text-lg font-extrabold text-ink">This feature is turned off</div>
      <div className="mt-1 max-w-sm text-sm text-muted">Your management team has switched this module off for {app ? 'employees' : 'the HR portal'}. Contact them if you need access.</div>
      <Link href={app ? '/app' : '/hr'} className="mt-5 rounded-xl bg-brand-700 px-4 py-2 text-sm font-semibold text-white">Go home</Link>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const path = usePathname();
  const router = useRouter();
  const portal = useSession((s) => s.portal);
  useEffect(() => setMounted(true), []);
  const want: Portal | null = path.startsWith('/hr') ? 'hr' : path.startsWith('/mgmt') ? 'mgmt' : null;
  // Management may open HR modules in monitor mode; HR can never open management pages.
  const allowed = portal === want || (portal === 'mgmt' && want === 'hr' && path !== '/hr');
  useEffect(() => {
    if (!mounted || !want) return;
    if (!portal) router.replace('/?next=' + encodeURIComponent(path));
    else if (!allowed) router.replace('/' + portal);
  }, [mounted, want, portal, path, router, allowed]);
  if (!mounted) return <Loading />;
  if (path.startsWith('/app')) return <EmployeeAppShell>{children}</EmployeeAppShell>;
  if (!want) return <>{children}</>;
  if (!allowed || !portal) return <Loading />;
  return <PortalShell portal={portal}>{portal === 'mgmt' && want === 'hr' && <MonitorBar />}{children}</PortalShell>;
}

export function PageHeader({ title, sub, actions, back, tag, person }: { title: ReactNode; sub?: ReactNode; actions?: ReactNode; back?: string; tag?: ReactNode; person?: string }) {
  const router = useRouter();
  return (
    <div className="mb-5 flex flex-wrap items-center gap-3 sm:mb-6">
      {back && <button onClick={() => router.push(back)} aria-label="Back" className="flex h-10 w-10 items-center justify-center rounded-2xl border border-line bg-white transition hover:-translate-x-0.5 hover:bg-soft"><ChevronRight className="h-4 w-4 rotate-180" /></button>}
      {person && <Avatar name={person} size={46} />}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2.5"><h1 className="text-[22px] font-extrabold tracking-tight text-ink sm:text-[26px]">{title}</h1>{tag}</div>
        {sub && <p className="mt-0.5 text-[13px] text-muted">{sub}</p>}
      </div>
      {actions && <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:gap-2.5">{actions}</div>}
    </div>
  );
}

export { Badge };
