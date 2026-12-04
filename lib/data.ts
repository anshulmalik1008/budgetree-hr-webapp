// Seed data for Budgetree HR. All people and numbers are dummy data.

export type Person = {
  id: string; name: string; role: string; dept: string; type: string; doj: string; phone: string; email: string;
  branch: string; ctc: number; days: number; bank: string; acct: string; ifsc: string; upi?: string;
  bankStatus: 'Verified' | 'Not verified' | 'Failed'; verify: 'Verified' | 'Pending' | 'Failed' | 'Not started';
  manager: string; shift: string; mode: string; status: 'Active' | 'Probation' | 'Inactive'; dob: string; gender: string; blood: string;
};

const P = (o: Partial<Person> & Pick<Person, 'id' | 'name' | 'role' | 'dept'>): Person => ({
  type: 'Full Time', doj: '01/04/2025', phone: '+91 98100 00000', branch: 'Noida HQ', ctc: 0, days: 30, bank: 'HDFC Bank',
  acct: 'XXXXXX4021', ifsc: 'HDFC0001234', bankStatus: 'Verified', verify: 'Verified', manager: 'Arjun Mehta', shift: 'General 09:30 - 18:30',
  mode: 'Face + GPS', status: 'Active', dob: '12/05/1996', gender: 'Female', blood: 'B+', ...o,
  email: o.email || `${o.name.split(' ')[0].toLowerCase()}@budgetree.in`,
});

