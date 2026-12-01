// Validation rules used across all forms.
export type Rule = (v: string) => string | null;

export const required = (label: string): Rule => (v) => (!v || !String(v).trim() ? `${label} is required` : null);

export const V = {
  name: (v: string) => (!v.trim() ? 'Name is required' : !/^[A-Za-z][A-Za-z .'-]{1,59}$/.test(v.trim()) ? 'Use letters only (2-60 characters)' : v.trim().split(/\s+/).length < 2 ? 'Enter first and last name' : null),
  text: (label: string, min = 2) => (v: string) => (!v.trim() ? `${label} is required` : v.trim().length < min ? `${label} is too short` : null),
  mobile: (v: string) => { const d = v.replace(/\D/g, ''); return !d ? 'Mobile number is required' : d.length !== 10 ? 'Enter a 10-digit mobile number' : !/^[6-9]/.test(d) ? 'Indian mobile numbers start with 6, 7, 8 or 9' : null; },
  mobileOpt: (v: string) => (!v.replace(/\D/g, '') ? null : V.mobile(v)),
  email: (v: string) => (!v.trim() ? 'Email is required' : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? 'Enter a valid email address' : null),
  emailOpt: (v: string) => (!v.trim() ? null : V.email(v)),
  pan: (v: string) => (!v ? 'PAN is required' : !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(v.toUpperCase()) ? 'PAN format: ABCDE1234F' : null),
  aadhaar: (v: string) => { const d = v.replace(/\s/g, ''); return !d ? 'Aadhaar is required' : !/^[2-9][0-9]{11}$/.test(d) ? 'Aadhaar must be 12 digits and cannot start with 0 or 1' : null; },
  ifsc: (v: string) => (!v ? 'IFSC is required' : !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(v.toUpperCase()) ? 'IFSC format: HDFC0001234 (11 characters, 5th is 0)' : null),
  account: (v: string) => { const d = v.replace(/\s/g, ''); return !d ? 'Account number is required' : !/^[0-9]{9,18}$/.test(d) ? 'Account number must be 9 to 18 digits' : null; },
  upiOpt: (v: string) => (!v.trim() ? null : !/^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/.test(v.trim()) ? 'UPI ID format: name@bank' : null),
  uanOpt: (v: string) => (!v.replace(/\s/g, '') ? null : !/^[0-9]{12}$/.test(v.replace(/\s/g, '')) ? 'UAN must be 12 digits' : null),
  ctc: (v: string) => { const n = Number(v); return !v ? 'CTC is required' : isNaN(n) || n <= 0 ? 'Enter a valid amount' : n < 5000 ? 'CTC looks too low (min ₹5,000)' : n > 5000000 ? 'CTC looks too high (max ₹50,00,000)' : null; },
  ctcOpt: (v: string) => (!v ? null : V.ctc(v)),
  amount: (min: number, max: number) => (v: string | number) => { const n = Number(v); return !n ? 'Enter an amount' : n < min ? `Minimum is ₹${min.toLocaleString('en-IN')}` : n > max ? `Maximum is ₹${max.toLocaleString('en-IN')}` : null; },
  date: (label: string) => (v: string) => (!v ? `${label} is required` : isNaN(Date.parse(v)) ? 'Enter a valid date' : null),
  notPast: (label: string) => (v: string) => (!v ? `${label} is required` : new Date(v) < new Date(new Date().toDateString()) ? `${label} cannot be in the past` : null),
  otp: (v: string) => (!/^[0-9]{6}$/.test(v) ? 'Enter the 6-digit OTP' : null),
};

export function check<T extends Record<string, string>>(values: T, rules: Partial<Record<keyof T, (v: string) => string | null>>) {
  const errors: Partial<Record<keyof T, string>> = {};
  for (const k in rules) {
    const e = rules[k]!(values[k] ?? '');
    if (e) errors[k] = e;
  }
  return errors;
}
