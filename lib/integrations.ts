/** Catalog of third-party apps that Budgetree HR can connect to. */
export type Auth = 'oauth' | 'apikey' | 'saml' | 'sftp';
export type Integ = { id: string; name: string; cat: string; desc: string; auth: Auth; color: string; objects: string[]; perms: string[]; personal?: boolean; finance?: boolean };
export const CATS = ['HRMS & payroll', 'Attendance devices', 'Collaboration', 'Identity & SSO', 'Accounting', 'Payments & banking', 'Calendar & email', 'Fitness & wellness', 'Rewards & gifting', 'Recruitment', 'Storage & e-sign'];
const I = (id: string, name: string, cat: string, desc: string, auth: Auth, color: string, objects: string[], perms: string[], x: Partial<Integ> = {}): Integ => ({ id, name, cat, desc, auth, color, objects, perms, ...x });
export const CATALOG: Integ[] = [
  I('keka', 'Keka', 'HRMS & payroll', 'Two-way employee master and payroll inputs sync.', 'apikey', '#1F6FEB', ['Employees', 'Departments', 'Payroll inputs', 'Leave balances'], ['Read employee records', 'Write attendance and leave']),
  I('darwinbox', 'Darwinbox', 'HRMS & payroll', 'Import org structure, managers and joiners automatically.', 'apikey', '#2E3A8C', ['Employees', 'Org structure', 'Joiners and exits'], ['Read employee records']),
  I('zoho-people', 'Zoho People', 'HRMS & payroll', 'Sync employees, leave and attendance with Zoho.', 'oauth', '#D7392D', ['Employees', 'Leave', 'Attendance'], ['Read and write HR data']),
  I('sap-sf', 'SAP SuccessFactors', 'HRMS & payroll', 'Enterprise employee master via OData API.', 'apikey', '#0A6ED1', ['Employees', 'Positions', 'Cost centres'], ['Read employee records']),
  I('essl', 'eSSL biometric', 'Attendance devices', 'Pull punches from eSSL / ZKTeco face and fingerprint devices.', 'apikey', '#0F766E', ['Device punches', 'Device users'], ['Read device logs']),
  I('matrix', 'Matrix COSEC', 'Attendance devices', 'Door access and attendance from Matrix COSEC.', 'apikey', '#B45309', ['Device punches'], ['Read device logs']),
  I('slack', 'Slack', 'Collaboration', 'Post recognitions, birthdays and approvals into channels.', 'oauth', '#4A154B', ['Recognitions', 'Celebrations', 'Approval alerts'], ['Post messages to chosen channels', 'Read channel list'], { personal: true }),
  I('teams', 'Microsoft Teams', 'Collaboration', 'Recognize and approve from inside Teams.', 'oauth', '#4B53BC', ['Recognitions', 'Approval alerts'], ['Post messages', 'Read team list'], { personal: true }),
  I('whatsapp', 'WhatsApp Business', 'Collaboration', 'Send OTPs, payslip alerts and reminders on WhatsApp.', 'apikey', '#128C7E', ['OTP', 'Payslip alerts', 'Reminders'], ['Send template messages'], { personal: true }),
  I('gws', 'Google Workspace', 'Identity & SSO', 'Sign in with Google and sync the user directory.', 'oauth', '#1A73E8', ['Users', 'Groups'], ['Read directory', 'Single sign-on']),
  I('azure', 'Microsoft Entra ID', 'Identity & SSO', 'SSO and user provisioning with Azure AD.', 'saml', '#0078D4', ['Users', 'Groups'], ['Single sign-on', 'SCIM provisioning']),
  I('okta', 'Okta', 'Identity & SSO', 'SAML SSO and SCIM provisioning.', 'saml', '#191919', ['Users'], ['Single sign-on', 'SCIM provisioning']),
  I('tally', 'Tally Prime', 'Accounting', 'Post salary, reimbursement and TDS journals to Tally.', 'apikey', '#1D4ED8', ['Salary journals', 'Reimbursements', 'TDS'], ['Write vouchers'], { finance: true }),
  I('zoho-books', 'Zoho Books', 'Accounting', 'Push payroll journals and expense claims.', 'oauth', '#E42527', ['Payroll journals', 'Expenses'], ['Write journals'], { finance: true }),
  I('razorpayx', 'RazorpayX Payroll', 'Payments & banking', 'Pay salaries and advances from your current account.', 'apikey', '#0C2451', ['Salary payouts', 'Advances'], ['Create payouts'], { finance: true }),
  I('icici', 'ICICI Connected Banking', 'Payments & banking', 'Bulk salary transfer straight from ICICI CIB.', 'sftp', '#AE282E', ['Salary payouts', 'Bank statements'], ['Upload payment files', 'Read statements'], { finance: true }),
  I('siripay', 'SiriPay payouts', 'Payments & banking', 'Budgetree payouts for incentives, rewards and UPI cashback.', 'apikey', '#0F5A44', ['Incentive payouts', 'Reward wallet'], ['Create payouts'], { finance: true }),
  I('gcal', 'Google Calendar', 'Calendar & email', 'Leave, holidays and interviews on the calendar.', 'oauth', '#1A73E8', ['Leave', 'Holidays', 'Interviews'], ['Create calendar events'], { personal: true }),
  I('outlook', 'Outlook / Microsoft 365', 'Calendar & email', 'Calendar sync and email notifications through Microsoft 365.', 'oauth', '#0F6CBD', ['Leave', 'Holidays', 'Emails'], ['Create events', 'Send mail'], { personal: true }),
  I('gfit', 'Google Fit', 'Fitness & wellness', 'Step counts for fitness challenges.', 'oauth', '#34A853', ['Steps', 'Active minutes'], ['Read activity'], { personal: true }),
  I('apple-health', 'Apple Health', 'Fitness & wellness', 'Steps and workouts from iPhone and Watch.', 'oauth', '#FF2D55', ['Steps', 'Workouts'], ['Read activity'], { personal: true }),
  I('strava', 'Strava', 'Fitness & wellness', 'Runs and rides count towards challenges.', 'oauth', '#FC4C02', ['Runs', 'Rides'], ['Read activities'], { personal: true }),
  I('fitbit', 'Fitbit', 'Fitness & wellness', 'Steps and sleep from Fitbit devices.', 'oauth', '#00B0B9', ['Steps', 'Sleep'], ['Read activity'], { personal: true }),
  I('redemption', 'Budgetree Redemption Portal', 'Rewards & gifting', 'Points redeem for 500+ gift card brands, travel and merchandise.', 'apikey', '#0F5A44', ['Points', 'Orders', 'Gift cards'], ['Create orders', 'Read catalog']),
  I('naukri', 'Naukri RMS', 'Recruitment', 'Bring candidates from job posts into Recruitment.', 'apikey', '#275DF5', ['Candidates', 'Job posts'], ['Read applications']),
  I('linkedin', 'LinkedIn Jobs', 'Recruitment', 'Publish openings and import applicants.', 'oauth', '#0A66C2', ['Job posts', 'Candidates'], ['Post jobs', 'Read applicants']),
  I('gdrive', 'Google Drive', 'Storage & e-sign', 'Save letters and payslips to Drive folders.', 'oauth', '#0F9D58', ['Letters', 'Payslips'], ['Create files in one folder'], { personal: true }),
  I('leegality', 'Leegality e-sign', 'Storage & e-sign', 'Aadhaar e-sign for offer and appointment letters.', 'apikey', '#5B21B6', ['Letters'], ['Send documents for signature']),
];
export const EVENTS = ['employee.added', 'employee.exited', 'attendance.punch', 'leave.requested', 'leave.approved', 'claim.approved', 'payroll.paid', 'recognition.created', 'reward.redeemed'];
export const rand = (n: number) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
