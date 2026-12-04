// Seed data for Engage. All people and numbers are dummy data.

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
  P({ id: 'BT-115', name: 'Ananya Singh', role: 'Customer Success Lead', dept: 'Support', doj: '28/02/2024', phone: '+91 92000 00000', ctc: 68000, manager: 'Kabir Sethi', bank: 'HDFC Bank', acct: 'XXXXXX5400', ifsc: 'HDFC0001234', mode: 'Selfie', gender: 'Female', dob: '01/01/1988', shift: 'Morning 08:00 - 17:00' }),
  P({ id: 'BT-116', name: 'Farhan Ali', role: 'Sales Manager', dept: 'Sales', doj: '11/06/2023', phone: '+91 93731 04271', ctc: 90000, manager: 'Nikhil Rao', bank: 'ICICI Bank', acct: 'XXXXXX5437', ifsc: 'ICIC0004321', mode: 'Face + GPS', gender: 'Male', dob: '08/06/1989', shift: 'Field 10:00 - 19:00' }),
  P({ id: 'BT-117', name: 'Gaurav Saini', role: 'DevOps Engineer', dept: 'Engineering', doj: '02/09/2024', phone: '+91 94462 08542', ctc: 88000, manager: 'Arjun Mehta', bank: 'State Bank of India', acct: 'XXXXXX5474', ifsc: 'SBIN0011223', mode: 'Selfie', gender: 'Male', dob: '15/11/1990', shift: 'General 09:30 - 18:30' }),
  P({ id: 'BT-118', name: 'Kavya Menon', role: 'Marketing Manager', dept: 'Marketing', doj: '15/01/2025', phone: '+91 95193 12813', ctc: 78000, manager: 'Nikhil Rao', bank: 'Axis Bank', acct: 'XXXXXX5511', ifsc: 'UTIB0000456', mode: 'Face + GPS', gender: 'Female', dob: '22/04/1991', shift: 'General 09:30 - 18:30' }),
  P({ id: 'BT-119', name: 'Manish Tiwari', role: 'Gifting Operations Lead', dept: 'Gifting Ops', doj: '20/03/2024', phone: '+91 96924 17084', ctc: 62000, manager: 'Kabir Sethi', bank: 'Kotak Mahindra Bank', acct: 'XXXXXX5548', ifsc: 'KKBK0000789', mode: 'Biometric', gender: 'Male', dob: '01/09/1992', shift: 'General 09:30 - 18:30' }),
  P({ id: 'BT-120', name: 'Neha Gupta', role: 'Payroll Specialist', dept: 'Finance', doj: '05/05/2024', phone: '+91 97655 21355', ctc: 58000, manager: 'Sara Khan', bank: 'HDFC Bank', acct: 'XXXXXX5585', ifsc: 'HDFC0001234', mode: 'Selfie', gender: 'Female', dob: '08/02/1993', shift: 'General 09:30 - 18:30', bankStatus: 'Not verified' }),
  P({ id: 'BT-121', name: 'Priya Das', role: 'Content Writer', dept: 'Marketing', doj: '18/07/2025', phone: '+91 98386 25626', ctc: 40000, manager: 'Kavya Menon', bank: 'ICICI Bank', acct: 'XXXXXX5622', ifsc: 'ICIC0004321', mode: 'Face + GPS', gender: 'Female', dob: '15/07/1994', shift: 'General 09:30 - 18:30' }),
  P({ id: 'BT-122', name: 'Ritesh Kumar', role: 'Warehouse Supervisor', dept: 'Operations', doj: '09/10/2023', phone: '+91 99117 29897', ctc: 36000, manager: 'Kabir Sethi', bank: 'State Bank of India', acct: 'XXXXXX5659', ifsc: 'SBIN0011223', mode: 'Biometric', gender: 'Male', dob: '22/12/1995', shift: 'General 09:30 - 18:30' }),
  P({ id: 'BT-123', name: 'Siddharth Rao', role: 'Mobile Developer', dept: 'Engineering', doj: '14/11/2024', phone: '+91 90848 34168', ctc: 82000, manager: 'Arjun Mehta', bank: 'Axis Bank', acct: 'XXXXXX5696', ifsc: 'UTIB0000456', mode: 'Selfie', gender: 'Male', dob: '01/05/1996', shift: 'General 09:30 - 18:30' }),
  P({ id: 'BT-124', name: 'Farah Qureshi', role: 'Talent Acquisition', dept: 'People', doj: '01/08/2025', phone: '+91 91579 38439', ctc: 48000, manager: 'Anshul Malik', bank: 'Kotak Mahindra Bank', acct: 'XXXXXX5733', ifsc: 'KKBK0000789', mode: 'Face + GPS', gender: 'Female', dob: '08/10/1997', shift: 'General 09:30 - 18:30' }),
  P({ id: 'BT-125', name: 'Harsh Vardhan', role: 'Data Analyst', dept: 'Product', doj: '23/02/2025', phone: '+91 97310 42710', ctc: 60000, manager: 'Nisha Kapoor', bank: 'HDFC Bank', acct: 'XXXXXX5770', ifsc: 'HDFC0001234', mode: 'Selfie', gender: 'Male', dob: '15/03/1998', shift: 'General 09:30 - 18:30' }),
  P({ id: 'BT-126', name: 'Simran Kaur', role: 'Customer Support Executive', dept: 'Support', doj: '30/06/2025', phone: '+91 98041 46981', ctc: 28000, manager: 'Ananya Singh', bank: 'ICICI Bank', acct: 'XXXXXX5807', ifsc: 'ICIC0004321', mode: 'Face + GPS', gender: 'Female', dob: '22/08/1999', shift: 'Morning 08:00 - 17:00' }),
  P({ id: 'BT-127', name: 'Yash Agarwal', role: 'Partnerships Manager', dept: 'Sales', doj: '12/12/2024', phone: '+91 99772 51252', ctc: 76000, manager: 'Farhan Ali', bank: 'State Bank of India', acct: 'XXXXXX5844', ifsc: 'SBIN0011223', mode: 'Face + GPS', gender: 'Male', dob: '01/01/1988', shift: 'Field 10:00 - 19:00' }),
  P({ id: 'BT-128', name: 'Lakshmi Pillai', role: 'Accounts Executive', dept: 'Finance', doj: '08/04/2025', phone: '+91 93503 55523', ctc: 34000, manager: 'Neha Gupta', bank: 'Axis Bank', acct: 'XXXXXX5881', ifsc: 'UTIB0000456', mode: 'Selfie', gender: 'Female', dob: '08/06/1989', shift: 'General 09:30 - 18:30' }),
  P({ id: 'BT-129', name: 'Arnav Bhatia', role: 'QA Engineer', dept: 'Quality', doj: '17/09/2025', phone: '+91 94234 59794', ctc: 46000, manager: 'Dev Sharma', bank: 'Kotak Mahindra Bank', acct: 'XXXXXX5918', ifsc: 'KKBK0000789', mode: 'Biometric', gender: 'Male', dob: '15/11/1990', shift: 'General 09:30 - 18:30', bankStatus: 'Not verified' }),
  P({ id: 'BT-130', name: 'Divya Chauhan', role: 'Gifting Coordinator', dept: 'Gifting Ops', doj: '03/10/2025', phone: '+91 95965 64065', ctc: 30000, manager: 'Manish Tiwari', bank: 'HDFC Bank', acct: 'XXXXXX5955', ifsc: 'HDFC0001234', mode: 'Biometric', gender: 'Female', dob: '22/04/1991', shift: 'General 09:30 - 18:30' }),
  P({ id: 'BT-131', name: 'Mohit Yadav', role: 'Field Sales Executive', dept: 'Sales', doj: '21/01/2026', phone: '+91 96696 68336', ctc: 32000, manager: 'Farhan Ali', bank: 'ICICI Bank', acct: 'XXXXXX5992', ifsc: 'ICIC0004321', mode: 'Face + GPS', gender: 'Male', dob: '01/09/1992', shift: 'Field 10:00 - 19:00' }),
  P({ id: 'BT-132', name: 'Sneha Kulkarni', role: 'Product Designer', dept: 'Product', doj: '10/02/2026', phone: '+91 92427 72607', ctc: 64000, manager: 'Nisha Kapoor', bank: 'State Bank of India', acct: 'XXXXXX6029', ifsc: 'SBIN0011223', mode: 'Selfie', gender: 'Female', dob: '08/02/1993', shift: 'General 09:30 - 18:30' }),
  P({ id: 'BT-133', name: 'Aditya Rawat', role: 'Backend Developer', dept: 'Engineering', doj: '05/03/2026', phone: '+91 90158 76878', ctc: 70000, manager: 'Arjun Mehta', bank: 'Axis Bank', acct: 'XXXXXX6066', ifsc: 'UTIB0000456', mode: 'Selfie', gender: 'Male', dob: '15/07/1994', shift: 'General 09:30 - 18:30' }),
  P({ id: 'BT-134', name: 'Zoya Sheikh', role: 'Social Media Executive', dept: 'Marketing', doj: '19/04/2026', phone: '+91 91889 81149', ctc: 35000, manager: 'Kavya Menon', bank: 'Kotak Mahindra Bank', acct: 'XXXXXX6103', ifsc: 'KKBK0000789', mode: 'Face + GPS', gender: 'Female', dob: '22/12/1995', shift: 'General 09:30 - 18:30', status: 'Probation', type: 'Probation' }),
  P({ id: 'BT-135', name: 'Rajat Mishra', role: 'Logistics Executive', dept: 'Operations', doj: '27/05/2026', phone: '+91 93620 85420', ctc: 30000, manager: 'Ritesh Kumar', bank: 'HDFC Bank', acct: 'XXXXXX6140', ifsc: 'HDFC0001234', mode: 'Biometric', gender: 'Male', dob: '01/05/1996', shift: 'General 09:30 - 18:30' }),
  P({ id: 'BT-136', name: 'Nandini Joshi', role: 'Compliance Officer', dept: 'Legal', doj: '02/07/2026', phone: '+91 94351 89691', ctc: 58000, manager: 'Anshul Malik', bank: 'ICICI Bank', acct: 'XXXXXX6177', ifsc: 'ICIC0004321', mode: 'Selfie', gender: 'Female', dob: '08/10/1997', shift: 'General 09:30 - 18:30' }),
  P({ id: 'BT-137', name: 'Varun Khanna', role: 'Solutions Architect', dept: 'Engineering', doj: '15/08/2026', phone: '+91 95082 93962', ctc: 135000, manager: 'Arjun Mehta', bank: 'State Bank of India', acct: 'XXXXXX6214', ifsc: 'SBIN0011223', mode: 'Selfie', gender: 'Male', dob: '15/03/1998', shift: 'General 09:30 - 18:30' }),
  P({ id: 'BT-138', name: 'Ayesha Siddiqui', role: 'Customer Support Executive', dept: 'Support', doj: '01/10/2026', phone: '+91 96813 98233', ctc: 27000, manager: 'Ananya Singh', bank: 'Axis Bank', acct: 'XXXXXX6251', ifsc: 'UTIB0000456', mode: 'Face + GPS', gender: 'Female', dob: '22/08/1999', shift: 'Morning 08:00 - 17:00', status: 'Probation', type: 'Probation' }),
  P({ id: 'BT-139', name: 'Kunal Bajaj', role: 'Inside Sales Executive', dept: 'Sales', doj: '03/11/2026', phone: '+91 97544 02504', ctc: 30000, manager: 'Yash Agarwal', bank: 'Kotak Mahindra Bank', acct: 'XXXXXX6288', ifsc: 'KKBK0000789', mode: 'Face + GPS', gender: 'Male', dob: '01/01/1988', shift: 'Field 10:00 - 19:00', status: 'Probation', type: 'Probation' }),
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

