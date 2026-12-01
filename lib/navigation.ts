'use client';

import { useSearchParams } from 'next/navigation';

export function usePageTab(param: string, options: string[], values = options) {
  const searchParams = useSearchParams();
  const active = options[values.indexOf(searchParams.get(param) ?? '')] ?? options[0];

  function selectTab(tab: string) {
    const value = values[options.indexOf(tab)];
    if (tab === active || value === undefined) return;
    const url = new URL(window.location.href);
    url.searchParams.set(param, value);
    window.history.pushState(null, '', url);
  }

  return [active, selectTab] as const;
}
