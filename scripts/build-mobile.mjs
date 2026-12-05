// Builds a static copy of the employee app for the Android/iOS wrapper (Capacitor).
// API routes cannot be statically exported, so they are moved aside during the build;
// the app falls back to on-device simulation for payments and verification.
import { execSync } from 'node:child_process';
import { existsSync, renameSync, rmSync } from 'node:fs';

const api = 'app/api', parked = '.api-parked';
if (existsSync(parked)) rmSync(parked, { recursive: true, force: true });
if (existsSync(api)) renameSync(api, parked);
try {
  execSync('npx next build', { stdio: 'inherit', env: { ...process.env, NEXT_OUTPUT: 'export', NEXT_PUBLIC_APP_ONLY: '1', NEXT_PUBLIC_SYNC_URL: process.env.NEXT_PUBLIC_SYNC_URL || 'https://budgetree-hr-webapp.vercel.app' } });
  console.log('\nStatic employee app ready in ./out');
} finally {
  if (existsSync(parked)) renameSync(parked, api);
}