export const PEOPLE: Person[] = [
  P({ id: 'BT-100', name: 'Anshul Malik', role: 'HR Manager', dept: 'People', doj: '15/02/2023', phone: '+91 98102 55190', ctc: 95000, manager: 'CEO', bank: 'HDFC Bank', acct: 'XXXXXX3988', email: 'hr@budgetree.in', upi: 'aditi@okhdfc' }),
  P({ id: 'BT-101', name: 'Nisha Kapoor', role: 'Product Manager', dept: 'Product', doj: '01/01/2024', phone: '+91 98100 00000', ctc: 65000, manager: 'Nikhil Rao', bank: 'HDFC Bank', acct: 'XXXXXX4021', upi: 'nisha@okhdfc', gender: 'Female' }),
  P({ id: 'BT-102', name: 'Arjun Mehta', role: 'Engineering Lead', dept: 'Engineering', doj: '04/02/2025', phone: '+91 98107 34291', ctc: 120000, days: 29, manager: 'Rahul Arora', bank: 'ICICI Bank', acct: 'XXXXXX4134', ifsc: 'ICIC0004321', mode: 'Selfie', gender: 'Male', blood: 'O+' }),
  P({ id: 'BT-103', name: 'Riya Sen', role: 'HR Executive', dept: 'People', type: 'Probation', doj: '07/03/2026', phone: '+91 98114 68582', ctc: 38000, manager: 'Anshul Malik', bank: 'State Bank of India', acct: 'XXXXXX4247', ifsc: 'SBIN0011223', bankStatus: 'Failed', verify: 'Verified', shift: 'Morning 08:00 - 17:00', mode: 'QR code', status: 'Probation', upi: 'riya@oksbi' }),
  P({ id: 'BT-104', name: 'Dev Sharma', role: 'QA Analyst', dept: 'Quality', doj: '10/04/2024', phone: '+91 98122 02873', ctc: 45000, days: 28.5, bank: 'Axis Bank', acct: 'XXXXXX4360', ifsc: 'UTIB0000456', verify: 'Failed', mode: 'Biometric', gender: 'Male', blood: 'A+' }),
  P({ id: 'BT-105', name: 'Sara Khan', role: 'Finance Associate', dept: 'Finance', type: 'Intern', doj: '13/05/2025', phone: '+91 98129 37164', ctc: 30000, manager: 'Kabir Sethi', bank: 'Kotak Mahindra Bank', acct: 'XXXXXX4473', ifsc: 'KKBK0000789', verify: 'Pending', shift: 'Flexible 9 hrs/day', status: 'Probation', upi: 'sara@okhdfc' }),
  P({ id: 'BT-106', name: 'Kabir Sethi', role: 'Operations Manager', dept: 'Operations', doj: '16/06/2026', phone: '+91 98136 71455', ctc: 85000, manager: 'Rahul Arora', branch: 'Bengaluru', mode: 'Selfie', gender: 'Male', blood: 'O-' }),
  P({ id: 'BT-107', name: 'Aman Verma', role: 'Backend Developer', dept: 'Engineering', doj: '19/07/2024', phone: '+91 98144 05746', ctc: 72000, days: 27, bank: 'Yes Bank', acct: 'XXXXXX4699', ifsc: 'YESB0000321', shift: 'Night 21:00 - 06:00', mode: 'QR code', gender: 'Male', blood: 'O+', upi: 'aman@okhdfc' }),
  P({ id: 'BT-108', name: 'Pooja Nair', role: 'UI/UX Designer', dept: 'Product', type: 'Contract', doj: '22/08/2025', phone: '+91 98151 40037', ctc: 55000, manager: 'Nisha Kapoor', bank: 'ICICI Bank', acct: 'XXXXXX4812', ifsc: 'ICIC0004321', bankStatus: 'Not verified', verify: 'Pending', mode: 'Biometric' }),
  P({ id: 'BT-109', name: 'Rohan Gupta', role: 'Sales Executive', dept: 'Sales', doj: '25/09/2026', phone: '+91 98158 74328', ctc: 42000, manager: 'Nikhil Rao', bank: 'Punjab National Bank', acct: 'XXXXXX4925', ifsc: 'PUNB0011100', shift: 'Field 10:00 - 19:00', mode: 'Face + GPS', gender: 'Male', upi: 'rohan@okhdfc' }),
  P({ id: 'BT-110', name: 'Ishita Rao', role: 'Account Manager', dept: 'Sales', doj: '28/01/2024', phone: '+91 98166 08619', ctc: 50000, days: 29.5, manager: 'Nikhil Rao', bank: 'IDFC First Bank', acct: 'XXXXXX5038', ifsc: 'IDFB0020101', verify: 'Not started', shift: 'Field 10:00 - 19:00', mode: 'Selfie' }),
  P({ id: 'BT-111', name: 'Karan Malhotra', role: 'Frontend Developer', dept: 'Engineering', type: 'Intern', doj: '03/02/2025', phone: '+91 98173 42910', ctc: 0, bankStatus: 'Not verified', verify: 'Pending', status: 'Probation', gender: 'Male' }),
  P({ id: 'BT-112', name: 'Meera Iyer', role: 'Business Analyst', dept: 'Operations', doj: '06/03/2026', phone: '+91 98180 77201', ctc: 52000, manager: 'Kabir Sethi', bank: 'ICICI Bank', acct: 'XXXXXX5151', ifsc: 'ICIC0004321' }),
  P({ id: 'BT-113', name: 'Vikram Joshi', role: 'Office Assistant', dept: 'Admin', type: 'Contract', doj: '11/04/2026', phone: '+91 98187 45531', ctc: 18000, manager: 'Kabir Sethi', bank: 'Bank of Baroda', acct: 'XXXXXX5264', ifsc: 'BARB0NOIDAX', gender: 'Male', status: 'Inactive' }),
  P({ id: 'BT-114', name: 'Tanya Bose', role: 'Legal Associate', dept: 'Legal', doj: '16/12/2025', phone: '+91 98194 12260', ctc: 50000, manager: 'Anshul Malik', bank: 'HDFC Bank', acct: 'XXXXXX5377', status: 'Inactive' }),
];

export const inr = (v: number, dec = false) => {
  const n = Math.abs(v);
  const s = n.toLocaleString('en-IN', { minimumFractionDigits: dec ? 2 : 0, maximumFractionDigits: dec ? 2 : 0 });
  return (v < 0 ? '- ' : '') + '₹' + s;
};

export const initials = (n: string) => n.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

export function payrollRow(p: Person) {
  if (!p.ctc) return { earned: 0, pf: 0, pt: 0, tds: 0, ded: 0, net: 0 };
  const earned = Math.round((p.ctc * p.days) / 30);
  const pf = Math.round(Math.min(p.ctc * 0.5, 15000) * 0.12);
  const pt = 200;
  const tds = p.ctc * 12 > 775000 ? Math.round(((p.ctc * 12 - 775000) * 0.05) / 12) : 0;
  const ded = pf + pt + tds;
  return { earned, pf, pt, tds, ded, net: earned - ded };
}

