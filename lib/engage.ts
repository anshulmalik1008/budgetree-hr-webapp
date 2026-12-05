'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { audit } from './audit';
import { SEED_SITES } from './geo';
import { SEED_SUB } from './plans';
import { hrSelfApproval, HR_SELF_MSG } from './hrteam';
import { toast } from 'sonner';
import { useApp } from './store';

export type Punch = { t: string; photo: string; lat: number; lng: number; dist: number; acc: number; place: string };
export type Comment = { by: string; text: string; time: string };
export type FeedItem = {
  id: string; kind: 'recognition' | 'post' | 'media' | 'poll' | 'celebration' | 'announcement';
  by: string; time: string; text: string; likes: string[]; comments: Comment[];
  to?: string[]; award?: string; value?: string; points?: number; status?: 'Live' | 'Pending' | 'Revoked' | 'Rejected';
  media?: string; poll?: { t: string; votes: string[] }[]; group?: string; flagged?: boolean;
};
export type Award = { id: string; name: string; emoji: string; points: number; approval: boolean; active: boolean };
export type Item = { id: string; name: string; cat: string; pts: number; emoji: string; grad: string; enabled: boolean; brand?: string };
export type Order = { id: string; by: string; item: string; pts: number; cash: number; date: string; status: 'Delivered' | 'Processing' | 'Revoked'; code: string; kind: 'redeem' | 'gift'; to?: string };
export type Group = { id: string; name: string; desc: string; privacy: 'Public' | 'Private'; members: string[]; emoji: string; color: string };
export type EmpReq = { id: string; kind: 'leave' | 'claim' | 'advance' | 'regularize' | 'ticket'; who: string; title: string; detail: string; amount?: number; days?: number; date: string; status: 'Pending' | 'Approved' | 'Rejected' | 'Resolved' };
export type Nomination = { id: string; campaign: string; nominee: string; by: string; reason: string; votes: string[] };
export type Campaign = { id: string; name: string; award: string; ends: string; status: 'Live' | 'Draft' | 'Closed'; rule: string };
export type Incentive = { id: string; name: string; type: 'Sales' | 'Milestone' | 'Referral' | 'Project milestone' | 'L&D' | 'Fitness'; who: string; target: number; achieved: number; payout: number; status: 'In progress' | 'Earned' | 'Paid' };
export type Benefit = { id: string; name: string; cat: string; desc: string; value: string; enrolled: string[]; emoji: string };
export type BudgetReq = { id: string; dept: string; by: string; amount: number; reason: string; status: 'Pending' | 'Approved' | 'Rejected' };
export type MgmtApproval = { id: string; type: string; title: string; by: string; amount?: number; detail: string; status: 'Pending' | 'Approved' | 'Rejected'; date: string };

const t = () => new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
export const uid = (p: string) => p + '-' + Math.random().toString(36).slice(2, 8).toUpperCase();

const AWARDS: Award[] = [
  { id: 'aw1', name: 'Thank you', emoji: '🙏', points: 50, approval: false, active: true },
  { id: 'aw2', name: 'Team player', emoji: '🤝', points: 100, approval: false, active: true },
  { id: 'aw3', name: 'Customer hero', emoji: '🦸', points: 250, approval: false, active: true },
  { id: 'aw4', name: 'Innovator', emoji: '💡', points: 300, approval: false, active: true },
  { id: 'aw5', name: 'Star of the month', emoji: '🌟', points: 1000, approval: true, active: true },
  { id: 'aw6', name: 'Long service - 5 years', emoji: '🏅', points: 2500, approval: true, active: true },
];

const ARCH_PEOPLE = ['Kabir Sethi', 'Nisha Kapoor', 'Arjun Mehta', 'Riya Sen', 'Aman Verma', 'Meera Iyer', 'Farhan Ali', 'Kavya Menon', 'Pooja Nair', 'Ishita Rao', 'Gaurav Saini', 'Anshul Malik', 'Ananya Singh', 'Manish Tiwari', 'Neha Gupta', 'Siddharth Rao', 'Yash Agarwal', 'Sneha Kulkarni', 'Ritesh Kumar', 'Harsh Vardhan', 'Simran Kaur'];
const ARCH_TEXT: [string, string, string][] = [
  ['Thank you', 'Be transparent', 'Stayed back to fix the client report before the board call. Thank you!'],
  ['Team player', 'Win together', 'Covered three support shifts this week without being asked.'],
  ['Customer hero', 'Customer first', 'Turned an angry escalation into a renewal. The client called to say thanks.'],
  ['Innovator', 'Move fast', 'Automated the monthly GST reconciliation. Saves us two days every month.'],
  ['Thank you', 'Own it', 'Owned the office move end to end. Not a single laptop lost.'],
  ['Team player', 'Win together', 'Mentored both interns through their first production release.'],
  ['Customer hero', 'Customer first', 'Closed 40 dealer tickets in one day during the scheme launch.'],
  ['Innovator', 'Move fast', 'Built the gift card stock alert that stopped two stock-outs this month.'],
  ['Thank you', 'Be transparent', 'Clear, honest update on the delayed vendor payment. Made it easy for everyone.'],
  ['Team player', 'Own it', 'Jumped in on the Cyient order packing on a Sunday.'],
];
const MONTHS = ['Nov', 'Oct', 'Sep', 'Aug', 'Jul', 'Jun', 'May', 'Apr'];
const ARCH_POSTS: [FeedItem['kind'], string, string?][] = [
  ['post', 'Quarterly numbers are out: 34% growth in gifting revenue. Thank you all for an amazing quarter.'],
  ['celebration', 'Work anniversaries this week: three teammates cross the 2-year mark. Drop them a wish!'],
  ['media', 'Team cricket match on Sunday. Sales beat Engineering by 4 runs in the last over.', 'win'],
  ['post', 'Our Redemption Portal now has 500+ gift card brands. Try the new search on the Rewards shop.'],
  ['media', 'Navratri dandiya night at the office. Best dressed award went to the Finance team!', 'diwali'],
  ['celebration', 'Welcome aboard to our new joiners in Sales and Support. Say hello on the People page.'],
  ['post', 'Reminder: the office will close at 4 pm on Friday for the annual maintenance shutdown.'],
  ['media', 'Volunteering day at the government school in Kasna. 120 kits distributed.', 'team'],
];
const FEED_ARCHIVE: FeedItem[] = Array.from({ length: 72 }, (_, i) => {
  if (i % 4 === 3) { const [kind, text, media] = ARCH_POSTS[Math.floor(i / 4) % ARCH_POSTS.length]; const by = kind === 'celebration' ? 'Budgetree HR' : ARCH_PEOPLE[(i * 3) % ARCH_PEOPLE.length]; return { id: `FA-${i + 1}`, kind, by, text, media, time: `${String(27 - (i % 9) * 3).padStart(2, '0')} ${MONTHS[Math.floor(i / 9)]}, 11:${String((i * 7) % 60).padStart(2, '0')} am`, likes: ARCH_PEOPLE.filter((_, k) => (k + i) % 3 === 0), comments: i % 8 === 3 ? [{ by: ARCH_PEOPLE[(i + 5) % ARCH_PEOPLE.length], text: 'Love this!', time: 'Earlier' }] : [] }; }
  const [award, value, text] = ARCH_TEXT[i % ARCH_TEXT.length];
  const by = ARCH_PEOPLE[i % ARCH_PEOPLE.length]; const to = ARCH_PEOPLE[(i * 5 + 3) % ARCH_PEOPLE.length] === by ? ARCH_PEOPLE[(i + 1) % ARCH_PEOPLE.length] : ARCH_PEOPLE[(i * 5 + 3) % ARCH_PEOPLE.length];
  const pts = AWARDS.find((a) => a.name === award)!.points;
  return { id: `FA-${i + 1}`, kind: 'recognition', by, to: [to], award, value, points: pts, text, time: `${String(28 - (i % 9) * 3).padStart(2, '0')} ${MONTHS[Math.floor(i / 9)]}, 0${(i % 8) + 1}:30 pm`, likes: ARCH_PEOPLE.filter((_, k) => (k + i) % 4 === 0 && ARCH_PEOPLE[k] !== by), comments: [], status: 'Live' };
});
/** Demo punches for today so the live attendance views are never empty. */
function seedPunches() {
  const d = new Date(); const day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const rows: [string, string, string, string, number][] = [
    ['BT-115', 'ananya-singh', '07:55 am', 'Noida HQ, Sector 62', 25], ['BT-101', 'nisha-kapoor', '09:10 am', 'Noida HQ, Sector 62', 42],
    ['BT-119', 'manish-tiwari', '09:12 am', 'Greater Noida warehouse', 61], ['BT-122', 'ritesh-kumar', '09:05 am', 'Greater Noida warehouse', 37],
    ['BT-117', 'gaurav-saini', '09:31 am', 'Noida HQ, Sector 62', 54], ['BT-120', 'neha-gupta', '09:26 am', 'Noida HQ, Sector 62', 33],
    ['BT-118', 'kavya-menon', '09:40 am', 'Noida HQ, Sector 62', 71], ['BT-123', 'siddharth-rao', '09:58 am', 'Noida HQ, Sector 62', 88],
  ];
  const out: Record<string, Record<string, { in?: Punch; out?: Punch }>> = {};
  rows.forEach(([id, av, t, place, dist], i) => { out[id] = { [day]: { in: { t, photo: `/avatars/${av}.svg`, lat: 28.6273 + i * 0.0001, lng: 77.3725 + i * 0.0001, dist, acc: 8 + i, place } } }; });
  return out;
}

