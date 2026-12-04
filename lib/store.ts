'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { audit } from './audit';
import { hrSelfApproval, HR_SELF_MSG } from './hrteam';
import { toast } from 'sonner';
import { PEOPLE, Person, LEAVE_REQUESTS, CLAIMS, REGULARIZATIONS, ADVANCE_REQUESTS, ANNOUNCEMENTS, ASSETS } from './data';

export type Txn = { id: string; title: string; amount: number; date: string; method: string; status: 'Success' | 'Processing' | 'Failed'; utr?: string };
type PayState = { finalized: boolean; paid: boolean; utr?: string; advance: number; incentive: number; reimb: number };

type Status = 'Pending' | 'Approved' | 'Rejected';

export type AppState = {
  wallet: number;
  txns: Txn[];
  people: Person[];
  payroll: Record<string, PayState>;
  leaveStatus: Record<string, Status>;
  claimStatus: Record<string, Status>;
  regStatus: Record<string, Status>;
  advStatus: Record<string, Status>;
  plan: { name: string; seats: number; renews: string; addOns: string[] };
  settings: Record<string, boolean>;
  autopay: boolean;
  devices: number;
  announcements: typeof ANNOUNCEMENTS;
  assets: typeof ASSETS;
  readAll: boolean;
  // actions
  debit: (amt: number, title: string, method?: string, utr?: string) => string;
  credit: (amt: number, title: string, method: string) => string;
  updatePerson: (id: string, patch: Partial<Person>) => void;
  addPerson: (p: Person) => void;
  setPay: (id: string, patch: Partial<PayState>) => void;
  setStatus: (kind: 'leaveStatus' | 'claimStatus' | 'regStatus' | 'advStatus', id: string, s: Status) => void;
  toggle: (key: string, val?: boolean) => void;
  set: (patch: Partial<AppState>) => void;
  reset: () => void;
};

const now = () => new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
export const txnId = (p = 'BTP') => p + Math.floor(10000000 + Math.random() * 89999999);

const initial = () => ({
  wallet: 842500,
  txns: [
    { id: 'BTP88123401', title: 'Funds added via NEFT', amount: 500000, date: '28 Nov 2026, 11:02 am', method: 'NEFT · HDFC ••••7781', status: 'Success' as const },
    { id: 'BTP88123377', title: 'Salary advance - Arjun Mehta', amount: -15000, date: '28 Nov 2026, 10:05 am', method: 'Wallet', status: 'Success' as const, utr: '432156789012' },
    { id: 'BTP88123355', title: 'Staff verification - Kabir Sethi', amount: -100, date: '15 Nov 2026, 04:12 pm', method: 'Wallet', status: 'Success' as const },
    { id: 'BTP88123301', title: 'Bank penny-drop - Kabir Sethi', amount: -10, date: '15 Nov 2026, 04:10 pm', method: 'Wallet', status: 'Success' as const },
  ],
  people: PEOPLE,
  payroll: Object.fromEntries(PEOPLE.map((p, i) => [p.id, { finalized: i === 0, paid: false, advance: i === 1 ? 15000 : i === 5 ? 10000 : 0, incentive: i === 8 ? 8000 : i === 9 ? 4000 : 0, reimb: i === 4 ? 3126 : i === 6 ? 259 : 0 }])),
  leaveStatus: Object.fromEntries(LEAVE_REQUESTS.map((l) => [l.id, 'Pending' as Status])),
  claimStatus: Object.fromEntries(CLAIMS.map((l) => [l.id, 'Pending' as Status])),
  regStatus: Object.fromEntries(REGULARIZATIONS.map((l) => [l.id, 'Pending' as Status])),
  advStatus: Object.fromEntries(ADVANCE_REQUESTS.map((l) => [l.id, 'Pending' as Status])),
  plan: { name: 'Growth', seats: 25, renews: '25 Feb 2029', addOns: [] as string[] },
  settings: { faceRecognition: true, deviceVerification: true, liveness: false, fakeGps: true, autoTds: true, roundOff: false, notifications: true, twoFactor: true, ticketVisibility: true, ewa: true, autoEmpId: true, customRoles: false, qr: false, kiosk: false },
  autopay: false,
  devices: 2,
  announcements: ANNOUNCEMENTS,
  assets: ASSETS,
  readAll: false,
});

