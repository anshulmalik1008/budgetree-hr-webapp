'use client';
import { AppHeader, useMe } from '@/components/app-ui';
import { CopilotChat } from '@/components/engage/copilot';
export default function C() { const me = useMe(); return (<div className="flex h-[calc(100%)] flex-col"><AppHeader title="Copilot" sub="Ask about leave, pay, points" back="/app" /><div className="mx-3 h-[calc(100dvh-230px)] overflow-hidden rounded-[26px] bg-white ring-1 ring-black/5 md:h-[600px]"><CopilotChat role="emp" me={me.name} compact /></div></div>); }
