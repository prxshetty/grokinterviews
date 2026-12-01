'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, ListFilter } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface FilterMenuOption<T extends string | null> {
  value: T;
  label: string;
  count?: number;
}

interface FilterMenuProps<T extends string | null> {
  label: string;
  options: FilterMenuOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Highlight the trigger when a non-default filter is active. */
  indicateActive?: boolean;
  /** Which side of the trigger the menu opens on. */
  side?: 'top' | 'bottom';
}

export default function FilterMenu<T extends string | null>({
  label,
  options,
  value,
  onChange,
  indicateActive = true,
  side = 'top',
}: FilterMenuProps<T>) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const active = open || (indicateActive && value !== null);

  return (
    <div ref={rootRef} className="relative flex-shrink-0">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={label}
        title={label}
        className={cn(
          'flex h-6 w-6 items-center justify-center rounded-control border transition-colors active:scale-[0.98]',
          active
            ? 'border-transparent bg-paper-accent text-paper-accent-ink'
            : 'border-paper-line text-paper-muted hover:border-paper-line-strong hover:text-paper-ink'
        )}
      >
        <ListFilter className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="menu"
          aria-label={label}
          className={cn(
            'absolute right-0 z-30 w-48 rounded-paper border border-paper-line bg-paper-panel p-1 shadow-paper-pop',
            side === 'top' ? 'bottom-full mb-1' : 'top-full mt-1'
          )}
        >
          {options.map((option) => {
            const selected = option.value === value;
            return (
              <button
                key={option.value ?? 'all'}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                className={cn(
                  'flex w-full items-center gap-2 rounded-control px-2 py-1.5 text-left font-mono text-[9px] font-semibold uppercase tracking-[0.06em] transition-colors',
                  selected
                    ? 'bg-paper-accent text-paper-accent-ink'
                    : 'text-paper-muted hover:bg-paper-sheet hover:text-paper-ink'
                )}
              >
                <span className="flex w-3 flex-shrink-0 items-center justify-center">
                  {selected ? <Check className="h-3 w-3" aria-hidden="true" /> : null}
                </span>
                <span className="min-w-0 flex-1 truncate">{option.label}</span>
                {option.count !== undefined ? (
                  <span
                    className={cn(
                      'text-[8px]',
                      selected ? 'text-paper-accent-ink' : 'text-paper-muted'
                    )}
                  >
                    {option.count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