export const PAYROLL_STAFF = PEOPLE.slice(0, 12);

export const LEAVE_REQUESTS = [
  { id: 'LR-311', who: 'Sara Khan', type: 'Casual leave', dates: '03 - 04 Dec 2026', days: 2, reason: "Sister's wedding", level: 'Level 1 of 2' },
  { id: 'LR-312', who: 'Dev Sharma', type: 'Sick leave', dates: '01 Dec 2026', days: 1, reason: 'Fever, will share prescription', level: 'Level 1 of 1' },
  { id: 'LR-313', who: 'Pooja Nair', type: 'Privileged leave', dates: '24 - 31 Dec 2026', days: 6, reason: 'Year-end vacation to Goa', level: 'Level 2 of 2' },
  { id: 'LR-314', who: 'Riya Sen', type: 'Comp off', dates: '05 Dec 2026', days: 1, reason: 'Worked on 22 Nov (Sunday)', level: 'Level 1 of 1' },
];

export const CLAIMS = [
  { id: 'RC-2297', who: 'Meera Iyer', date: '25 Nov 2026', cat: 'Internet & phone', desc: 'November broadband', amount: 259 },
  { id: 'RC-2295', who: 'Riya Sen', date: '22 Nov 2026', cat: 'Food', desc: 'Tea and snacks for interviews', amount: 48 },
  { id: 'RC-2294', who: 'Riya Sen', date: '21 Nov 2026', cat: 'Travel', desc: 'Auto to bank and back', amount: 352 },
  { id: 'RC-2293', who: 'Riya Sen', date: '21 Nov 2026', cat: 'Stationery', desc: 'Files and folders', amount: 80 },
  { id: 'RC-2292', who: 'Riya Sen', date: '21 Nov 2026', cat: 'Travel', desc: 'Cab to vendor office', amount: 730 },
  { id: 'RC-2291', who: 'Riya Sen', date: '20 Nov 2026', cat: 'Client meeting', desc: 'Coffee with prospect', amount: 873 },
  { id: 'RC-2290', who: 'Riya Sen', date: '20 Nov 2026', cat: 'Travel', desc: 'Metro card recharge', amount: 345 },
];

export const REGULARIZATIONS = [
  { id: 'RG-81', who: 'Nisha Kapoor', date: '28 Nov 2026', req: 'Missed punch out', change: 'Out at 06:40 PM', reason: 'Phone battery died' },
  { id: 'RG-82', who: 'Aman Verma', date: '27 Nov 2026', req: 'Wrong location', change: 'Client site Gurugram', reason: 'Client meeting' },
  { id: 'RG-83', who: 'Rohan Gupta', date: '26 Nov 2026', req: 'Missed punch in', change: 'In at 09:35 AM', reason: 'App crashed' },
  { id: 'RG-84', who: 'Dev Sharma', date: '25 Nov 2026', req: 'Mark present', change: 'Full day', reason: 'Worked from home, approved by manager' },
  { id: 'RG-85', who: 'Karan Malhotra', date: '24 Nov 2026', req: 'Half day to full day', change: 'Full day', reason: 'Stayed late for release' },
];

export const ADVANCE_REQUESTS = [
  { id: 'AR-21', who: 'Kabir Sethi', type: 'Medical emergency', amount: 25000, emi: 2500, months: 10 },
  { id: 'AR-22', who: 'Meera Iyer', type: 'Salary advance', amount: 10000, emi: 5000, months: 2 },
];