/** Keeps the user's own posts and reactions while adding newly seeded demo posts. */
function mergeFeed(cur: any, pers: any) {
  if (!pers?.feed) return {};
  const pf: FeedItem[] = pers.feed; const byId = new Map(pf.map((f) => [f.id, f]));
  const seedIds = new Set<string>(cur.feed.map((f: FeedItem) => f.id));
  const mine = pf.filter((f) => !seedIds.has(f.id) && !f.id.startsWith('FA-'));
  const loaded = pf.filter((f) => f.id.startsWith('FA-'));
  const feed = [...mine, ...cur.feed.map((f: FeedItem) => byId.get(f.id) || f), ...loaded];
  const have = new Set(feed.map((f) => f.id));
  return { feed, feedArchive: cur.feedArchive.filter((f: FeedItem) => !have.has(f.id)) };
}
const CATALOG: Item[] = [
  { id: 'c1', name: 'Amazon Pay gift card ₹500', cat: 'Gift cards', pts: 500, emoji: '🛍️', grad: 'from-amber-400 to-amber-500', enabled: true },
  { id: 'c2', name: 'Flipkart gift card ₹1,000', cat: 'Gift cards', pts: 1000, emoji: '📦', grad: 'from-sky-500 to-slate-600', enabled: true },
  { id: 'c3', name: 'Myntra gift card ₹1,000', cat: 'Gift cards', pts: 1000, emoji: '👗', grad: 'from-rose-500 to-rose-600', enabled: true },
  { id: 'c4', name: 'SuperGift multi-brand ₹2,000', cat: 'Gift cards', pts: 2000, emoji: '🎁', grad: 'from-emerald-700 to-emerald-400', enabled: true },
  { id: 'c5', name: 'Movie night for two', cat: 'Experiences', pts: 800, emoji: '🍿', grad: 'from-teal-500 to-teal-600', enabled: true },
  { id: 'c6', name: 'Spa session', cat: 'Experiences', pts: 2500, emoji: '💆', grad: 'from-teal-400 to-cyan-600', enabled: true },
  { id: 'c7', name: 'Wireless earbuds', cat: 'Merchandise', pts: 2999, emoji: '🎧', grad: 'from-slate-600 to-slate-900', enabled: true },
  { id: 'c8', name: 'Branded hoodie', cat: 'Merchandise', pts: 1499, emoji: '🧥', grad: 'from-green-600 to-teal-700', enabled: true },
  { id: 'c9', name: 'Smart water bottle', cat: 'Merchandise', pts: 899, emoji: '🥤', grad: 'from-cyan-400 to-blue-600', enabled: true },
  { id: 'c10', name: 'Digital gold ₹1,000', cat: 'Digital gold', pts: 1000, emoji: '🪙', grad: 'from-amber-400 to-amber-600', enabled: true },
  { id: 'c11', name: 'Mobile recharge ₹299', cat: 'Recharge & bills', pts: 299, emoji: '📱', grad: 'from-emerald-500 to-green-600', enabled: true },
  { id: 'c12', name: 'Donate a meal (10 meals)', cat: 'Donations', pts: 400, emoji: '🍲', grad: 'from-amber-400 to-red-500', enabled: true },
];

