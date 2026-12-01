'use client';

import { BookOpen, ChevronUp, MessageSquare } from 'lucide-react';

export function AnswerSkeleton() {
  return (
    <section
      id="answer-panel"
      className="flex flex-col scroll-mt-4 lg:min-h-0 lg:flex-1 lg:scroll-mt-24"
      aria-label="Answer"
    >
      <div className="relative z-20 flex items-center justify-between gap-2 border-b border-paper-line bg-paper pb-2 lg:sticky lg:top-0">
        <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-paper-muted">
          Answer
        </p>
      </div>

      <div className="mt-2 h-[min(52vh,520px)] min-h-[240px] overflow-hidden rounded-control bg-paper-sheet lg:h-auto lg:min-h-0 lg:flex-1">
        <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
          <MessageSquare className="h-6 w-6 text-paper-muted" aria-hidden="true" />
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-paper-ink">
            Select a question
          </p>
          <p className="max-w-xs font-sans text-sm leading-6 text-paper-muted">
            Choose a question from the bottom list to read its answer.
          </p>
        </div>
      </div>
    </section>
  );
}

export function ResourceSkeleton() {
  return (
    <section
      className="flex items-center gap-2 rounded-paper border border-paper-line bg-paper-panel p-2 sm:p-2.5"
      aria-label="Resources"
    >
      <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-[6px] border border-paper-line bg-paper-sheet text-paper-muted">
        <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-sans text-[11px] font-medium text-paper-ink">
          No resource selected
        </span>
        <span className="mt-0.5 block truncate font-mono text-[8px] uppercase tracking-[0.06em] text-paper-muted">
          Pick a question
        </span>
      </span>
      <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-control border border-paper-line text-paper-muted opacity-40">
        <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
    </section>
  );
}