/** Demo mode: any new mobile number signs in as a freshly created employee with a random name. */
const FIRST = ['Aarav', 'Ishaan', 'Kabir', 'Vihaan', 'Reyansh', 'Arjun', 'Dhruv', 'Ayaan', 'Ananya', 'Diya', 'Saanvi', 'Myra', 'Aadhya', 'Kiara', 'Navya', 'Tara', 'Rhea', 'Aditi', 'Nikhil', 'Pranav'];
const LAST = ['Sharma', 'Verma', 'Gupta', 'Singh', 'Mehra', 'Bansal', 'Chopra', 'Saxena', 'Kapoor', 'Malhotra', 'Iyer', 'Nair', 'Reddy', 'Das', 'Jain', 'Agarwal'];
const ROLES: [string, string][] = [['Sales Executive', 'Sales'], ['Software Engineer', 'Engineering'], ['Customer Support Executive', 'Support'], ['Operations Executive', 'Operations'], ['Marketing Executive', 'Marketing'], ['Accounts Executive', 'Finance'], ['Product Designer', 'Product']];
export function demoPerson(phone10: string, taken: string[]): Person {
  const r = (n: number) => Math.floor(Math.random() * n);
  let name = ''; for (let i = 0; i < 20 && (!name || taken.includes(name)); i++) name = `${FIRST[r(FIRST.length)]} ${LAST[r(LAST.length)]}`;
  const [role, dept] = ROLES[r(ROLES.length)];
  const d = new Date(); d.setDate(d.getDate() - 30 - r(400));
  const doj = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
  return P({ id: `BT-${500 + r(9000)}`, name, role, dept, doj, phone: `+91 ${phone10.slice(0, 5)} ${phone10.slice(5)}`, ctc: 30000 + r(50) * 1000, manager: 'Anshul Malik', gender: /a$/.test(name.split(' ')[0]) ? 'Female' : 'Male', email: `${name.split(' ')[0].toLowerCase()}.${phone10.slice(-4)}@budgetree.in` });
}