const initial = () => ({
  pointValue: 1, // ₹ per point
  points: { 'Riya Sen': 1850, 'Kabir Sethi': 4200, 'Arjun Mehta': 3100, 'Sara Khan': 2800, 'Nisha Kapoor': 2400, 'Dev Sharma': 1900, 'Meera Iyer': 1500, 'Aman Verma': 1200, 'Pooja Nair': 980, 'Rohan Gupta': 760, 'Ishita Rao': 1340, 'Karan Malhotra': 200 } as Record<string, number>,
  budgets: { 'Riya Sen': 600, 'Anshul Malik': 5000, 'CEO': 20000, 'Kabir Sethi': 1500, 'Arjun Mehta': 1500, 'Nisha Kapoor': 1500 } as Record<string, number>,
  deptBudgets: [
    { dept: 'Engineering', allocated: 60000, used: 38200 }, { dept: 'Sales', allocated: 45000, used: 41100 }, { dept: 'Operations', allocated: 30000, used: 12650 },
    { dept: 'Product', allocated: 25000, used: 14900 }, { dept: 'People', allocated: 20000, used: 9800 }, { dept: 'Finance', allocated: 15000, used: 4300 },
  ],
  awards: AWARDS,
  coreValues: ['Customer first', 'Own it', 'Move fast', 'Be transparent', 'Win together'],
  feedArchive: FEED_ARCHIVE,
  feed: [
    { id: 'F-1', kind: 'recognition', by: 'Anshul Malik', to: ['Kabir Sethi'], award: 'Customer hero', value: 'Customer first', points: 250, text: 'Zero failed payouts during the Diwali rush. 18,000 transfers, all on time!', time: '30 Nov, 06:10 pm', likes: ['Riya Sen', 'Nisha Kapoor', 'Arjun Mehta'], comments: [{ by: 'Arjun Mehta', text: 'Legend', time: '30 Nov, 06:30 pm' }], status: 'Live' },
    { id: 'F-2', kind: 'poll', by: 'Riya Sen', text: 'Where should we go for the year-end team outing?', time: '29 Nov, 11:00 am', likes: ['Meera Iyer'], comments: [], poll: [{ t: 'Rishikesh rafting', votes: ['Kabir Sethi', 'Dev Sharma', 'Aman Verma'] }, { t: 'Jaipur heritage trip', votes: ['Nisha Kapoor', 'Sara Khan'] }, { t: 'Go-karting + dinner', votes: ['Arjun Mehta'] }] },
    { id: 'F-3', kind: 'celebration', by: 'Budgetree HR', text: 'Riya Sen joined Budgetree 9 months ago today and Arjun Mehta completes 3 years tomorrow', time: '29 Nov, 09:00 am', likes: ['Anshul Malik', 'Kabir Sethi'], comments: [] },
    { id: 'F-4', kind: 'media', by: 'Nisha Kapoor', media: 'diwali', text: 'Diwali celebration at Noida HQ was amazing! Thanks to the People team', time: '10 Nov, 07:15 pm', likes: ['Riya Sen', 'Anshul Malik', 'Pooja Nair', 'Meera Iyer'], comments: [{ by: 'Riya Sen', text: 'Best rangoli ever!', time: '10 Nov, 08:00 pm' }] },
    { id: 'F-5', kind: 'recognition', by: 'Nisha Kapoor', to: ['Riya Sen'], award: 'Team player', value: 'Win together', points: 100, text: 'Onboarded 4 new joiners in one week and made everyone feel at home.', time: '05 Nov, 04:00 pm', likes: ['Anshul Malik'], comments: [], status: 'Live' },
    { id: 'F-6', kind: 'recognition', by: 'Arjun Mehta', to: ['Aman Verma'], award: 'Star of the month', value: 'Own it', points: 1000, text: 'Rebuilt the payout retry engine over a weekend. Failure rate down from 2% to 0.1%.', time: '01 Dec, 10:00 am', likes: [], comments: [], status: 'Pending' },
    { id: 'F-7', kind: 'post', by: 'Rohan Gupta', text: 'Selling my old cycle, barely used. DM if interested · Classifieds', time: '28 Nov, 01:00 pm', likes: [], comments: [], flagged: true },
    { id: 'F-8', kind: 'recognition', by: 'Kabir Sethi', to: ['Manish Tiwari', 'Divya Chauhan'], award: 'Team player', value: 'Win together', points: 100, text: 'Packed and shipped 2,400 Diwali hampers for Cyient in 3 days. Not one wrong address.', time: '04 Dec, 10:40 am', likes: ['Anshul Malik', 'Ritesh Kumar', 'Neha Gupta', 'Farhan Ali', 'Kavya Menon'], comments: [{ by: 'Anshul Malik', text: 'Incredible effort, team!', time: '04 Dec, 10:52 am' }, { by: 'Ritesh Kumar', text: 'Warehouse crew was on fire', time: '04 Dec, 11:05 am' }], status: 'Live' },
    { id: 'F-9', kind: 'celebration', by: 'Budgetree HR', text: 'Happy birthday Riya Sen! And a warm welcome to Kunal Bajaj who joins Inside Sales today.', time: '04 Dec, 09:00 am', likes: ['Nisha Kapoor', 'Arjun Mehta', 'Simran Kaur', 'Farah Qureshi', 'Anshul Malik', 'Yash Agarwal'], comments: [{ by: 'Farah Qureshi', text: 'Happy birthday Riya!', time: '04 Dec, 09:12 am' }] },
    { id: 'F-10', kind: 'recognition', by: 'Farhan Ali', to: ['Yash Agarwal'], award: 'Customer hero', value: 'Customer first', points: 250, text: 'Closed the AB InBev gifting deal after 4 rounds of revisions. Patience and great follow-up.', time: '03 Dec, 06:20 pm', likes: ['Kavya Menon', 'Mohit Yadav', 'Kunal Bajaj'], comments: [], status: 'Live' },
    { id: 'F-11', kind: 'post', by: 'Varun Khanna', text: 'New payout engine is live for all clients. Average transfer time is now under 6 seconds. Thanks to the backend team for the late nights this week.', time: '03 Dec, 04:05 pm', likes: ['Arjun Mehta', 'Aman Verma', 'Aditya Rawat', 'Gaurav Saini'], comments: [{ by: 'Arjun Mehta', text: 'Huge milestone', time: '03 Dec, 04:20 pm' }] },
    { id: 'F-12', kind: 'media', by: 'Kavya Menon', media: 'offsite', text: 'IITF stall at Bharat Mandapam, day 9. Over 600 visitors at our booth so far!', time: '03 Dec, 01:30 pm', likes: ['Zoya Sheikh', 'Priya Das', 'Farhan Ali', 'Anshul Malik', 'Nisha Kapoor'], comments: [{ by: 'Zoya Sheikh', text: 'The reels are doing great too', time: '03 Dec, 02:00 pm' }] },
    { id: 'F-13', kind: 'recognition', by: 'Ananya Singh', to: ['Simran Kaur', 'Ayesha Siddiqui'], award: 'Thank you', value: 'Customer first', points: 50, text: 'Handled 180 tickets during the gift card outage with a smile. CSAT stayed at 4.7.', time: '02 Dec, 07:45 pm', likes: ['Kabir Sethi', 'Anshul Malik'], comments: [], status: 'Live' },
    { id: 'F-14', kind: 'poll', by: 'Anshul Malik', text: 'Which day works best for the December town hall?', time: '02 Dec, 11:00 am', likes: ['Riya Sen'], comments: [], poll: [{ t: 'Friday 13 Dec', votes: ['Nisha Kapoor', 'Kavya Menon', 'Harsh Vardhan', 'Sneha Kulkarni'] }, { t: 'Saturday 14 Dec', votes: ['Ritesh Kumar', 'Manish Tiwari'] }, { t: 'Monday 16 Dec', votes: ['Farhan Ali', 'Yash Agarwal', 'Mohit Yadav'] }] },
    { id: 'F-15', kind: 'recognition', by: 'Arjun Mehta', to: ['Siddharth Rao'], award: 'Innovator', value: 'Move fast', points: 300, text: 'Shipped selfie + GPS punch in the Android app two days early. Clean code and great tests.', time: '01 Dec, 05:10 pm', likes: ['Varun Khanna', 'Aditya Rawat', 'Gaurav Saini', 'Riya Sen'], comments: [{ by: 'Riya Sen', text: 'HR loves it already', time: '01 Dec, 05:30 pm' }], status: 'Live' },
    { id: 'F-16', kind: 'announcement', by: 'Budgetree HR', text: 'Reminder: submit investment proofs for tax saving by 20 December on the app under Salary and claims.', time: '01 Dec, 10:00 am', likes: ['Neha Gupta', 'Lakshmi Pillai'], comments: [] },
    { id: 'F-17', kind: 'recognition', by: 'Neha Gupta', to: ['Lakshmi Pillai'], award: 'Thank you', value: 'Own it', points: 50, text: 'Reconciled 1,100 November reimbursements before payroll cut-off. Zero mismatches.', time: '30 Nov, 03:15 pm', likes: ['Sara Khan', 'Anshul Malik'], comments: [], status: 'Live' },
    { id: 'F-18', kind: 'media', by: 'Gaurav Saini', media: 'team', text: 'Friday lunch with the engineering team. Biryani won the vote again.', time: '29 Nov, 02:10 pm', likes: ['Aman Verma', 'Siddharth Rao', 'Aditya Rawat', 'Arnav Bhatia'], comments: [{ by: 'Aman Verma', text: 'Next time momos', time: '29 Nov, 02:30 pm' }] },
    { id: 'F-19', kind: 'recognition', by: 'Nisha Kapoor', to: ['Sneha Kulkarni', 'Harsh Vardhan'], award: 'Innovator', value: 'Be transparent', points: 300, text: 'The new rewards shop design lifted redemptions by 22% in its first week. Data and design working together.', time: '28 Nov, 06:40 pm', likes: ['Pooja Nair', 'Kavya Menon', 'Varun Khanna'], comments: [], status: 'Live' },
    { id: 'F-20', kind: 'post', by: 'Farah Qureshi', text: 'We are hiring! 3 openings in Sales, 2 in Customer Success and 1 Flutter developer. Refer a friend and earn ₹15,000 on joining.', time: '27 Nov, 11:30 am', likes: ['Anshul Malik', 'Farhan Ali', 'Ananya Singh'], comments: [{ by: 'Mohit Yadav', text: 'Shared with two friends', time: '27 Nov, 12:00 pm' }] },
    { id: 'F-21', kind: 'celebration', by: 'Budgetree HR', text: 'Ritesh Kumar completes 3 years with Budgetree. From one shelf to a 12,000 sq ft warehouse!', time: '26 Nov, 09:00 am', likes: ['Kabir Sethi', 'Manish Tiwari', 'Rajat Mishra', 'Divya Chauhan', 'Anshul Malik'], comments: [] },
  ] as FeedItem[],
  catalog: CATALOG,
  orders: [
    { id: 'OR-2001', by: 'Riya Sen', item: 'Amazon Pay gift card ₹500', pts: 500, cash: 0, date: '12 Nov 2026', status: 'Delivered', code: 'AMZ-7K2Q-91XD', kind: 'redeem' },
    { id: 'OR-1987', by: 'Kabir Sethi', item: 'Wireless earbuds', pts: 2999, cash: 0, date: '02 Nov 2026', status: 'Delivered', code: 'Shipped - BLR', kind: 'redeem' },
    { id: 'OR-1950', by: 'Anshul Malik', item: 'Premium sweets box', pts: 0, cash: 18186, date: '28 Oct 2026', status: 'Delivered', code: '14 boxes', kind: 'gift', to: 'All staff' },
  ] as Order[],
  cart: [] as string[],
  groups: [
    { id: 'G-1', name: 'Budgetree Global', desc: 'Company-wide group for everyone at Budgetree', privacy: 'Public', members: ['Riya Sen', 'Anshul Malik', 'Kabir Sethi', 'Arjun Mehta', 'Nisha Kapoor', 'Sara Khan', 'Dev Sharma', 'Meera Iyer', 'Aman Verma', 'Pooja Nair', 'Rohan Gupta', 'Ishita Rao'], emoji: '🌳', color: 'from-emerald-600 to-emerald-400' },
    { id: 'G-2', name: 'HR Announcements', desc: 'Policies and important updates from the People team', privacy: 'Private', members: ['Anshul Malik', 'Riya Sen', 'Kabir Sethi', 'Arjun Mehta', 'Nisha Kapoor'], emoji: '📣', color: 'from-sky-500 to-slate-500' },
    { id: 'G-3', name: 'Positive Pulse', desc: 'Every Monday, a boost of positivity and inspiration', privacy: 'Public', members: ['Meera Iyer', 'Pooja Nair', 'Riya Sen'], emoji: '☀️', color: 'from-amber-400 to-amber-500' },
    { id: 'G-4', name: 'Learn. Share. Repeat', desc: 'Learning and knowledge sharing - books, courses, talks', privacy: 'Public', members: ['Arjun Mehta', 'Aman Verma', 'Karan Malhotra'], emoji: '📚', color: 'from-teal-500 to-teal-500' },
    { id: 'G-5', name: 'Cricket Club', desc: 'Weekend box cricket in Sector 62', privacy: 'Public', members: ['Kabir Sethi', 'Dev Sharma', 'Rohan Gupta'], emoji: '🏏', color: 'from-emerald-500 to-green-600' },
    { id: 'G-6', name: 'Product Team', desc: 'For product managers and designers', privacy: 'Private', members: ['Nisha Kapoor', 'Pooja Nair'], emoji: '🧩', color: 'from-rose-500 to-rose-500' },
  ] as Group[],
  moods: [
    { by: 'Kabir Sethi', mood: 4, date: '04 Dec' }, { by: 'Arjun Mehta', mood: 3, date: '04 Dec' }, { by: 'Meera Iyer', mood: 5, date: '04 Dec' },
    { by: 'Dev Sharma', mood: 2, date: '04 Dec' }, { by: 'Sara Khan', mood: 4, date: '03 Dec' }, { by: 'Nisha Kapoor', mood: 4, date: '03 Dec' },
  ] as { by: string; mood: number; date: string }[],
  challenge: { name: 'Stepathon Challenge', ends: '20 Dec 2026', goal: 200000, prize: 1000, joined: ['Kabir Sethi', 'Meera Iyer', 'Arjun Mehta', 'Pooja Nair', 'Dev Sharma'], steps: { 'Kabir Sethi': 142300, 'Meera Iyer': 128900, 'Arjun Mehta': 97400, 'Pooja Nair': 88200, 'Dev Sharma': 61000 } as Record<string, number> },
  campaigns: [
    { id: 'CP-1', name: 'Star of the month - December', award: 'Star of the month', ends: '28 Dec 2026', status: 'Live', rule: 'Manager approval, 1 nomination per person' },
    { id: 'CP-2', name: 'Annual Excellence Awards 2026', award: 'Innovator', ends: '15 Jan 2027', status: 'Draft', rule: 'Panel review by management' },
  ] as Campaign[],
  nominations: [
    { id: 'N-1', campaign: 'CP-1', nominee: 'Kabir Sethi', by: 'Anshul Malik', reason: 'Diwali payout operations without a single failure', votes: ['Riya Sen', 'Arjun Mehta', 'Meera Iyer'] },
    { id: 'N-2', campaign: 'CP-1', nominee: 'Pooja Nair', by: 'Nisha Kapoor', reason: 'Redesigned the employee app onboarding, drop-off down 40%', votes: ['Nisha Kapoor'] },
  ] as Nomination[],
  incentives: [
    { id: 'IN-1', name: 'Q4 sales target', type: 'Sales', who: 'Rohan Gupta', target: 1500000, achieved: 1210000, payout: 15000, status: 'In progress' },
    { id: 'IN-2', name: 'Q4 sales target', type: 'Sales', who: 'Ishita Rao', target: 1200000, achieved: 1260000, payout: 12000, status: 'Earned' },
    { id: 'IN-3', name: '100 enterprise onboardings', type: 'Milestone', who: 'Kabir Sethi', target: 100, achieved: 100, payout: 8000, status: 'Paid' },
    { id: 'IN-4', name: 'Referral - Backend developer', type: 'Referral', who: 'Aman Verma', target: 1, achieved: 1, payout: 10000, status: 'Earned' },
  ] as Incentive[],
  benefits: [
    { id: 'B-1', name: 'Group health insurance', cat: 'Health & wellness', desc: '₹5 lakh family floater, cashless at 8,000+ hospitals', value: '₹5,00,000 cover', enrolled: ['Riya Sen', 'Kabir Sethi', 'Arjun Mehta', 'Nisha Kapoor', 'Sara Khan', 'Meera Iyer'], emoji: '🩺' },
    { id: 'B-2', name: 'Mental wellness sessions', cat: 'Health & wellness', desc: '6 free counselling sessions a year, fully confidential', value: '6 sessions', enrolled: ['Meera Iyer'], emoji: '🧘' },
    { id: 'B-3', name: 'Gym & fitness pass', cat: 'Health & wellness', desc: 'Access to 500+ gyms and yoga studios', value: '₹1,500 / month', enrolled: ['Kabir Sethi', 'Dev Sharma'], emoji: '🏋️' },
    { id: 'B-4', name: 'Meal card (flexi)', cat: 'Tax & flexi', desc: 'Tax-free meal allowance on SiriPay card', value: '₹2,200 / month', enrolled: ['Riya Sen', 'Arjun Mehta'], emoji: '🍱' },
    { id: 'B-5', name: 'Fuel & travel (flexi)', cat: 'Tax & flexi', desc: 'Reimbursement with tax benefit', value: '₹3,000 / month', enrolled: [], emoji: '⛽' },
    { id: 'B-6', name: 'Perks & discounts', cat: 'Perks & discounts', desc: 'Up to 40% off on 300+ brands', value: '300+ brands', enrolled: ['Riya Sen', 'Pooja Nair', 'Nisha Kapoor'], emoji: '🏷️' },
    { id: 'B-7', name: 'Lifestyle spending account', cat: 'Lifestyle', desc: 'Spend on learning, gadgets, wellness - your choice', value: '₹10,000 / year', enrolled: ['Arjun Mehta'], emoji: '💳' },
    { id: 'B-8', name: 'Early wage access', cat: 'Financial', desc: 'Withdraw earned salary before payday', value: 'Up to 50%', enrolled: ['Riya Sen', 'Rohan Gupta'], emoji: '⚡' },
  ] as Benefit[],
  quickLinks: [
    { id: 'Q-1', title: 'Leave policy', url: 'https://budgetree.in' }, { id: 'Q-2', title: 'IT helpdesk', url: 'https://budgetree.in' },
    { id: 'Q-3', title: 'Employee handbook', url: 'https://budgetree.in' }, { id: 'Q-4', title: 'SiriPay redemption portal', url: 'https://budgetree.in' },
  ],
  empReqs: [
    { id: 'AQ-501', kind: 'leave', who: 'Harsh Vardhan', title: 'Casual leave', detail: '11 Dec 2026 · 1 day · Passport appointment', days: 1, date: '04 Dec 2026', status: 'Pending' },
    { id: 'AQ-502', kind: 'claim', who: 'Mohit Yadav', title: 'Travel claim', detail: 'Bike fuel for 6 dealer visits', amount: 940, date: '04 Dec 2026', status: 'Pending' },
    { id: 'AQ-503', kind: 'advance', who: 'Rajat Mishra', title: 'Salary advance', detail: 'Rent deposit for new flat · recover over 2 months', amount: 12000, date: '03 Dec 2026', status: 'Pending' },
    { id: 'AQ-504', kind: 'ticket', who: 'Ayesha Siddiqui', title: 'Payslip query', detail: 'November payslip shows 29 paid days, I had no leave', date: '03 Dec 2026', status: 'Pending' },
    { id: 'AQ-505', kind: 'regularize', who: 'Sneha Kulkarni', title: 'Missed punch in', detail: '02 Dec 2026 · In at 09:40 AM · GPS did not load', date: '02 Dec 2026', status: 'Pending' },
    { id: 'AQ-506', kind: 'ticket', who: 'Arnav Bhatia', title: 'Laptop request', detail: 'Need a second monitor for test automation', date: '01 Dec 2026', status: 'Pending' },
  ] as EmpReq[],
  actionPlans: [
    { id: 'AP-1', title: 'Mental wellness session for Sales', desc: 'Pulse survey shows high stress in Sales. Book a counsellor session.', owner: 'Anshul Malik', due: '15 Dec 2026', status: 'To do', tag: 'Wellbeing' },
    { id: 'AP-2', title: 'Quarterly townhall', desc: 'Leadership to address career growth questions raised in the eNPS survey.', owner: 'CEO', due: '10 Jan 2027', status: 'In progress', tag: 'Communication' },
    { id: 'AP-3', title: '1:1s with product managers', desc: 'Managers to hold career 1:1s with every PM this month.', owner: 'Nisha Kapoor', due: '01 Dec 2026', status: 'Completed', tag: 'Career' },
  ] as { id: string; title: string; desc: string; owner: string; due: string; status: 'To do' | 'In progress' | 'Completed'; tag: string }[],
  giftPrograms: [
    { id: 'GP-1', name: 'Birthday gift', type: 'Automated', trigger: 'On birthday', points: 1000, emoji: '🎂', active: true, sent: 46 },
    { id: 'GP-2', name: '1 year work anniversary', type: 'Automated', trigger: 'On 1st anniversary', points: 1000, emoji: '1️⃣', active: true, sent: 9 },
    { id: 'GP-3', name: '3 year work anniversary', type: 'Automated', trigger: 'On 3rd anniversary', points: 3000, emoji: '🥉', active: true, sent: 4 },
    { id: 'GP-4', name: '5 year work anniversary', type: 'Automated', trigger: 'On 5th anniversary', points: 5000, emoji: '🏅', active: true, sent: 2 },
    { id: 'GP-5', name: 'Welcome kit points', type: 'Automated', trigger: 'On joining', points: 500, emoji: '👋', active: false, sent: 0 },
    { id: 'GP-6', name: 'Christmas gift', type: 'Scheduled', trigger: '24 Dec 2026, 10:00 AM', points: 1500, emoji: '🎄', active: true, sent: 0 },
    { id: 'GP-7', name: 'Diwali gift', type: 'Manual', trigger: 'Sent 28 Oct 2026', points: 1299, emoji: '🪔', active: true, sent: 14 },
  ] as { id: string; name: string; type: 'Manual' | 'Scheduled' | 'Automated'; trigger: string; points: number; emoji: string; active: boolean; sent: number }[],
  wallets: [
    { id: 'W-1', name: 'Rewards & recognition', owner: 'Anshul Malik', balance: 184000, criteria: 'All employees' },
    { id: 'W-2', name: 'Sales incentives', owner: 'Nikhil Rao', balance: 95000, criteria: 'Department = Sales' },
    { id: 'W-3', name: 'Gifting & celebrations', owner: 'Anshul Malik', balance: 62000, criteria: 'All employees' },
  ],
  colFactors: [
    { location: 'Noida HQ', currency: 'INR', factor: 1 }, { location: 'Bengaluru', currency: 'INR', factor: 1.1 },
    { location: 'Dubai', currency: 'AED', factor: 0.045 }, { location: 'Singapore', currency: 'SGD', factor: 0.016 },
  ],
  notifConfig: [
    { event: 'Recognition received', app: true, email: true, whatsapp: false, slack: true, timing: 'Instant' },
    { event: 'Points expiring', app: true, email: true, whatsapp: true, slack: false, timing: '7 days before' },
    { event: 'Payslip published', app: true, email: true, whatsapp: true, slack: false, timing: 'Instant' },
    { event: 'Leave approved / rejected', app: true, email: false, whatsapp: false, slack: true, timing: 'Instant' },
    { event: 'Survey reminder', app: true, email: true, whatsapp: false, slack: true, timing: 'Daily digest' },
    { event: 'Birthday & anniversary', app: true, email: true, whatsapp: true, slack: true, timing: '9:00 AM' },
  ],
  fitnessApps: ['Google Fit'] as string[],
  awardReveal: { on: false, at: '31 Dec 2026, 05:00 PM' },
  policies: [
    { id: 'PO-1', title: 'Leave policy 2026', cat: 'Leave', version: 'v3', date: '01 Jan 2026', body: 'Every employee gets 8 casual, 8 sick and 15 privileged leaves a year. Unused privileged leave carries forward up to 30 days. Leave must be applied in the app at least 2 days in advance except for sickness.', ack: ['Kabir Sethi', 'Arjun Mehta', 'Nisha Kapoor', 'Sara Khan', 'Meera Iyer', 'Dev Sharma', 'Aman Verma', 'Pooja Nair', 'Ishita Rao'], required: true },
    { id: 'PO-2', title: 'Expense & reimbursement policy', cat: 'Finance', version: 'v2', date: '30 Oct 2026', body: 'Food claims are capped at ₹600 per day with a receipt. Travel above ₹5,000 needs manager approval. Claims must be filed within 90 days.', ack: ['Kabir Sethi', 'Arjun Mehta', 'Sara Khan'], required: true },
    { id: 'PO-3', title: 'Prevention of sexual harassment (POSH)', cat: 'Conduct', version: 'v1', date: '15 Apr 2026', body: 'Budgetree has zero tolerance for harassment. The Internal Committee can be reached at ic@budgetree.in. All complaints are confidential.', ack: ['Kabir Sethi', 'Arjun Mehta', 'Nisha Kapoor', 'Sara Khan', 'Meera Iyer', 'Dev Sharma', 'Aman Verma', 'Pooja Nair', 'Ishita Rao', 'Rohan Gupta', 'Karan Malhotra'], required: true },
    { id: 'PO-4', title: 'Work from home guidelines', cat: 'Work', version: 'v2', date: '10 Nov 2026', body: 'Up to 2 WFH days a week with manager approval. Be reachable on Slack between 10 AM and 6 PM.', ack: ['Arjun Mehta', 'Pooja Nair'], required: false },
  ] as { id: string; title: string; cat: string; version: string; date: string; body: string; ack: string[]; required: boolean }[],
  audit: [
    { at: '04 Dec, 10:42 am', by: 'Anshul Malik', role: 'HR', action: 'Approved leave', detail: 'Kabir Sethi · Casual leave · 1 day' },
    { at: '04 Dec, 10:15 am', by: 'Anshul Malik', role: 'HR', action: 'Edited employee', detail: 'Meera Iyer · emergency contact' },
    { at: '04 Dec, 09:58 am', by: 'Anshul Malik', role: 'HR', action: 'Sent recognition', detail: 'Customer hero → Kabir Sethi · 250 pts' },
    { at: '03 Dec, 06:20 pm', by: 'Anshul Malik', role: 'HR', action: 'Paid', detail: 'Salary advance - Arjun Mehta · ₹15,000' },
    { at: '03 Dec, 04:05 pm', by: 'Riya Sen', role: 'HR', action: 'Added candidate', detail: 'Ananya Singh · Senior Backend Engineer' },
    { at: '03 Dec, 11:30 am', by: 'Anshul Malik', role: 'HR', action: 'Rejected claim', detail: 'RC-2288 · duplicate bill' },
    { at: '02 Dec, 05:12 pm', by: 'Anshul Malik', role: 'HR', action: 'Finalized payroll', detail: 'November 2026 · 11 employees' },
  ] as { at: string; by: string; role: string; action: string; detail: string }[],
  sub: SEED_SUB,
  invoices: [
    { id: 'INV-2611', date: '01 Nov 2026', desc: 'Enterprise plan, 50 employees, yearly', amount: 71400, status: 'Paid' },
    { id: 'INV-2610', date: '01 Oct 2026', desc: 'Enterprise plan, 50 employees, yearly', amount: 71400, status: 'Paid' },
  ] as { id: string; date: string; desc: string; amount: number; status: string }[],
  geoSites: SEED_SITES,
  integ: {
    slack: { by: 'HR', at: '12 Nov 2026', dir: 'Export', freq: 'Real time', objects: ['Recognitions', 'Celebrations'], lastSync: 'Today, 09:42 am', calls: 214 },
    gws: { by: 'Management', at: '02 Oct 2026', dir: 'Import', freq: 'Daily', objects: ['Users', 'Groups'], lastSync: 'Today, 06:00 am', calls: 18 },
    redemption: { by: 'Management', at: '02 Oct 2026', dir: 'Both', freq: 'Real time', objects: ['Points', 'Orders', 'Gift cards'], lastSync: 'Today, 11:05 am', calls: 96 },
  } as Record<string, { by: string; at: string; dir: string; freq: string; objects: string[]; lastSync: string; calls: number; pending?: boolean }>,
  myInteg: { 'BT-103': ['gfit'] } as Record<string, string[]>,
  webhooks: [{ id: 'WH-1', url: 'https://erp.budgetree.in/hooks/hr', events: ['payroll.paid', 'employee.added'], secret: 'whsec_k3n8q2v7', on: true, last: '200 OK · Today, 10:01 am' }] as { id: string; url: string; events: string[]; secret: string; on: boolean; last: string }[],
  apiKeys: [{ id: 'AK-1', name: 'Finance dashboard', scope: 'Read only', prefix: 'bt_live_7hq2', created: '18 Nov 2026', by: 'Management', lastUsed: 'Today' }] as { id: string; name: string; scope: string; prefix: string; created: string; by: string; lastUsed: string }[],
  integRights: { hrCanConnect: true, financeNeedsMgmt: true, appPersonal: true },
  integLog: [
    { t: 'Today, 11:05 am', app: 'Budgetree Redemption Portal', msg: '14 orders synced', ok: true },
    { t: 'Today, 09:42 am', app: 'Slack', msg: 'Posted 3 recognitions to #wins', ok: true },
    { t: 'Today, 06:00 am', app: 'Google Workspace', msg: 'Directory sync - 2 users updated', ok: true },
    { t: 'Yesterday, 06:00 pm', app: 'Slack', msg: 'Channel #birthdays not found, message skipped', ok: false },
  ] as { t: string; app: string; msg: string; ok: boolean }[],
  geoRights: { hrCanEdit: true, hrCanAdd: true, hrCanTesting: true },
  geo: { name: 'Noida HQ, Sector 62', lat: 28.6273, lng: 77.3725, radius: 200, anywhere: false },
  punches: seedPunches() as Record<string, Record<string, { in?: Punch; out?: Punch }>>,
  hrReviews: { 'Anshul Malik': { rating: 4, note: 'Strong hiring quarter; payroll closed on time.', goal: 'Cut leave approval time to under 24 hours' }, 'Riya Sen': { rating: 3, note: 'Good onboarding support. Needs to close tickets faster.', goal: 'Resolve 90% helpdesk tickets within 48 hours' } } as Record<string, { rating: number; note: string; goal: string }>,
  hrNotes: [
    { id: 'HN-1', at: '09:10', who: 'Nisha Kapoor', text: 'Nisha Kapoor has punched in', sub: 'Noida HQ, Sector 62 · 42 m', kind: 'punch', read: false },
    { id: 'HN-2', at: '09:05', who: 'Harsh Vardhan', text: 'Harsh Vardhan requested casual leave', sub: '11 Dec 2026 · Passport appointment', kind: 'request', read: false },
    { id: 'HN-3', at: '08:04', who: 'Simran Kaur', text: 'Simran Kaur has punched in', sub: 'Noida HQ, Sector 62 · 18 m', kind: 'punch', read: true },
    { id: 'HN-4', at: '07:55', who: 'Ananya Singh', text: 'Ananya Singh has punched in', sub: 'Noida HQ, Sector 62 · 25 m', kind: 'punch', read: true },
  ] as { id: string; at: string; who: string; text: string; sub: string; photo?: string; kind: 'punch' | 'request'; read: boolean }[],
  featHR: {} as Record<string, boolean>,
  featEmp: {} as Record<string, boolean>,
  featLog: [] as { at: string; text: string }[],
  budgetReqs: [
    { id: 'BR-11', dept: 'Sales', by: 'Nikhil Rao', amount: 20000, reason: 'Q4 closing push - spot awards for the sales team', status: 'Pending' },
    { id: 'BR-10', dept: 'Engineering', by: 'Rahul Arora', amount: 15000, reason: 'Hackathon prizes', status: 'Pending' },
  ] as BudgetReq[],
  mgmtApprovals: [
    { id: 'MA-31', type: 'Payroll release', title: 'November 2026 payroll', by: 'Anshul Malik', amount: 613533, detail: '11 employees · 2 bank accounts unverified', status: 'Pending', date: '01 Dec 2026' },
    { id: 'MA-30', type: 'Salary revision', title: 'Kabir Sethi - promotion to Head of Operations', by: 'Anshul Malik', amount: 105000, detail: 'CTC ₹85,000 → ₹1,05,000 per month', status: 'Pending', date: '30 Nov 2026' },
    { id: 'MA-29', type: 'New hire', title: 'Senior Backend Engineer', by: 'Arjun Mehta', amount: 150000, detail: 'Budgeted headcount · Engineering', status: 'Pending', date: '29 Nov 2026' },
    { id: 'MA-28', type: 'Large advance', title: 'Kabir Sethi - salary advance', by: 'Anshul Malik', amount: 25000, detail: 'Medical emergency · 5 EMIs', status: 'Pending', date: '28 Nov 2026' },
  ] as MgmtApproval[],
  surveyDone: [] as string[],
  wished: [] as string[],
  lastSpin: '',
  quizDone: false,
  settings: {
    brandColor: '#047857', companyName: 'Budgetree Technology Pvt. Ltd.', logoText: 'Engage',
    feed: { comments: true, reactions: true, media: true, polls: true, classifieds: true, birthdaysOnFeed: true, profileDob: false },
    home: ['Recognize', 'Mood check-in', 'Budget & points', 'Challenge', 'Celebrations', 'Quick links'],
    homeOn: { Recognize: true, 'Mood check-in': true, 'Budget & points': true, Challenge: true, Celebrations: true, 'Quick links': true } as Record<string, boolean>,
    ai: { copilot: true, writingAssist: true, sentiment: true, surveyInsights: true, moderation: true },
    auth: { emailOtp: true, sso: false, mobileOtp: true, captcha: true, sessionHours: 12 },
    integrations: ['Slack', 'Google Workspace'] as string[],
    roles: { 'HR Admin': ['People', 'Payroll', 'Engagement', 'Reports', 'Settings'], Management: ['Insights', 'Approvals', 'Budgets', 'Reports', 'Admin hub'], Manager: ['Team', 'Approvals'], Employee: ['Self service'] } as Record<string, string[]>,
    delegates: [{ from: 'Nisha Kapoor', to: 'Pooja Nair', till: '15 Dec 2026' }],
  },
  automations: [
    { id: 'AU-1', name: 'Birthday wish + gift', trigger: 'On employee birthday', action: 'Post wish on feed and send ₹500 SuperGift card', on: true, value: 500 },
    { id: 'AU-2', name: 'Work anniversary award', trigger: 'On work anniversary', action: 'Give 100 points per year of service', on: true, value: 100 },
    { id: 'AU-3', name: 'Auto-approve small claims', trigger: 'Claim submitted with receipt', action: 'Approve if amount is at or below the limit', on: true, value: 500 },
    { id: 'AU-4', name: 'Monthly budget top-up', trigger: '1st of every month', action: 'Credit giving budget to every manager (points)', on: true, value: 1500 },
    { id: 'AU-5', name: 'Payroll reminder', trigger: '3 days before pay date', action: 'Remind HR and management to finalize payroll', on: true, value: 3 },
    { id: 'AU-6', name: 'Missing punch nudge', trigger: 'No punch by 10:30 AM', action: 'Send app notification to the employee', on: true, value: 0 },
    { id: 'AU-7', name: 'Onboarding welcome kit', trigger: 'New joiner added', action: 'Send welcome email, buddy and swag points', on: false, value: 300 },
    { id: 'AU-8', name: 'Pulse survey', trigger: 'Every 2nd Monday', action: 'Send 3-question pulse survey to all staff', on: true, value: 0 },
  ] as { id: string; name: string; trigger: string; action: string; on: boolean; value: number }[],
  templates: [
    { id: 'T-1', name: 'Birthday wish', body: 'Happy birthday {name}! Wishing you a fantastic year ahead from all of us at {company}.' },
    { id: 'T-2', name: 'Work anniversary', body: 'Congratulations {name} on completing {years} years with {company}. Thank you for everything you do!' },
    { id: 'T-3', name: 'Welcome new joiner', body: 'Welcome to the team, {name}! Your buddy is {buddy}. Say hi on the Budgetree Global group.' },
    { id: 'T-4', name: 'Payslip ready', body: 'Hi {name}, your payslip for {month} is ready in the app.' },
  ],
});

