'use client';

import { Loader2 } from 'lucide-react';

interface WorkspacePlaceholderProps {
  title: string;
  description: string;
  loading?: boolean;
  className?: string;
}

/** Shared empty/loading state used across the workspace panels. */
export function WorkspacePlaceholder({
  title,
  description,
  loading = false,
  className,
}: WorkspacePlaceholderProps) {
  return (
    <div
      className={`flex h-full flex-col items-center justify-center gap-2 px-6 text-center ${className ?? ''}`}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin text-paper-muted" aria-hidden="true" />
      ) : null}
      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-paper-muted">
        {title}
      </p>
      <p className="max-w-xs font-sans text-xs leading-5 text-paper-muted">{description}</p>
    </div>
  );
}

export function AnswerSkeleton({ loading = false }: { loading?: boolean }) {
  return (
    <section
      id="answer-panel"
      className="flex flex-col rounded-paper border border-paper-line bg-paper-panel p-2 scroll-mt-4 lg:min-h-0 lg:flex-1 lg:scroll-mt-24"
      aria-label="Answer"
    >
      <div className="flex h-[min(52vh,520px)] min-h-[240px] flex-col overflow-hidden lg:h-auto lg:min-h-0 lg:flex-1">
        <WorkspacePlaceholder
          loading={loading}
          title={loading ? 'Loading questions' : 'No answer generated'}
          description={
            loading
              ? 'Fetching the question set for this topic.'
              : 'Pick a question from the list below to generate its answer.'
          }
        />
      </div>
    </section>
  );
}

export function ResourceSkeleton({ loading = false }: { loading?: boolean }) {
  return (
    <section
      className="flex flex-col items-center justify-center gap-1 rounded-paper border border-paper-line bg-paper-panel px-2 py-2 text-center"
      aria-label="Resources"
    >
      <span className="line-clamp-1 block font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-paper-muted">
        {loading ? 'Loading resources' : 'No resource selected'}
      </span>
      <span className="line-clamp-1 block max-w-[16rem] font-sans text-[10px] leading-4 text-paper-muted">
        {loading
          ? 'Fetching the recommended resources.'
          : 'Choose a question to see its resources.'}
      </span>
    </section>
  );
}