export const useApp = create<AppState>()(
  persist(
    (set, get) => ({
      ...initial(),
      debit: (amt, title, method = 'Wallet', utr) => {
        const id = txnId();
        set((s) => ({ wallet: s.wallet - amt, txns: [{ id, title, amount: -amt, date: now(), method, status: 'Success', utr }, ...s.txns] }));
        audit('Paid', `${title} · ₹${amt.toLocaleString('en-IN')}`);
        return id;
      },
      credit: (amt, title, method) => {
        const id = txnId();
        set((s) => ({ wallet: s.wallet + amt, txns: [{ id, title, amount: amt, date: now(), method, status: 'Success' }, ...s.txns] }));
        return id;
      },
      updatePerson: (id, patch) => set((s) => ({ people: s.people.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),
      addPerson: (p) => { audit('Added employee', `${p.name} · ${p.role}`); return set((s) => ({ people: [...s.people, p], payroll: { ...s.payroll, [p.id]: { finalized: false, paid: false, advance: 0, incentive: 0, reimb: 0 } } })); },
      setPay: (id, patch) => set((s) => ({ payroll: { ...s.payroll, [id]: { ...s.payroll[id], ...patch } } })),
      setStatus: (kind, id, st) => { const src = [...LEAVE_REQUESTS, ...CLAIMS, ...REGULARIZATIONS, ...ADVANCE_REQUESTS].find((x: any) => x.id === id) as any; if (st !== 'Pending' && hrSelfApproval(src?.who, get().people)) { toast.error(HR_SELF_MSG); return; } audit(`${st} ${({ leaveStatus: 'leave', claimStatus: 'claim', regStatus: 'regularisation', advStatus: 'advance' } as Record<string, string>)[kind]}`, id); set((s) => ({ [kind]: { ...(s[kind] as Record<string, Status>), [id]: st } }) as Partial<AppState>); },
      toggle: (key, val) => set((s) => ({ settings: { ...s.settings, [key]: val ?? !s.settings[key] } })),
      set: (patch) => set(patch),
      reset: () => set(initial()),
    }),
    {
      name: 'budgetree-hr-v1',
      version: 1,
      migrate: (persisted) => persisted as AppState,
      merge: (persisted, current) => {
        const state = { ...current, ...(persisted as Partial<AppState> | undefined) };
        const ids = new Set(state.people.map((person) => person.id));
        return {
          ...state,
          people: [...PEOPLE.filter((person) => !ids.has(person.id)), ...state.people].map((person) =>
            person.manager === 'Aditi Verma' ? { ...person, manager: 'Anshul Malik' } : person
          ),
          announcements: state.announcements.map((announcement) =>
            announcement.by === 'Aditi Verma' ? { ...announcement, by: 'Anshul Malik' } : announcement
          ),
        };
      },
    }
  )
);

// ---------- UI store (not persisted) ----------
export type PaymentLine = { label: string; value: string };
export type PaymentRequest = {
  title: string;
  subtitle?: string;
  amount: number;
  lines?: PaymentLine[];
  purpose: string;
  icon?: string;
  source?: 'wallet' | 'gateway' | 'either';
  cta?: string;
  otp?: boolean;
  onSuccess?: (txnId: string) => void;
};

type UIState = {
  payment: PaymentRequest | null;
  addFunds: { suggested?: number } | null;
  upgrade: { feature: string; desc?: string } | null;
  palette: boolean;
  openPayment: (p: PaymentRequest) => void;
  closePayment: () => void;
  openAddFunds: (suggested?: number) => void;
  closeAddFunds: () => void;
  openUpgrade: (feature: string, desc?: string) => void;
  closeUpgrade: () => void;
  setPalette: (v: boolean) => void;
};

export const useUI = create<UIState>()((set) => ({
  payment: null,
  addFunds: null,
  upgrade: null,
  palette: false,
  openPayment: (p) => set({ payment: p }),
  closePayment: () => set({ payment: null }),
  openAddFunds: (suggested) => set({ addFunds: { suggested } }),
  closeAddFunds: () => set({ addFunds: null }),
  openUpgrade: (feature, desc) => set({ upgrade: { feature, desc } }),
  closeUpgrade: () => set({ upgrade: null }),
  setPalette: (v) => set({ palette: v }),
}));