export const LEAVE_REQUESTS = [
  { id: 'LR-311', who: 'Sara Khan', type: 'Casual leave', dates: '03 - 04 Dec 2026', days: 2, reason: "Sister's wedding", level: 'Level 1 of 2' },
  { id: 'LR-312', who: 'Dev Sharma', type: 'Sick leave', dates: '01 Dec 2026', days: 1, reason: 'Fever, will share prescription', level: 'Level 1 of 1' },
  { id: 'LR-313', who: 'Pooja Nair', type: 'Privileged leave', dates: '24 - 31 Dec 2026', days: 6, reason: 'Year-end vacation to Goa', level: 'Level 2 of 2' },
  { id: 'LR-315', who: 'Siddharth Rao', type: 'Casual leave', dates: '08 Dec 2026', days: 1, reason: 'Bank work', level: 'Level 1 of 1' },
  { id: 'LR-316', who: 'Kavya Menon', type: 'Privileged leave', dates: '15 - 19 Dec 2026', days: 5, reason: 'Family trip to Kerala', level: 'Level 1 of 2' },
  { id: 'LR-317', who: 'Ritesh Kumar', type: 'Sick leave', dates: '04 Dec 2026', days: 1, reason: 'Back pain', level: 'Level 1 of 1' },
  { id: 'LR-318', who: 'Simran Kaur', type: 'Casual leave', dates: '12 Dec 2026', days: 1, reason: 'College convocation', level: 'Level 1 of 1' },
  { id: 'LR-319', who: 'Gaurav Saini', type: 'Work from home', dates: '09 - 10 Dec 2026', days: 2, reason: 'Internet installation at new flat', level: 'Level 1 of 1' },
  { id: 'LR-314', who: 'Riya Sen', type: 'Comp off', dates: '05 Dec 2026', days: 1, reason: 'Worked on 22 Nov (Sunday)', level: 'Level 1 of 1' },
];

