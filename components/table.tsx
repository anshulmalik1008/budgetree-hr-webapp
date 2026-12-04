'use client';
import { motion } from 'framer-motion';
import { ArrowUpDown, Inbox } from 'lucide-react';
import { ReactNode, useMemo, useState } from 'react';
import { cn, Check, Empty } from './ui';

export type Col<T> = { key: string; header: string; width?: number; render?: (r: T, i: number) => ReactNode; align?: 'left' | 'right' | 'center'; sort?: (r: T) => number | string };

export function DataTable<T extends { id?: string }>({ cols, rows, selectable, selected, onSelect, total, minWidth, onRowClick, pageSize = 0, empty = 'Nothing to show', rowKey }: {
  cols: Col<T>[]; rows: T[]; selectable?: boolean; selected?: string[]; onSelect?: (ids: string[]) => void; total?: ReactNode[];
  minWidth?: number; onRowClick?: (r: T) => void; pageSize?: number; empty?: string; rowKey?: (r: T, i: number) => string;
}) {
  const [sort, setSort] = useState<{ k: string; dir: 1 | -1 } | null>(null);
  const [page, setPage] = useState(0);
  const keyOf = (r: T, i: number) => rowKey?.(r, i) ?? (r as any).id ?? String(i);
  const sorted = useMemo(() => {
    if (!sort) return rows;
    const c = cols.find((c) => c.key === sort.k);
    if (!c?.sort) return rows;
    return [...rows].sort((a, b) => (c.sort!(a) > c.sort!(b) ? sort.dir : -sort.dir));
  }, [rows, sort, cols]);
  const pages = pageSize ? Math.max(1, Math.ceil(sorted.length / pageSize)) : 1;
  const view = pageSize ? sorted.slice(page * pageSize, page * pageSize + pageSize) : sorted;
  const sel = selected || [];
  const allOn = view.length > 0 && view.every((r, i) => sel.includes(keyOf(r, i)));

  return (
    <div className="overflow-hidden rounded-3xl border border-line/80 bg-white shadow-card">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left" style={{ minWidth }}>
          <thead>
            <tr className="bg-soft">
              {selectable && (
                <th className="w-11 py-3 pl-4">
                  <Check on={allOn} onChange={(v) => onSelect?.(v ? Array.from(new Set([...sel, ...view.map(keyOf)])) : sel.filter((s) => !view.map(keyOf).includes(s)))} />
                </th>
              )}
              {cols.map((c) => (
                <th key={c.key} style={{ width: c.width }} className={cn('whitespace-nowrap px-3 py-3 text-xs font-semibold text-muted', c.align === 'right' && 'text-right', c.align === 'center' && 'text-center')}>
                  {c.sort ? (
                    <button className="inline-flex items-center gap-1 hover:text-ink" onClick={() => setSort((s) => ({ k: c.key, dir: s?.k === c.key && s.dir === 1 ? -1 : 1 }))}>
                      {c.header}<ArrowUpDown className="h-3 w-3" />
                    </button>
                  ) : c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {view.map((r, i) => {
              const k = keyOf(r, i);
              const on = sel.includes(k);
              return (
                <motion.tr key={k} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 14) * 0.025 }}
                  onClick={() => onRowClick?.(r)}
                  className={cn('border-t border-line2 transition-colors', on ? 'bg-brand-50' : 'hover:bg-soft', onRowClick && 'cursor-pointer')}>
                  {selectable && <td className="py-3 pl-4"><Check on={on} onChange={(v) => onSelect?.(v ? [...sel, k] : sel.filter((s) => s !== k))} /></td>}
                  {cols.map((c) => (
                    <td key={c.key} className={cn('px-3 py-3 text-[13px] text-body', c.align === 'right' && 'text-right', c.align === 'center' && 'text-center')}>
                      {c.render ? c.render(r, i) : (r as any)[c.key] ?? '-'}
                    </td>
                  ))}
                </motion.tr>
              );
            })}
            {total && view.length > 0 && (
              <tr className="border-t border-line bg-brand-50 font-bold text-ink">
                {selectable && <td />}
                {total.map((t, i) => <td key={i} className={cn('px-3 py-3 text-[13px]', cols[i]?.align === 'right' && 'text-right')}>{t}</td>)}
              </tr>
            )}
          </tbody>
        </table>
        {view.length === 0 && <Empty icon={Inbox} title={empty} />}
      </div>
      {pageSize > 0 && sorted.length > pageSize && (
        <div className="flex items-center justify-between border-t border-line2 px-4 py-3 text-xs text-muted">
          <span>Showing {page * pageSize + 1}-{Math.min(sorted.length, (page + 1) * pageSize)} of {sorted.length}</span>
          <div className="flex gap-1.5">
            <button disabled={page === 0} onClick={() => setPage(page - 1)} className="rounded-lg border border-line px-2.5 py-1 font-medium text-body disabled:opacity-40">Previous</button>
            {Array.from({ length: pages }).map((_, p) => (
              <button key={p} onClick={() => setPage(p)} className={cn('rounded-lg border px-2.5 py-1 font-medium', p === page ? 'border-brand-300 bg-brand-100 text-brand-700' : 'border-line text-body')}>{p + 1}</button>
            ))}
            <button disabled={page >= pages - 1} onClick={() => setPage(page + 1)} className="rounded-lg border border-line px-2.5 py-1 font-medium text-body disabled:opacity-40">Next</button>
          </div>
        </div>
      )}
    </div>
  );
}
