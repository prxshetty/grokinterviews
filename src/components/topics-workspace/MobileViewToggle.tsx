'use client';

import { BookOpen, MessageSquareText } from 'lucide-react';
import { cn } from '@/lib/utils';

export type MobileView = 'resource' | 'answer';

interface MobileViewToggleProps {
  value: MobileView;
  onChange: (view: MobileView) => void;
}

const OPTIONS: { value: MobileView; label: string; Icon: typeof BookOpen }[] = [
  { value: 'resource', label: 'Resources', Icon: BookOpen },
  { value: 'answer', label: 'Answer', Icon: MessageSquareText },
];

export default function MobileViewToggle({ value, onChange }: MobileViewToggleProps) {
  return (
    <div
      role="tablist"
      aria-label="Workspace view"
      className="flex w-full items-stretch border-b border-paper-line"
    >
      {OPTIONS.map(({ value: optionValue, label, Icon }) => {
        const active = value === optionValue;
        return (
          <button
            key={optionValue}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(optionValue)}
            className={cn(
              'relative flex flex-1 items-center justify-center gap-1.5 py-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] transition-colors active:bg-paper-panel',
              active ? 'text-paper-ink' : 'text-paper-muted hover:text-paper-ink'
            )}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            {label}
            <span
              aria-hidden="true"
              className={cn(
                'absolute inset-x-0 bottom-0 h-0.5 bg-paper-ink transition-opacity',
                active ? 'opacity-100' : 'opacity-0'
              )}
            />
          </button>
        );
      })}
    </div>
  );
}
