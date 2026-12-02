'use client';

import { useVisitorCount } from '@/hooks/data/useVisitorCount';

export default function VisitorBadge() {
  const { visitors, available } = useVisitorCount();

  if (!available || visitors === null || visitors < 1) return null;

  const label = `${visitors.toLocaleString('en-US')} learners`;

  return (
    <span
      className="fixed bottom-3 left-3 z-40 hidden h-8 items-center gap-2 rounded-control border border-paper-line bg-paper-panel px-2.5 shadow-paper-pop xl:flex"
      title={label}
      aria-label={label}
    >
      <span className="relative flex h-1.5 w-1.5 flex-shrink-0" aria-hidden="true">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-paper-accent opacity-60 motion-reduce:animate-none" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-paper-accent" />
      </span>
      <span className="whitespace-nowrap font-mono text-[9px] font-semibold uppercase tracking-[0.06em] text-paper-muted">
        {label}
      </span>
    </span>
  );
}