export const CLAIMS = [
  { id: 'RC-2305', who: 'Farhan Ali', date: '02 Dec 2026', cat: 'Client meeting', desc: 'Lunch with Hindware procurement team', amount: 2840 },
  { id: 'RC-2304', who: 'Mohit Yadav', date: '01 Dec 2026', cat: 'Travel', desc: 'Fuel for dealer visits - Ghaziabad', amount: 1650 },
  { id: 'RC-2303', who: 'Manish Tiwari', date: '30 Nov 2026', cat: 'Courier', desc: 'Urgent sample hampers to Cyient', amount: 1180 },
  { id: 'RC-2302', who: 'Kavya Menon', date: '29 Nov 2026', cat: 'Software', desc: 'Canva Pro - December', amount: 499 },
  { id: 'RC-2301', who: 'Yash Agarwal', date: '28 Nov 2026', cat: 'Travel', desc: 'Train to Jaipur for partner meet', amount: 1320 },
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
  { id: 'RG-86', who: 'Simran Kaur', date: '02 Dec 2026', req: 'Missed punch out', change: 'Out at 05:10 PM', reason: 'Left in a hurry for a doctor visit' },
  { id: 'RG-87', who: 'Mohit Yadav', date: '01 Dec 2026', req: 'Wrong location', change: 'Dealer site - Meerut', reason: 'Field visit' },
  { id: 'RG-85', who: 'Karan Malhotra', date: '24 Nov 2026', req: 'Half day to full day', change: 'Full day', reason: 'Stayed late for release' },
];