export const PUNCHES: Record<string, { time: string; loc: string; how: string; late: boolean }> = {
  'Nisha Kapoor': { time: '09:10 AM', loc: 'Noida HQ - Sector 62', how: 'Face verified', late: false },
  'Arjun Mehta': { time: '09:52 AM', loc: 'Noida HQ - Sector 62', how: 'Selfie', late: true },
  'Sara Khan': { time: '09:48 AM', loc: 'Client site - Gurugram', how: 'Face verified', late: true },
  'Kabir Sethi': { time: '09:24 AM', loc: 'Noida HQ - Sector 62', how: 'Selfie', late: false },
  'Aman Verma': { time: '09:28 AM', loc: 'Noida HQ - Sector 62', how: 'QR code', late: false },
  'Rohan Gupta': { time: '10:21 AM', loc: 'Field - Ghaziabad', how: 'Face verified', late: true },
  'Ishita Rao': { time: '10:26 AM', loc: 'Noida HQ - Sector 62', how: 'Selfie', late: true },
};

export const HOLIDAYS = [
  ['26 Jan', 'Mon', 'Republic Day', 'National'], ['04 Mar', 'Wed', 'Holi', 'Festival'], ['21 Mar', 'Sat', 'Eid-ul-Fitr', 'Festival'],
  ['14 Apr', 'Tue', 'Ambedkar Jayanti', 'Optional'], ['01 May', 'Fri', 'Labour Day', 'Optional'], ['15 Aug', 'Sat', 'Independence Day', 'National'],
  ['04 Sep', 'Fri', 'Janmashtami', 'Festival'], ['02 Oct', 'Fri', 'Gandhi Jayanti', 'National'], ['20 Oct', 'Tue', 'Dussehra', 'Festival'],
  ['08 Nov', 'Sun', 'Diwali', 'Festival'], ['24 Nov', 'Tue', 'Guru Nanak Jayanti', 'Festival'], ['25 Dec', 'Fri', 'Christmas', 'Festival'],
];

export const SHIFTS = [
  ['General', '09:30 AM - 06:30 PM', '1 hr lunch', '15 mins', 9], ['Morning', '08:00 AM - 05:00 PM', '1 hr lunch', '10 mins', 2],
  ['Night', '09:00 PM - 06:00 AM', '45 mins', '15 mins', 1], ['Flexible', '9 hrs anytime', '1 hr', '-', 1],
  ['Field sales', '10:00 AM - 07:00 PM', '1 hr', '30 mins', 2], ['Half day Saturday', '10:00 AM - 02:00 PM', 'None', '10 mins', 0],
];

export const ANNOUNCEMENTS = [
  { title: 'Year-end holiday schedule', by: 'Anshul Malik', date: '28 Nov 2026', body: 'Office will remain closed on 25 Dec (Christmas). Optional holiday on 31 Dec can be availed through the app. Please plan handovers before 23 Dec.', reads: '12 / 14 read' },
  { title: 'Post-Diwali WFH guidelines', by: 'Anshul Malik', date: '10 Nov 2026', body: 'WFH was allowed on 10 - 12 Nov. Please regularise attendance for these days from the app by 15 Nov so payroll is not affected.', reads: '14 / 14 read' },
  { title: 'New expense policy', by: 'Sara Khan', date: '30 Oct 2026', body: 'Food claims are now capped at ₹600 per day and need a receipt. Travel claims above ₹5,000 need manager approval.', reads: '13 / 14 read' },
];

export const NOTIFICATIONS = [
  { who: 'Nisha Kapoor', text: 'Nisha Kapoor has punched in', sub: '09:10 AM · Noida HQ, Sector 62 · Face verified', when: 'Today 09:10', unread: true },
  { who: 'Aman Verma', text: 'Aman Verma added a note', sub: '"Working from client site after lunch"', when: 'Today 09:05', unread: true },
  { who: 'Rohan Gupta', text: 'Rohan Gupta has punched in', sub: '10:21 AM · Field - Ghaziabad · Late by 21 mins', when: 'Today 10:21', unread: true },
  { who: 'Kabir Sethi', text: 'Kabir Sethi has punched in', sub: '09:24 AM · Noida HQ · Face verified', when: 'Today 09:24', unread: true },
  { who: 'Sara Khan', text: 'Sara Khan requested leave', sub: 'Casual leave · 03 - 04 Dec 2026', when: 'Today 08:40', unread: true },
  { who: 'Riya Sen', text: 'Riya Sen uploaded a document', sub: 'Rent agreement for HRA', when: 'Today 08:02', unread: true },
  { who: 'Meera Iyer', text: 'Meera Iyer punched out', sub: '06:42 PM · Noida HQ', when: 'Yesterday', unread: false },
  { who: 'Ishita Rao', text: 'Ishita Rao completed a survey', sub: 'Workplace pulse - November', when: 'Yesterday', unread: false },
];

