import Link from 'next/link';
export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <h1 className="text-gradient text-7xl font-extrabold">404</h1>
      <div className="mt-3 text-lg font-bold text-ink">This page took a day off</div>
      <div className="mt-1 text-sm text-muted">The page you are looking for does not exist.</div>
      <Link href="/" className="mt-6 rounded-[10px] bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-glow">Back to dashboard</Link>
    </div>
  );
}