export const ADVANCE_REQUESTS = [
  { id: 'AR-21', who: 'Kabir Sethi', type: 'Medical emergency', amount: 25000, emi: 2500, months: 10 },
  { id: 'AR-23', who: 'Ritesh Kumar', type: 'Salary advance', amount: 8000, emi: 4000, months: 2 },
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
  'Ananya Singh': { time: '07:55 AM', loc: 'Noida HQ - Sector 62', how: 'Selfie', late: false },
  'Farhan Ali': { time: '10:02 AM', loc: 'Field - Gurugram', how: 'Face verified', late: false },
  'Gaurav Saini': { time: '09:31 AM', loc: 'Noida HQ - Sector 62', how: 'Selfie', late: false },
  'Kavya Menon': { time: '09:40 AM', loc: 'Noida HQ - Sector 62', how: 'Face verified', late: false },
  'Manish Tiwari': { time: '09:12 AM', loc: 'Greater Noida warehouse', how: 'Biometric', late: false },
  'Neha Gupta': { time: '09:26 AM', loc: 'Noida HQ - Sector 62', how: 'Selfie', late: false },
  'Ritesh Kumar': { time: '09:05 AM', loc: 'Greater Noida warehouse', how: 'Biometric', late: false },
  'Siddharth Rao': { time: '09:58 AM', loc: 'Noida HQ - Sector 62', how: 'Selfie', late: true },
  'Harsh Vardhan': { time: '09:20 AM', loc: 'Noida HQ - Sector 62', how: 'Selfie', late: false },
  'Simran Kaur': { time: '08:04 AM', loc: 'Noida HQ - Sector 62', how: 'Face verified', late: false },
  'Yash Agarwal': { time: '10:15 AM', loc: 'Client site - Delhi', how: 'Face verified', late: false },
  'Divya Chauhan': { time: '09:34 AM', loc: 'Greater Noida warehouse', how: 'Biometric', late: false },
  'Sneha Kulkarni': { time: '09:45 AM', loc: 'Noida HQ - Sector 62', how: 'Selfie', late: true },
  'Varun Khanna': { time: '09:18 AM', loc: 'Noida HQ - Sector 62', how: 'Selfie', late: false },
  'Ayesha Siddiqui': { time: '08:11 AM', loc: 'Noida HQ - Sector 62', how: 'Face verified', late: false },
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