export const ASSETS = [
  { name: 'MacBook Air M2', cat: 'Laptop', serial: 'C02XK3LMQ6L4', to: 'Nisha Kapoor', value: 92000, bought: '01 Mar 2026', status: 'Assigned' },
  { name: 'Dell P2422H', cat: 'Monitor', serial: 'CN-0XYZ-1234', to: 'Arjun Mehta', value: 14500, bought: '05 Mar 2026', status: 'Assigned' },
  { name: 'ThinkPad E14', cat: 'Laptop', serial: 'PF-3KX12', to: '', value: 62000, bought: '09 Mar 2026', status: 'In stock' },
  { name: 'iPhone 13', cat: 'Phone', serial: 'F2LXQ1', to: 'Dev Sharma', value: 54000, bought: '13 Mar 2026', status: 'Assigned' },
  { name: 'Access card #014', cat: 'ID card', serial: 'AC-014', to: 'Sara Khan', value: 300, bought: '17 Mar 2026', status: 'Assigned' },
  { name: 'ThinkPad E14', cat: 'Laptop', serial: 'PF-3KX44', to: '', value: 62000, bought: '21 Mar 2026', status: 'Under repair' },
  { name: 'Logitech MK270', cat: 'Accessory', serial: 'LG-2211', to: '', value: 1800, bought: '25 Mar 2026', status: 'In stock' },
  { name: 'MacBook Pro 14', cat: 'Laptop', serial: 'C02ZP1', to: 'Pooja Nair', value: 169000, bought: '01 Mar 2026', status: 'Return due' },
];

export const GOALS = [
  { goal: 'Reach 300 enterprise clients', owner: 'Nikhil Rao', team: 'Sales', p: 78, st: 'On track' },
  { goal: 'Launch HRMS mobile app v2', owner: 'Arjun Mehta', team: 'Engineering', p: 62, st: 'At risk' },
  { goal: 'Process ₹50 Cr payouts in Q4', owner: 'Kabir Sethi', team: 'Operations', p: 71, st: 'On track' },
  { goal: 'Cut payroll processing to 1 day', owner: 'Sara Khan', team: 'Finance', p: 90, st: 'On track' },
  { goal: 'Hire 6 engineers', owner: 'Anshul Malik', team: 'People', p: 33, st: 'Off track' },
  { goal: 'NPS above 60', owner: 'Ishita Rao', team: 'Sales', p: 55, st: 'At risk' },
  { goal: 'ISO 27001 surveillance audit', owner: 'Tanya Bose', team: 'Legal', p: 100, st: 'Done' },
];

export const REPORT_TYPES: Record<string, string[]> = {
  Attendance: ['Daily Attendance Report', 'Shift-wise Daily Attendance', 'Shift-wise Attendance', 'Attendance Summary', 'Detailed Attendance', 'Roster Report', 'Late Arrival Report', 'Early Leaving Report', 'Overtime Report', 'Leave Report'],
  Payroll: ['Pay Slips', 'Salary Sheet', 'CTC Breakdown Report', 'Salary Sheet (with CTC Breakdown)', 'Advance Salary Report', 'Incentive Summary Report', 'Detailed Incentive Report', 'Reimbursement Report', 'Salary Revision Report', 'Payroll Summary Report'],
  Leave: ['Leave Balance Report', 'Leave Transactions'],
  'Employee List': ['Employee List Report'],
  Notes: ['Notes Report'],
  Expenses: ['Expense Claims Report'],
  Statutory: ['PF ECR', 'ESI Contribution', 'Professional Tax', 'Form 24Q data'],
};

// prices used by payment popups
export const PRICES = {
  staffVerification: 100,
  addStaffVerified: 100,
  bankVerification: 10,
  biometricDevice: 7500,
  seat: 49,
  growthPlusUpgrade: 29,
  siripayCard: 199,
};
