'use client';
import { useEngage } from './engage';
import { useSession, ADMIN_ACCOUNTS } from './session';

/** Records an action in the audit trail that management sees on the HR Monitor page. */
export function audit(action: string, detail: string) {
  try {
    const s = useSession.getState();
    const onApp = typeof window !== 'undefined' && window.location.pathname.startsWith('/app');
    const acc = ADMIN_ACCOUNTS[s.email];
    const by = onApp ? 'Employee app' : acc?.name || 'System';
    const role = onApp ? 'Employee' : acc?.portal === 'mgmt' ? 'Management' : 'HR';
    const at = new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
    const st = useEngage.getState();
    st.set({ audit: [{ at, by, role, action, detail }, ...st.audit].slice(0, 300) });
  } catch { /* never block the action */ }
}
