'use client';
import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plug, Search, Check, RefreshCw, Settings2, Unplug, KeyRound, Webhook, Plus, Copy, Trash2, Lock, ShieldCheck, ArrowRight, Loader2, Activity, Send, Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { Card, Badge, Button, Field, Input, Toggle, Modal, Stat, cn } from '@/components/ui';
import { useEngage } from '@/lib/engage';
import { CATALOG, CATS, EVENTS, Integ, rand } from '@/lib/integrations';
import { audit } from '@/lib/audit';

const stamp = () => `Today, ${new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`;
const today = () => new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

export function Logo({ it, size = 40 }: { it: Integ; size?: number }) {
  return <span className="flex shrink-0 items-center justify-center rounded-xl text-[13px] font-bold text-white" style={{ width: size, height: size, background: it.color }}>{it.name.replace(/[^A-Za-z0-9 ]/g, '').split(' ').map((w) => w[0]).join('').slice(0, 2)}</span>;
}

/** Three-step connect flow: review access, credentials, sync settings. */
function ConnectModal({ it, by, onClose, needsApproval }: { it: Integ; by: 'HR' | 'Management'; onClose: () => void; needsApproval: boolean }) {
  const e = useEngage();
  const cur = e.integ[it.id];
  const [step, setStep] = useState(cur ? 2 : 0);
  const [c, setC] = useState({ key: '', secret: '', url: '', entity: '', host: '', user: '' }); const [err, setErr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false); const [authed, setAuthed] = useState(!!cur);
  const [cfg, setCfg] = useState({ dir: cur?.dir || 'Both', freq: cur?.freq || 'Real time', objects: cur?.objects || it.objects });
  const auth = () => {
    const er: Record<string, string> = {};
    if (it.auth === 'apikey') {
      if (c.key.trim().length < 16) er.key = 'API key looks too short (16+ characters)';
      if (c.url && !/^https:\/\/[\w.-]+\.[a-z]{2,}(\/.*)?$/i.test(c.url.trim())) er.url = 'Use a full https:// address';
    }
    if (it.auth === 'saml') {
      if (!/^https:\/\//i.test(c.url.trim())) er.url = 'Enter the IdP SSO URL (https://...)';
      if (c.entity.trim().length < 6) er.entity = 'Enter the IdP entity ID';
      if (!/BEGIN CERTIFICATE/.test(c.secret)) er.secret = 'Paste the X.509 certificate including BEGIN CERTIFICATE';
    }
    if (it.auth === 'sftp') {
      if (!/^[\w.-]+\.[a-z]{2,}$/i.test(c.host.trim())) er.host = 'Enter the SFTP host, e.g. sftp.bank.com';
      if (c.user.trim().length < 3) er.user = 'Enter the SFTP username';
    }
    setErr(er); if (Object.keys(er).length) return;
    setBusy(true);
    setTimeout(() => { setBusy(false); setAuthed(true); setStep(2); toast.success(it.auth === 'oauth' ? `Signed in to ${it.name}` : 'Connection test passed', { description: 'Credentials are stored encrypted' }); }, 1100);
  };
  const finish = () => {
    if (!cfg.objects.length) return setErr({ obj: 'Pick at least one thing to sync' });
    e.set({
      integ: { ...e.integ, [it.id]: { by, at: cur?.at || today(), dir: cfg.dir, freq: cfg.freq, objects: cfg.objects, lastSync: cur?.lastSync || (needsApproval ? 'Waiting for approval' : stamp()), calls: cur?.calls || 0, pending: needsApproval } },
      integLog: [{ t: stamp(), app: it.name, msg: cur ? 'Sync settings updated' : needsApproval ? 'Connected, waiting for management approval' : 'Connected and first sync done', ok: true }, ...e.integLog].slice(0, 60),
    });
    audit(cur ? 'Updated integration' : 'Connected integration', `${it.name} · ${cfg.dir} · ${cfg.freq}`);
    toast.success(cur ? 'Settings saved' : needsApproval ? `${it.name} sent to management for approval` : `${it.name} connected`); onClose();
  };
  const STEPS = ['Access', 'Sign in', 'Sync'];
  const pill = (on: boolean) => cn('rounded-xl border px-3 py-1.5 text-xs font-semibold transition', on ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-line text-body hover:border-brand-300');
  return (
    <Modal open onClose={onClose} width={560} title={<span className="flex items-center gap-3"><Logo it={it} size={34} />{cur ? `${it.name} settings` : `Connect ${it.name}`}</span>} sub={it.desc}>
      <div className="px-5 pt-4 sm:px-6"><div className="flex gap-2">{STEPS.map((s, i) => <div key={s} className="flex-1"><div className={cn('h-1.5 rounded-full', i <= step ? 'bg-brand-600' : 'bg-line')} /><div className={cn('mt-1 text-[11px] font-semibold', i <= step ? 'text-brand-700' : 'text-muted')}>{i + 1}. {s}</div></div>)}</div></div>
      <div className="max-h-[65vh] overflow-y-auto p-5 sm:p-6">
        <AnimatePresence mode="wait">
          {step === 0 && <motion.div key="a" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="space-y-4">
            <div className="text-[13px] font-semibold text-ink">{it.name} will be able to:</div>
            <div className="space-y-2">{it.perms.map((p) => <div key={p} className="flex items-center gap-2.5 rounded-xl bg-soft px-3 py-2.5 text-[13px]"><ShieldCheck className="h-4 w-4 text-brand-600" />{p}</div>)}</div>
            <div className="text-xs text-muted">Data synced: {it.objects.join(', ')}. You can disconnect any time and the access is revoked immediately.</div>
            {needsApproval && <div className="flex items-start gap-2 rounded-xl bg-gold-soft p-3 text-xs text-gold"><Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />This moves money or posts to the books, so management approves it before it goes live.</div>}
            <Button className="w-full" icon={ArrowRight} onClick={() => setStep(1)}>Continue</Button>
          </motion.div>}
          {step === 1 && <motion.div key="b" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="space-y-4">
            {it.auth === 'oauth' && <div className="space-y-3 text-center"><div className="text-[13px] text-body">You will be sent to {it.name} to sign in and allow access. No password is shared with Budgetree.</div><Button className="w-full" loading={busy} onClick={auth}>Sign in with {it.name}</Button></div>}
            {it.auth === 'apikey' && <>
              <Field label="API key" error={err.key} hint={`Find it in ${it.name} under Settings, API or Developer`}><Input type="password" autoComplete="off" value={c.key} onChange={(ev) => setC({ ...c, key: ev.target.value.trim() })} placeholder="Paste the key" /></Field>
              <Field label="Base URL (optional)" error={err.url}><Input value={c.url} onChange={(ev) => setC({ ...c, url: ev.target.value })} placeholder="https://api.example.com" /></Field>
              <Button className="w-full" loading={busy} onClick={auth}>Test and connect</Button>
            </>}
            {it.auth === 'saml' && <>
              <Field label="IdP SSO URL" error={err.url}><Input value={c.url} onChange={(ev) => setC({ ...c, url: ev.target.value })} placeholder="https://login.microsoftonline.com/..." /></Field>
              <Field label="IdP entity ID" error={err.entity}><Input value={c.entity} onChange={(ev) => setC({ ...c, entity: ev.target.value })} /></Field>
              <Field label="X.509 certificate" error={err.secret}><textarea rows={4} value={c.secret} onChange={(ev) => setC({ ...c, secret: ev.target.value })} className="w-full rounded-xl border border-line p-3 font-mono text-[11px] outline-none focus:border-brand-500" placeholder="-----BEGIN CERTIFICATE-----" /></Field>
              <div className="rounded-xl bg-soft p-3 text-[11px] text-body">Give your IdP these values: ACS URL <b>https://hr.budgetree.in/sso/acs</b> · Entity ID <b>budgetree-hr</b></div>
              <Button className="w-full" loading={busy} onClick={auth}>Save and test SSO</Button>
            </>}
            {it.auth === 'sftp' && <>
              <Field label="SFTP host" error={err.host}><Input value={c.host} onChange={(ev) => setC({ ...c, host: ev.target.value })} placeholder="sftp.bank.com" /></Field>
              <Field label="Username" error={err.user}><Input value={c.user} onChange={(ev) => setC({ ...c, user: ev.target.value })} /></Field>
              <div className="rounded-xl bg-soft p-3 text-[11px] text-body">Share this public key with your bank: <b className="break-all font-mono">ssh-ed25519 AAAAC3Nz...budgetree-hr</b></div>
              <Button className="w-full" loading={busy} onClick={auth}>Test connection</Button>
            </>}
          </motion.div>}
          {step === 2 && authed && <motion.div key="c" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="space-y-4">
            <Field label="Direction"><div className="flex flex-wrap gap-1.5">{['Import', 'Export', 'Both'].map((d) => <button key={d} onClick={() => setCfg({ ...cfg, dir: d })} className={pill(cfg.dir === d)}>{d === 'Import' ? `${it.name} to Budgetree` : d === 'Export' ? `Budgetree to ${it.name}` : 'Both ways'}</button>)}</div></Field>
            <Field label="How often"><div className="flex flex-wrap gap-1.5">{['Real time', 'Hourly', 'Daily', 'Manual'].map((d) => <button key={d} onClick={() => setCfg({ ...cfg, freq: d })} className={pill(cfg.freq === d)}>{d}</button>)}</div></Field>
            <Field label="What to sync" error={err.obj}><div className="grid gap-1.5 sm:grid-cols-2">{it.objects.map((o) => { const on = cfg.objects.includes(o); return <label key={o} className="flex cursor-pointer items-center gap-2 rounded-xl border border-line p-2.5 text-[13px]"><input type="checkbox" checked={on} onChange={() => setCfg({ ...cfg, objects: on ? cfg.objects.filter((x) => x !== o) : [...cfg.objects, o] })} className="h-4 w-4 accent-[#0f5a44]" />{o}</label>; })}</div></Field>
            <Button className="w-full" icon={Check} onClick={finish}>{cur ? 'Save settings' : needsApproval ? 'Send for approval' : 'Finish and sync'}</Button>
          </motion.div>}
        </AnimatePresence>
      </div>
    </Modal>
  );
}

function Webhooks({ by }: { by: string }) {
  const e = useEngage(); const [open, setOpen] = useState(false);
  const [f, setF] = useState({ url: '', events: [] as string[] }); const [err, setErr] = useState<Record<string, string>>({}); const [testing, setTesting] = useState('');
  const add = () => {
    const er: Record<string, string> = {};
    if (!/^https:\/\/[\w.-]+\.[a-z]{2,}(:\d+)?(\/\S*)?$/i.test(f.url.trim())) er.url = 'Use a public https:// URL';
    else if (e.webhooks.some((w) => w.url === f.url.trim())) er.url = 'This URL is already registered';
    if (!f.events.length) er.events = 'Pick at least one event';
    setErr(er); if (Object.keys(er).length) return;
    const w = { id: `WH-${Date.now().toString(36)}`, url: f.url.trim(), events: f.events, secret: `whsec_${rand(10)}`, on: true, last: 'Never called' };
    e.set({ webhooks: [w, ...e.webhooks] }); audit('Added webhook', `${w.url} · ${w.events.length} events · ${by}`); toast.success('Webhook added', { description: `Signing secret: ${w.secret}` }); setOpen(false); setF({ url: '', events: [] });
  };
  const test = (id: string) => { setTesting(id); setTimeout(() => { e.set({ webhooks: e.webhooks.map((w) => (w.id === id ? { ...w, last: `200 OK · ${stamp()}` } : w)) }); setTesting(''); toast.success('Test event delivered (200 OK)'); }, 900); };
  return (
    <Card title={<span className="flex items-center gap-2"><Webhook className="h-4 w-4 text-brand-600" />Webhooks</span>} sub="Send live events to your own systems" right={<Button size="sm" icon={Plus} onClick={() => { setErr({}); setOpen(true); }}>Add</Button>}>
      <div className="space-y-2">{e.webhooks.map((w) => (
        <div key={w.id} className="rounded-2xl border border-line p-3">
          <div className="flex items-center gap-2"><div className="min-w-0 flex-1 truncate font-mono text-[12px] text-ink">{w.url}</div><Toggle on={w.on} onChange={(v) => { e.set({ webhooks: e.webhooks.map((x) => (x.id === w.id ? { ...x, on: v } : x)) }); toast(v ? 'Webhook on' : 'Webhook paused'); }} /></div>
          <div className="mt-1.5 flex flex-wrap gap-1">{w.events.map((ev) => <span key={ev} className="rounded-md bg-soft px-1.5 py-0.5 font-mono text-[10.5px] text-body">{ev}</span>)}</div>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-muted"><span>Last: {w.last}</span><button onClick={() => { navigator.clipboard?.writeText(w.secret); toast('Signing secret copied'); }} className="flex items-center gap-1 font-semibold text-brand-700"><Copy className="h-3 w-3" />Secret</button><button onClick={() => test(w.id)} className="flex items-center gap-1 font-semibold text-brand-700">{testing === w.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3" />}Send test</button><button aria-label="Delete webhook" onClick={() => { e.set({ webhooks: e.webhooks.filter((x) => x.id !== w.id) }); audit('Deleted webhook', w.url); toast('Webhook deleted'); }} className="ml-auto text-muted hover:text-red-600"><Trash2 className="h-3.5 w-3.5" /></button></div>
        </div>))}
        {!e.webhooks.length && <div className="rounded-2xl bg-soft p-4 text-center text-xs text-muted">No webhooks yet</div>}
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="Add webhook" width={520}>
        <div className="space-y-4 p-5 sm:p-6">
          <Field label="Endpoint URL" error={err.url}><Input value={f.url} onChange={(ev) => setF({ ...f, url: ev.target.value })} placeholder="https://yourapp.com/hooks/budgetree" /></Field>
          <Field label="Events" error={err.events}><div className="grid gap-1.5 sm:grid-cols-2">{EVENTS.map((ev) => { const on = f.events.includes(ev); return <label key={ev} className="flex cursor-pointer items-center gap-2 rounded-xl border border-line p-2 font-mono text-[11.5px]"><input type="checkbox" checked={on} onChange={() => setF({ ...f, events: on ? f.events.filter((x) => x !== ev) : [...f.events, ev] })} className="h-4 w-4 accent-[#0f5a44]" />{ev}</label>; })}</div></Field>
          <div className="flex justify-end gap-2"><Button kind="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={add}>Add webhook</Button></div>
        </div>
      </Modal>
    </Card>
  );
}

function ApiKeys({ by }: { by: string }) {
  const e = useEngage(); const [open, setOpen] = useState(false); const [name, setName] = useState(''); const [scope, setScope] = useState('Read only'); const [err, setErr] = useState(''); const [shown, setShown] = useState('');
  const create = () => {
    if (name.trim().length < 3) return setErr('Name the key (3+ characters) so you know where it is used');
    const full = `bt_live_${rand(28)}`;
    e.set({ apiKeys: [{ id: `AK-${Date.now().toString(36)}`, name: name.trim(), scope, prefix: full.slice(0, 12), created: today(), by, lastUsed: 'Never' }, ...e.apiKeys] });
    audit('Created API key', `${name.trim()} · ${scope}`); setShown(full); setName(''); setErr('');
  };
  return (
    <Card title={<span className="flex items-center gap-2"><KeyRound className="h-4 w-4 text-brand-600" />API keys</span>} sub="For your developers to read or write HR data" right={<Button size="sm" icon={Plus} onClick={() => { setShown(''); setOpen(true); }}>New key</Button>}>
      <div className="space-y-2">{e.apiKeys.map((k) => (
        <div key={k.id} className="flex items-center gap-3 rounded-2xl border border-line p-3">
          <div className="min-w-0 flex-1"><div className="text-[13px] font-semibold text-ink">{k.name}</div><div className="truncate font-mono text-[11px] text-muted">{k.prefix}•••••••• · {k.scope} · by {k.by} · used {k.lastUsed}</div></div>
          <Button size="sm" kind="secondary" onClick={() => { e.set({ apiKeys: e.apiKeys.filter((x) => x.id !== k.id) }); audit('Revoked API key', k.name); toast('Key revoked. Apps using it stop working now.'); }}>Revoke</Button>
        </div>))}
        {!e.apiKeys.length && <div className="rounded-2xl bg-soft p-4 text-center text-xs text-muted">No API keys yet</div>}
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="New API key" width={480}>
        <div className="space-y-4 p-5 sm:p-6">{shown ? <>
          <div className="flex items-start gap-2 rounded-xl bg-gold-soft p-3 text-xs text-gold"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />Copy this key now. For safety it will not be shown again.</div>
          <div className="break-all rounded-xl border border-line bg-soft p-3 font-mono text-[12px]">{shown}</div>
          <Button className="w-full" icon={Copy} onClick={() => { navigator.clipboard?.writeText(shown); toast.success('Key copied'); setOpen(false); }}>Copy and close</Button>
        </> : <>
          <Field label="Key name" error={err}><Input value={name} onChange={(ev) => setName(ev.target.value.slice(0, 40))} placeholder="e.g. Power BI report" /></Field>
          <Field label="Access"><div className="flex gap-1.5">{['Read only', 'Read and write'].map((s) => <button key={s} onClick={() => setScope(s)} className={cn('rounded-xl border px-3 py-1.5 text-xs font-semibold', scope === s ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-line text-body')}>{s}</button>)}</div></Field>
          <Button className="w-full" onClick={create}>Create key</Button>
        </>}</div>
      </Modal>
    </Card>
  );
}

/** Integrations hub for the HR and management portals. */
export function IntegrationsHub({ scope }: { scope: 'hr' | 'mgmt' }) {
  const e = useEngage(); const by = scope === 'hr' ? 'HR' : 'Management'; const R = e.integRights; const mg = scope === 'mgmt';
  const [cat, setCat] = useState('All'); const [q, setQ] = useState(''); const [show, setShow] = useState<'all' | 'on'>('all');
  const [open, setOpen] = useState<Integ | null>(null); const [off, setOff] = useState<string | null>(null); const [syncing, setSyncing] = useState('');
  const [req, setReq] = useState({ app: '', why: '' }); const [rErr, setRErr] = useState('');
  const list = useMemo(() => CATALOG.filter((i) => (cat === 'All' || i.cat === cat) && (show === 'all' || e.integ[i.id]) && (i.name + i.desc + i.cat).toLowerCase().includes(q.toLowerCase())), [cat, q, show, e.integ]);
  const connected = Object.keys(e.integ).length; const pend = CATALOG.filter((i) => e.integ[i.id]?.pending);
  const calls = Object.values(e.integ).reduce((a, x) => a + (x.calls || 0), 0);
  const canConnect = (i: Integ) => mg || R.hrCanConnect;
  const needsApproval = (i: Integ) => !mg && !!i.finance && R.financeNeedsMgmt;
  const sync = (i: Integ) => { setSyncing(i.id); setTimeout(() => { e.set({ integ: { ...e.integ, [i.id]: { ...e.integ[i.id], lastSync: stamp(), calls: (e.integ[i.id].calls || 0) + 1 } }, integLog: [{ t: stamp(), app: i.name, msg: 'Manual sync completed', ok: true }, ...e.integLog].slice(0, 60) }); setSyncing(''); toast.success(`${i.name} synced`); }, 900); };
  const disconnect = (i: Integ) => { const n = { ...e.integ }; delete n[i.id]; e.set({ integ: n, integLog: [{ t: stamp(), app: i.name, msg: `Disconnected by ${by}`, ok: true }, ...e.integLog].slice(0, 60) }); audit('Disconnected integration', i.name); toast(`${i.name} disconnected`); setOff(null); };
  const approve = (i: Integ, yes: boolean) => { if (yes) { e.set({ integ: { ...e.integ, [i.id]: { ...e.integ[i.id], pending: false, lastSync: stamp() } } }); toast.success(`${i.name} approved and live`); } else { const n = { ...e.integ }; delete n[i.id]; e.set({ integ: n }); toast(`${i.name} request declined`); } audit(yes ? 'Approved integration' : 'Declined integration', i.name); };
  const request = () => { if (req.app.trim().length < 2) return setRErr('Which app do you want to connect?'); if (req.why.trim().length < 10) return setRErr('Tell us what should sync (10+ characters)'); e.addReq({ kind: 'ticket', who: by === 'HR' ? 'HR team' : 'Management', title: `Integration request: ${req.app.trim()}`, detail: req.why.trim() }); setReq({ app: '', why: '' }); setRErr(''); toast.success('Request sent to the Budgetree integrations team', { description: 'Most custom connectors go live in 5-7 working days' }); };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat i={0} label="Connected apps" value={connected} icon={Plug} sub={`${CATALOG.length} available`} />
        <Stat i={1} label="API calls today" value={calls} icon={Activity} tone="info" sub="Across all connections" />
        <Stat i={2} label="Webhooks" value={e.webhooks.filter((w) => w.on).length} icon={Webhook} tone="ok" sub={`${e.webhooks.length} registered`} />
        <Stat i={3} label="Waiting approval" value={pend.length} icon={Clock} tone={pend.length ? 'warn' : 'ok'} sub="Finance and banking apps" />
      </div>

      {mg && <Card title="Rules for HR" sub="Decide what HR can connect on its own">
        <div className="grid gap-2 sm:grid-cols-3">{([['hrCanConnect', 'HR can connect apps', 'HRMS, Slack, calendars and more'], ['financeNeedsMgmt', 'Finance apps need my approval', 'Banking, payouts and accounting'], ['appPersonal', 'Employees can link personal apps', 'Fitness, calendar and chat in the app']] as const).map(([k, t, d]) => <div key={k} className="flex items-start gap-3 rounded-2xl border border-line p-3"><div className="min-w-0 flex-1"><div className="text-[13px] font-semibold text-ink">{t}</div><div className="text-xs text-muted">{d}</div></div><Toggle on={R[k]} onChange={(v) => { e.set({ integRights: { ...R, [k]: v } }); audit('Changed integration rules', `${k} = ${v ? 'on' : 'off'}`); toast.success('Rule updated'); }} /></div>)}</div>
      </Card>}

      {mg && pend.length > 0 && <Card title="Waiting for your approval">{pend.map((i) => <div key={i.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-line p-3"><Logo it={i} /><div className="min-w-0 flex-1"><div className="text-[13px] font-semibold">{i.name}</div><div className="text-xs text-muted">Requested by {e.integ[i.id].by} · {e.integ[i.id].objects.join(', ')}</div></div><Button size="sm" kind="secondary" onClick={() => approve(i, false)}>Decline</Button><Button size="sm" icon={Check} onClick={() => approve(i, true)}>Approve</Button></div>)}</Card>}

      {!mg && !R.hrCanConnect && <div className="flex items-start gap-3 rounded-2xl bg-soft p-4 text-[13px] text-body"><Lock className="mt-0.5 h-4 w-4 shrink-0 text-muted" />Management has turned off connecting new apps for HR. You can still view and sync existing connections.</div>}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[200px] flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" /><Input className="pl-9" value={q} onChange={(ev) => setQ(ev.target.value)} placeholder="Search apps" /></div>
            <div className="flex gap-1 rounded-xl bg-soft p-1">{(['all', 'on'] as const).map((s) => <button key={s} onClick={() => setShow(s)} className={cn('rounded-lg px-3 py-1.5 text-xs font-semibold', show === s ? 'bg-white text-ink shadow-sm' : 'text-muted')}>{s === 'all' ? 'All apps' : `Connected (${connected})`}</button>)}</div>
          </div>
          <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">{['All', ...CATS].map((c) => <button key={c} onClick={() => setCat(c)} className={cn('shrink-0 rounded-xl border px-3 py-1.5 text-xs font-semibold transition', cat === c ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-line bg-white text-body hover:border-brand-300')}>{c}</button>)}</div>
          <div className="grid gap-3 md:grid-cols-2">{list.map((i, k) => { const c = e.integ[i.id]; return (
            <motion.div key={i.id} layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(k, 10) * 0.02 }} className={cn('flex min-w-0 flex-col rounded-2xl border bg-white p-4 shadow-card', c ? 'border-brand-200' : 'border-line/80')}>
              <div className="flex items-start gap-3"><Logo it={i} /><div className="min-w-0 flex-1"><div className="flex items-center gap-1.5 text-[14px] font-semibold text-ink"><span className="truncate">{i.name}</span>{i.finance && <Lock className="h-3 w-3 shrink-0 text-muted" aria-label="Finance app" />}</div><div className="text-[11px] text-muted">{i.cat}</div></div>{c && <Badge tone={c.pending ? 'warn' : 'ok'}>{c.pending ? 'Pending' : 'Connected'}</Badge>}</div>
              <p className="mt-2 flex-1 text-xs leading-relaxed text-body">{i.desc}</p>
              {c ? <div className="mt-3 border-t border-line pt-3">
                <div className="flex items-center gap-1 text-[11px] text-muted"><CheckCircle2 className="h-3 w-3 text-brand-600" />{c.freq} · {c.dir} · last sync {c.lastSync}</div>
                <div className="mt-2 flex gap-1.5">{!c.pending && <Button size="sm" kind="secondary" icon={syncing === i.id ? Loader2 : RefreshCw} onClick={() => sync(i)} disabled={!!syncing}>Sync</Button>}<Button size="sm" kind="secondary" icon={Settings2} onClick={() => setOpen(i)}>Settings</Button>
                  {off === i.id ? <Button size="sm" kind="danger" onClick={() => disconnect(i)}>Confirm</Button> : <button aria-label={`Disconnect ${i.name}`} onClick={() => { setOff(i.id); setTimeout(() => setOff(null), 4000); }} className="ml-auto rounded-xl border border-line px-2.5 text-muted hover:bg-red-50 hover:text-red-600"><Unplug className="h-4 w-4" /></button>}</div>
              </div> : <Button size="sm" className="mt-3 w-full" icon={Plug} disabled={!canConnect(i)} onClick={() => setOpen(i)}>{needsApproval(i) ? 'Connect (needs approval)' : 'Connect'}</Button>}
            </motion.div>); })}
            {!list.length && <div className="rounded-2xl border border-dashed border-line p-8 text-center text-sm text-muted md:col-span-2">No apps match. Request a custom integration on the right.</div>}
          </div>
        </div>
        <div className="min-w-0 space-y-4">
          <Webhooks by={by} />
          <ApiKeys by={by} />
          <Card title="Need another app?" sub="Our team builds custom connectors">
            <div className="space-y-3"><Input value={req.app} onChange={(ev) => setReq({ ...req, app: ev.target.value.slice(0, 40) })} placeholder="App name, e.g. Freshteam" /><textarea rows={3} value={req.why} onChange={(ev) => setReq({ ...req, why: ev.target.value.slice(0, 300) })} placeholder="What should sync, and which way?" className="w-full rounded-xl border border-line p-3 text-[13px] outline-none focus:border-brand-500" />{rErr && <div className="text-xs font-semibold text-red-600">{rErr}</div>}<Button className="w-full" kind="secondary" onClick={request}>Send request</Button></div>
          </Card>
          <Card title="Sync activity"><div className="space-y-2">{e.integLog.slice(0, 8).map((l, i) => <div key={i} className="flex items-start gap-2 text-xs"><span className={cn('mt-1 h-2 w-2 shrink-0 rounded-full', l.ok ? 'bg-brand-600' : 'bg-red-500')} /><div className="min-w-0"><div className="text-ink"><b>{l.app}</b> · {l.msg}</div><div className="text-[11px] text-muted">{l.t}</div></div></div>)}</div></Card>
        </div>
      </div>
      {open && <ConnectModal it={open} by={by as any} needsApproval={needsApproval(open)} onClose={() => setOpen(null)} />}
    </div>
  );
}
