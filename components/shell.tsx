'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Command } from 'cmdk';
import {
  Home, Activity, Bell, Users, BookUser, Network, UserPlus, UserMinus, Briefcase, Clock, CalendarDays, LayoutGrid, CalendarHeart,
  Wallet, FileText, IndianRupee, CreditCard, ShieldCheck, Star, Target, Award, Gift, MessageSquare, Cake, Inbox, BarChart3, LifeBuoy,
  Settings, Search, HelpCircle, Megaphone, ChevronDown, Menu, X, ChevronRight, Sparkles, RotateCcw, LogOut,
} from 'lucide-react';
import { ReactNode, useEffect, useState } from 'react';
import { useApp, useUI } from '@/lib/store';
import { inr } from '@/lib/data';
import { Avatar, cn, Badge } from './ui';
import { toast } from 'sonner';

export const NAV: { sec: string; items: { name: string; href: string; icon: any; badge?: string }[] }[] = [
  { sec: 'Overview', items: [{ name: 'Dashboard', href: '/', icon: Home }, { name: 'Activity Feed', href: '/activity', icon: Activity }, { name: 'Notifications', href: '/notifications', icon: Bell, badge: 'notif' }, { name: 'Announcements', href: '/announcements', icon: Megaphone }] },
  { sec: 'People', items: [{ name: 'My Team', href: '/team', icon: Users }, { name: 'Employee Directory', href: '/directory', icon: BookUser }, { name: 'Org Chart', href: '/org-chart', icon: Network }, { name: 'Onboarding', href: '/onboarding', icon: UserPlus }, { name: 'Offboarding', href: '/offboarding', icon: UserMinus }, { name: 'Assets', href: '/assets', icon: Briefcase }] },
  { sec: 'Attendance & Leave', items: [{ name: 'Attendance', href: '/attendance', icon: Clock }, { name: 'Leave Management', href: '/leave', icon: CalendarDays }, { name: 'Shifts & Breaks', href: '/shifts', icon: LayoutGrid }, { name: 'Holiday Calendar', href: '/holidays', icon: CalendarHeart }] },
  { sec: 'Payroll & Finance', items: [{ name: 'Payroll', href: '/payroll', icon: Wallet }, { name: 'Payslips', href: '/payslips', icon: FileText }, { name: 'Loans & Advances', href: '/loans', icon: IndianRupee }, { name: 'Expenses', href: '/expenses', icon: CreditCard }, { name: 'Compliance', href: '/compliance', icon: ShieldCheck }] },
  { sec: 'Performance & Engagement', items: [{ name: 'Performance', href: '/performance', icon: Star }, { name: 'Goals & KPIs', href: '/goals', icon: Target }, { name: 'Rewards & Recognition', href: '/rewards', icon: Award }, { name: 'Gift Management', href: '/gifts', icon: Gift }, { name: 'Surveys', href: '/surveys', icon: MessageSquare }, { name: 'Celebrations', href: '/celebrations', icon: Cake }] },
  { sec: 'Administration', items: [{ name: 'Requests', href: '/requests', icon: Inbox, badge: 'req' }, { name: 'Reports & Analytics', href: '/reports', icon: BarChart3 }, { name: 'Helpdesk', href: '/helpdesk', icon: LifeBuoy }, { name: 'Billing & Wallet', href: '/billing', icon: Wallet }, { name: 'Settings', href: '/settings', icon: Settings }] },
];