type State = ReturnType<typeof initial> & {
  set: (p: Partial<ReturnType<typeof initial>>) => void;
  reset: () => void;
  recognize: (r: { by: string; to: string[]; awardId: string; value: string; text: string; points: number }) => { ok: boolean; pending?: boolean; error?: string };
  approveReco: (id: string, ok: boolean) => void;
  revokeReco: (id: string) => void;
  like: (id: string, who: string) => void;
  comment: (id: string, who: string, text: string) => void;
  vote: (id: string, opt: number, who: string) => void;
  post: (p: Partial<FeedItem> & { by: string; text: string; kind: FeedItem['kind'] }) => void;
  addReq: (r: Omit<EmpReq, 'id' | 'date' | 'status'>) => string;
  setReq: (id: string, status: EmpReq['status']) => void;
  redeem: (who: string, itemIds: string[], cashPaid: number) => Order[];
};

/** Live notification for the HR portal (management monitors without being notified). */
export function notifyHR(n: { who: string; text: string; sub: string; photo?: string; kind: 'punch' | 'request' }) {
  const st = useEngage.getState();
  const at = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  st.set({ hrNotes: [{ id: uid('N'), at, read: false, ...n }, ...st.hrNotes].slice(0, 100) });
}

export const useEngage = create<State>()(persist((set, get) => ({
  ...initial(),
  set: (p) => set(p),
  reset: () => set(initial()),
  recognize: ({ by, to, awardId, value, text, points }) => {
    const s = get(); const aw = s.awards.find((a) => a.id === awardId)!;
    const total = points * to.length;
    if ((s.budgets[by] ?? 0) < total) return { ok: false, error: `Not enough budget. You have ${s.budgets[by] ?? 0} points left` };
    const pending = aw.approval;
    audit('Sent recognition', `${aw.name} → ${to.join(', ')} · ${points * to.length} pts`);
    const item: FeedItem = { id: uid('F'), kind: 'recognition', by, to, award: aw.name, value, points, text, time: t(), likes: [], comments: [], status: pending ? 'Pending' : 'Live' };
    const pts = { ...s.points }; if (!pending) to.forEach((n) => (pts[n] = (pts[n] || 0) + points));
    set({ feed: [item, ...s.feed], budgets: { ...s.budgets, [by]: (s.budgets[by] ?? 0) - total }, points: pts });
    return { ok: true, pending };
  },
  approveReco: (id, ok) => {
    const s = get(); const f = s.feed.find((x) => x.id === id); if (!f) return;
    audit(ok ? 'Approved recognition' : 'Declined recognition', `${f.award} → ${(f.to || []).join(', ')}`);
    const pts = { ...s.points }; const budgets = { ...s.budgets };
    if (ok) f.to!.forEach((n) => (pts[n] = (pts[n] || 0) + (f.points || 0)));
    else budgets[f.by] = (budgets[f.by] || 0) + (f.points || 0) * f.to!.length;
    set({ points: pts, budgets, feed: s.feed.map((x) => (x.id === id ? { ...x, status: ok ? 'Live' : 'Rejected' } : x)) });
  },
  revokeReco: (id) => {
    const s = get(); const f = s.feed.find((x) => x.id === id); if (!f) return;
    const pts = { ...s.points }; if (f.status === 'Live') f.to!.forEach((n) => (pts[n] = Math.max(0, (pts[n] || 0) - (f.points || 0))));
    set({ points: pts, budgets: { ...s.budgets, [f.by]: (s.budgets[f.by] || 0) + (f.points || 0) * f.to!.length }, feed: s.feed.map((x) => (x.id === id ? { ...x, status: 'Revoked' } : x)) });
  },
  like: (id, who) => set((s) => ({ feed: s.feed.map((f) => (f.id === id ? { ...f, likes: f.likes.includes(who) ? f.likes.filter((x) => x !== who) : [...f.likes, who] } : f)) })),
  comment: (id, who, text) => set((s) => ({ feed: s.feed.map((f) => (f.id === id ? { ...f, comments: [...f.comments, { by: who, text, time: t() }] } : f)) })),
  vote: (id, opt, who) => set((s) => ({ feed: s.feed.map((f) => (f.id === id && f.poll ? { ...f, poll: f.poll.map((o, i) => ({ ...o, votes: i === opt ? (o.votes.includes(who) ? o.votes : [...o.votes, who]) : o.votes.filter((v) => v !== who) })) } : f)) })),
  post: (p) => set((s) => ({ feed: [{ id: uid('F'), time: t(), likes: [], comments: [], ...p } as FeedItem, ...s.feed] })),
  addReq: (r) => { audit('Raised request', `${r.title} · ${r.who}`); notifyHR({ who: r.who, text: `${r.who} raised ${r.title.toLowerCase()}`, sub: r.detail.slice(0, 80), kind: 'request' }); const id = uid(r.kind === 'leave' ? 'LR' : r.kind === 'claim' ? 'RC' : r.kind === 'advance' ? 'AR' : r.kind === 'ticket' ? 'HD' : 'RG'); set((s) => ({ empReqs: [{ ...r, id, date: t(), status: 'Pending' }, ...s.empReqs] })); return id; },
  setReq: (id, status) => { const r = get().empReqs.find((x) => x.id === id); if (r && hrSelfApproval(r.who, useApp.getState().people)) { toast.error(HR_SELF_MSG); return; } if (r) audit(`${status} request`, `${r.title} · ${r.who}`); set((s) => ({ empReqs: s.empReqs.map((x) => (x.id === id ? { ...x, status } : x)) })); },
  redeem: (who, ids, cash) => {
    const s = get(); const items = ids.map((i) => s.catalog.find((c) => c.id === i)!).filter(Boolean);
    const total = items.reduce((a, b) => a + b.pts, 0); const fromPts = total - cash;
    const orders: Order[] = items.map((it) => ({ id: uid('OR'), by: who, item: it.name, pts: it.pts, cash: 0, date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }), status: it.cat === 'Merchandise' ? 'Processing' : 'Delivered', code: it.cat === 'Merchandise' ? 'Ships in 3-5 days' : `${it.name.slice(0, 3).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`, kind: 'redeem' }));
    if (orders[0]) orders[0].cash = cash;
    set({ orders: [...orders, ...s.orders], points: { ...s.points, [who]: Math.max(0, (s.points[who] || 0) - fromPts) }, cart: [] });
    return orders;
  },
}), { name: 'budgetree-engage-v1', merge: (pers: any, cur) => ({ ...cur, ...(pers || {}), ...mergeFeed(cur, pers), punches: { ...cur.punches, ...((pers || {}).punches || {}) }, empReqs: [...((pers || {}).empReqs || []), ...cur.empReqs.filter((r: EmpReq) => !((pers || {}).empReqs || []).some((x: EmpReq) => x.id === r.id))], hrNotes: (pers || {}).hrNotes?.length ? pers.hrNotes : cur.hrNotes, geoSites: (pers || {}).geoSites ?? cur.geoSites, geoRights: { ...cur.geoRights, ...((pers || {}).geoRights || {}) }, integ: (pers || {}).integ ?? cur.integ, myInteg: (pers || {}).myInteg ?? cur.myInteg, webhooks: (pers || {}).webhooks ?? cur.webhooks, apiKeys: (pers || {}).apiKeys ?? cur.apiKeys, integRights: { ...cur.integRights, ...((pers || {}).integRights || {}) }, integLog: (pers || {}).integLog ?? cur.integLog, sub: (pers || {}).sub && !((pers.sub.plan === 'growth') && pers.sub.seats === 25 && pers.sub.addons?.length === 3) ? pers.sub : cur.sub, invoices: (pers || {}).invoices ?? cur.invoices, hrReviews: { ...cur.hrReviews, ...((pers || {}).hrReviews || {}) } }) }));
