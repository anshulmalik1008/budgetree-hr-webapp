import type { Person } from './data';
/** HR staff are employees too. Their requests, attendance, payroll and reviews are handled by management, not by HR itself. */
export const HR_DEPT = 'People';
export const isHRStaff = (name: string, people: Person[]) => people.some((p) => p.name === name && p.dept === HR_DEPT);

/** True when HR is trying to approve a request raised by someone in the HR team. Management must do that. */
export function hrSelfApproval(who: string | undefined, people: Person[]) {
  if (!who || typeof window === 'undefined') return false;
  if (location.pathname.indexOf('/hr') !== 0) return false;
  try { const sess = JSON.parse(localStorage.getItem('budgetree-session-v1') || '{}').state || {}; if (sess.portal !== 'hr') return false; } catch { return false; }
  return isHRStaff(who, people);
}
export const HR_SELF_MSG = 'HR team requests are approved by management (CEO). Find them under Management > HR team.';