export function usePendingCount() {
  const s = useApp();
  const c = (o: Record<string, string>) => Object.values(o).filter((v) => v === 'Pending').length;
  return c(s.leaveStatus) + c(s.claimStatus) + c(s.regStatus) + c(s.advStatus);
}

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  const wallet = useApp((s) => s.wallet);
  const readAll = useApp((s) => s.readAll);
  const pending = usePendingCount();
  const { openAddFunds } = useUI();
  const active = (href: string) => (href === '/' ? path === '/' : path.startsWith(href));
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 pb-4 pt-5">
        <motion.div whileHover={{ rotate: -8, scale: 1.05 }} className="flex h-10 w-10 items-center justify-center rounded-[11px] bg-brand shadow-glow"><Users className="h-5 w-5 text-white" /></motion.div>
        <div>
          <div className="flex items-center gap-2"><span className="text-[15px] font-bold">Budgetree HR</span><span className="rounded-full bg-amber-50 px-2 py-px text-[9px] font-bold text-amber-700">ADMIN</span></div>
          <div className="text-[11px] text-muted">Human Resource Management</div>
        </div>
      </div>
      <nav className="no-scrollbar flex-1 overflow-y-auto px-3 pb-3">
        {NAV.map((g) => (
          <div key={g.sec} className="mb-2">
            <div className="px-2.5 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wider text-muted">{g.sec}</div>
            {g.items.map((it) => {
              const on = active(it.href);
              const badge = it.badge === 'req' ? pending : it.badge === 'notif' ? (readAll ? 0 : 6) : 0;
              return (
                <Link key={it.href} href={it.href} onClick={onNavigate} className={cn('group relative flex items-center gap-2.5 rounded-[9px] px-3 py-[7px] text-[13px] font-semibold transition-colors', on ? 'text-white' : 'text-body hover:bg-soft hover:text-ink')}>
                  {on && <motion.span layoutId="nav-active" className="absolute inset-0 rounded-[9px] bg-brand shadow-glow" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
                  <it.icon className="relative h-4 w-4 transition-transform group-hover:scale-110" />
                  <span className="relative flex-1 truncate">{it.name}</span>
                  {badge > 0 && <span className={cn('relative rounded-full px-1.5 text-[10px] font-bold', on ? 'bg-white text-red-600' : 'bg-red-50 text-red-600')}>{badge}</span>}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <button onClick={() => openAddFunds()} className="group mx-3 mb-4 flex items-center gap-3 rounded-xl border border-line bg-brand-100 p-3 text-left transition hover:shadow-glow">
        <Wallet className="h-4 w-4 text-brand-700" />
        <div className="flex-1">
          <div className="text-[11px] font-medium text-body">Budgetree Payouts wallet</div>
          <motion.div key={wallet} initial={{ scale: 1.08, color: '#0DA678' }} animate={{ scale: 1, color: '#065F46' }} className="text-[15px] font-bold">{inr(wallet, true)}</motion.div>
        </div>
        <ChevronRight className="h-4 w-4 text-brand-700 transition-transform group-hover:translate-x-1" />
      </button>
    </div>
  );
}

function Topbar({ onMenu }: { onMenu: () => void }) {
  const { setPalette } = useUI();
  const pending = usePendingCount();
  const readAll = useApp((s) => s.readAll);
  const reset = useApp((s) => s.reset);
  const [menu, setMenu] = useState(false);
  const router = useRouter();
  return (
    <header className="sticky top-0 z-30 -mx-4 mb-5 bg-canvas/80 px-4 pb-3 pt-4 backdrop-blur-md md:-mx-7 md:px-7">
      <div className="flex items-center gap-2.5 rounded-2xl border border-line bg-white p-2.5 shadow-card">
        <button onClick={onMenu} className="rounded-lg p-2 hover:bg-soft lg:hidden" aria-label="Open menu"><Menu className="h-5 w-5" /></button>
        <button onClick={() => setPalette(true)} className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-[10px] border border-line2 bg-soft px-3 text-[13px] text-muted transition hover:border-brand-300 md:max-w-[340px]">
          <Search className="h-4 w-4 shrink-0" /><span className="truncate">Search employees, payroll, requests…</span>
          <kbd className="ml-auto hidden rounded-md border border-line bg-white px-1.5 text-[11px] font-semibold sm:block">⌘K</kbd>
        </button>
        <div className="flex-1" />
        <Link href="/requests" className="hidden items-center gap-2 rounded-[10px] border border-line px-3 py-2 text-xs font-semibold transition hover:border-brand-300 md:flex">
          <Inbox className="h-4 w-4 text-brand-700" />Pending requests
          <motion.span key={pending} initial={{ scale: 1.4 }} animate={{ scale: 1 }} className="rounded-full bg-red-600 px-1.5 text-[10px] font-bold text-white">{pending}</motion.span>
        </Link>
        <div className="hidden items-center gap-2 rounded-[10px] border border-line2 bg-soft px-3 py-2 text-xs font-semibold text-body xl:flex"><CalendarDays className="h-4 w-4 text-brand-700" />Tue, 1 Dec 2026</div>
        <Link href="/help" className="rounded-[10px] border border-line p-2 transition hover:bg-soft" aria-label="Help"><HelpCircle className="h-[18px] w-[18px] text-body" /></Link>
        <Link href="/notifications" className="relative rounded-[10px] border border-line p-2 transition hover:bg-soft" aria-label="Notifications">
          <Bell className="h-[18px] w-[18px] text-body" />{!readAll && <span className="absolute right-1.5 top-1.5 h-2 w-2 animate-pulsering rounded-full bg-red-600" />}
        </Link>
        <div className="relative">
          <button onClick={() => setMenu(!menu)} className="flex items-center gap-2.5 rounded-[10px] py-1 pl-1 pr-2 transition hover:bg-soft">
            <Avatar name="Aditi Verma" size={34} />
            <div className="hidden text-left sm:block"><div className="text-[13px] font-bold leading-tight">Aditi Verma</div><div className="text-[11px] text-muted">HR Admin</div></div>
            <ChevronDown className="h-4 w-4 text-muted" />
          </button>
          <AnimatePresence>
            {menu && (
              <motion.div initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6 }} className="absolute right-0 top-12 w-60 rounded-xl border border-line bg-white p-1.5 shadow-pop">
                <div className="px-3 py-2"><div className="text-[13px] font-bold">Budgetree Technology Pvt. Ltd.</div><div className="text-[11px] text-muted">Company code BT-2019 · Growth plan</div></div>
                <button onClick={() => { setMenu(false); router.push('/settings'); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[13px] hover:bg-soft"><Settings className="h-4 w-4" />Settings</button>
                <button onClick={() => { reset(); setMenu(false); toast.success('Demo data reset'); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[13px] hover:bg-soft"><RotateCcw className="h-4 w-4" />Reset demo data</button>
                <button onClick={() => { setMenu(false); toast('Logged out (demo)'); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[13px] text-red-600 hover:bg-red-50"><LogOut className="h-4 w-4" />Log out</button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}

function Palette() {
  const { palette, setPalette } = useUI();
  const people = useApp((s) => s.people);
  const router = useRouter();
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette(!palette); } };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [palette, setPalette]);
  const go = (h: string) => { setPalette(false); router.push(h); };
  return (
    <AnimatePresence>
      {palette && (
        <motion.div className="fixed inset-0 z-[60] flex items-start justify-center p-4 pt-[12vh]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-ink/40 backdrop-blur-sm" onClick={() => setPalette(false)} />
          <motion.div initial={{ scale: 0.96, y: -10 }} animate={{ scale: 1, y: 0 }} className="relative w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-pop">
            <Command label="Search">
              <div className="flex items-center gap-2 border-b border-line px-4"><Search className="h-4 w-4 text-muted" /><Command.Input autoFocus placeholder="Search pages, employees, actions…" className="h-14 flex-1 bg-transparent text-[14px] outline-none" /><kbd className="rounded border border-line px-1.5 text-[11px] text-muted">ESC</kbd></div>
              <Command.List className="max-h-[60vh] overflow-y-auto p-2">
                <Command.Empty className="p-6 text-center text-sm text-muted">No results</Command.Empty>
                <Command.Group heading="Quick actions" className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-bold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:text-muted">
                  {[['Run payroll', '/payroll?tab=Run Payroll'], ['Add staff', '/team?add=1'], ['Add funds to wallet', '/billing?funds=1'], ['Approve requests', '/requests'], ['Download reports', '/reports']].map(([n, h]) => (
                    <Command.Item key={n} onSelect={() => go(h)} className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2.5 text-[13px] data-[selected=true]:bg-brand-100 data-[selected=true]:text-brand-800"><Sparkles className="h-4 w-4" />{n}</Command.Item>
                  ))}
                </Command.Group>
                <Command.Group heading="Pages" className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-bold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:text-muted">
                  {NAV.flatMap((g) => g.items).map((it) => (
                    <Command.Item key={it.href} onSelect={() => go(it.href)} className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2.5 text-[13px] data-[selected=true]:bg-brand-100 data-[selected=true]:text-brand-800"><it.icon className="h-4 w-4" />{it.name}</Command.Item>
                  ))}
                </Command.Group>
                <Command.Group heading="Employees" className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-bold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:text-muted">
                  {people.map((p) => (
                    <Command.Item key={p.id} value={p.name + ' ' + p.role + ' ' + p.id} onSelect={() => go('/team/profile?id=' + p.id)} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] data-[selected=true]:bg-brand-100">
                      <Avatar name={p.name} size={26} /><span className="font-semibold">{p.name}</span><span className="text-muted">{p.role} · {p.id}</span>
                    </Command.Item>
                  ))}
                </Command.Group>
              </Command.List>
            </Command>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => setMounted(true), []);
  useEffect(() => setOpen(false), [path]);
  if (!mounted) {
    return (
      <div className="flex h-screen items-center justify-center bg-canvas">
        <div className="flex items-center gap-3"><div className="h-10 w-10 animate-pulse rounded-xl bg-brand" /><span className="text-sm font-semibold text-body">Loading Budgetree HR…</span></div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-canvas bg-mesh">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[256px] border-r border-line bg-white lg:block"><Sidebar /></aside>
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} />
            <motion.aside initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }} transition={{ type: 'spring', stiffness: 320, damping: 34 }} className="absolute inset-y-0 left-0 w-[264px] bg-white">
              <button onClick={() => setOpen(false)} className="absolute right-3 top-5 rounded-lg p-1.5 hover:bg-soft" aria-label="Close menu"><X className="h-4 w-4" /></button>
              <Sidebar onNavigate={() => setOpen(false)} />
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="px-4 pb-10 md:px-7 lg:ml-[256px]">
        <Topbar onMenu={() => setOpen(true)} />
        <AnimatePresence mode="wait">
          <motion.main key={path} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>
            {children}
          </motion.main>
        </AnimatePresence>
      </div>
      <Palette />
    </div>
  );
}

export function PageHeader({ title, sub, actions, back, tag, person }: { title: ReactNode; sub?: ReactNode; actions?: ReactNode; back?: string; tag?: ReactNode; person?: string }) {
  const router = useRouter();
  return (
    <div className="mb-5 flex flex-wrap items-center gap-3">
      {back && <button onClick={() => router.push(back)} aria-label="Back" className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-line bg-white transition hover:-translate-x-0.5 hover:bg-soft"><ChevronRight className="h-4 w-4 rotate-180" /></button>}
      {person && <Avatar name={person} size={44} />}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2.5"><h1 className="text-2xl font-bold tracking-tight">{title}</h1>{tag}</div>
        {sub && <p className="mt-0.5 text-[13px] text-muted">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

export { Badge };
