'use client';

import {
  BookOpen,
  ChevronUp,
  Loader2,
  MessageSquare,
  SkipBack,
  SkipForward,
} from 'lucide-react';

export function AnswerSkeleton({ loading = false }: { loading?: boolean }) {
  return (
    <section
      id="answer-panel"
      className="flex flex-col rounded-paper border border-paper-line bg-paper-panel p-2 scroll-mt-4 sm:p-2.5 lg:min-h-0 lg:flex-1 lg:scroll-mt-24"
      aria-label="Answer"
    >
      <div className="flex h-[min(52vh,520px)] min-h-[240px] flex-col items-center justify-center gap-2 overflow-hidden rounded-control bg-paper-sheet px-6 text-center lg:h-auto lg:min-h-0 lg:flex-1">
        {loading ? (
          <Loader2 className="h-6 w-6 animate-spin text-paper-muted" aria-hidden="true" />
        ) : (
          <MessageSquare className="h-6 w-6 text-paper-muted" aria-hidden="true" />
        )}
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-paper-ink">
          {loading ? 'Loading questions' : 'Select a question'}
        </p>
        <p className="max-w-xs font-sans text-sm leading-6 text-paper-muted">
          {loading
            ? 'Fetching the question set for this topic.'
            : 'Choose a question from the bottom list to read its answer.'}
        </p>
      </div>
    </section>
  );
}

export function ResourceSkeleton({ loading = false }: { loading?: boolean }) {
  return (
    <section
      className="flex flex-col rounded-paper border border-paper-line bg-paper-panel p-2 sm:p-2.5"
      aria-label="Resources"
    >
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-[6px] border border-paper-line bg-paper-sheet text-paper-muted">
          {loading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </span>
        <span className="line-clamp-1 min-w-0 flex-1 font-sans text-[11px] font-medium text-paper-ink">
          {loading ? 'Loading resources' : 'No resource selected'}
        </span>
        <span
          className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-control border border-paper-line text-paper-muted opacity-40"
          aria-hidden="true"
        >
          <SkipBack className="h-3.5 w-3.5" />
        </span>
        <span
          className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-control border border-paper-line text-paper-muted opacity-40"
          aria-hidden="true"
        >
          <SkipForward className="h-3.5 w-3.5" />
        </span>
        <span
          className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-control border border-paper-line text-paper-muted"
          aria-hidden="true"
        >
          <ChevronUp className="h-3.5 w-3.5" />
        </span>
      </div>
    </section>
  );
}
