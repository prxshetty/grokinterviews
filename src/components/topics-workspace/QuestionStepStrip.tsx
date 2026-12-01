'use client';

import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { WorkspaceQuestion } from './useWorkspace';

interface QuestionStepStripProps {
  questions: WorkspaceQuestion[];
  selectedId: number | null;
  selectedIndex: number;
  onSelect: (question: WorkspaceQuestion) => void;
  onPrevious: () => void;
  onNext: () => void;
}

export default function QuestionStepStrip({
  questions,
  selectedId,
  selectedIndex,
  onSelect,
  onPrevious,
  onNext,
}: QuestionStepStripProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const active = container?.querySelector<HTMLElement>('[data-active="true"]');
    if (!container || !active) return;
    const left = active.offsetLeft - container.clientWidth / 2 + active.clientWidth / 2;
    container.scrollTo({ left: Math.max(0, left), behavior: 'auto' });
  }, [selectedId]);

  if (questions.length === 0) return null;

  return (
    <section
      className=""
      aria-label="Questions in this topic"
    >
      <div className="mb-2 flex items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-paper-muted">
            In this topic
          </p>
          <p className="mt-1 font-mono text-[10px] font-semibold text-paper-ink">
            Question {selectedIndex >= 0 ? selectedIndex + 1 : 0} of {questions.length}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onPrevious}
            disabled={selectedIndex <= 0}
            className="flex h-8 items-center gap-1 rounded-control border border-paper-line bg-paper-panel px-2 font-mono text-[9px] font-semibold uppercase tracking-[0.06em] text-paper-ink transition-colors hover:border-paper-line-strong disabled:cursor-not-allowed disabled:opacity-40 active:scale-[0.98]"
            aria-label="Previous question"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Previous</span>
          </button>
          <button
            type="button"
            onClick={onNext}
            disabled={selectedIndex < 0 || selectedIndex >= questions.length - 1}
            className="flex h-8 items-center gap-1 rounded-control border border-paper-line bg-paper-panel px-2 font-mono text-[9px] font-semibold uppercase tracking-[0.06em] text-paper-ink transition-colors hover:border-paper-line-strong disabled:cursor-not-allowed disabled:opacity-40 active:scale-[0.98]"
            aria-label="Next question"
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        ref={containerRef}
        className="paper-scroll flex gap-1.5 overflow-x-auto pb-2"
      >
        {questions.map((question, index) => {
          const active = question.id === selectedId;
          return (
            <button
              key={question.id}
              type="button"
              data-active={active ? 'true' : undefined}
              aria-current={active ? 'true' : undefined}
              onClick={() => onSelect(question)}
              title={question.question_text}
              className={cn(
                'flex w-[88px] flex-shrink-0 flex-col items-center gap-1.5 rounded-control border px-1.5 py-2 text-center transition-colors active:scale-[0.98]',
                active
                  ? 'border-transparent bg-paper-accent text-paper-accent-ink shadow-paper-pop'
                  : 'border-paper-line bg-paper-panel text-paper-muted hover:border-paper-line-strong hover:text-paper-ink'
              )}
            >
              <span
                className={cn(
                  'flex h-6 w-6 items-center justify-center rounded-full border font-mono text-[9px] font-bold',
                  active
                    ? 'border-paper-accent-ink bg-paper-panel text-paper-accent-ink'
                    : 'border-paper-line bg-paper-sheet text-paper-muted'
                )}
              >
                {index + 1}
              </span>
              <span className="line-clamp-1 w-full text-[8px] font-medium leading-3">
                {question.question_text}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
