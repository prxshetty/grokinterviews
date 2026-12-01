'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { List, ListFilter, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import QuestionListPanel from './QuestionListPanel';
import type {
  DifficultyFilter,
  WorkspaceQuestion,
  WorkspaceState,
} from './useWorkspace';
import { DIFFICULTIES, normalizeDifficulty } from './useWorkspace';

interface QuestionsDropupProps {
  workspace: WorkspaceState;
  onSelect: (question: WorkspaceQuestion) => void;
}

const DIFFICULTY_LABELS: Record<DifficultyFilter, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

export default function QuestionsDropup({ workspace, onSelect }: QuestionsDropupProps) {
  const [open, setOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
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

  const counts = useMemo(() => {
    const next: Record<string, number> = {};
    for (const question of workspace.allQuestions) {
      const key = normalizeDifficulty(question.difficulty);
      if (key) next[key] = (next[key] ?? 0) + 1;
    }
    return next;
  }, [workspace.allQuestions]);

  return (
    <div ref={rootRef}>
      {open && (
        <div className="paper-scroll absolute inset-x-0 bottom-full z-30 mb-2 max-h-[min(60vh,420px)] overflow-y-auto rounded-paper border border-paper-line bg-paper-panel p-3 shadow-paper-pop">
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-paper-muted">
              Questions in this topic
            </p>
            <div className="flex flex-shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => setFilterOpen((value) => !value)}
                aria-label="Filter questions"
                aria-expanded={filterOpen}
                className={cn(
                  'rounded p-0.5 transition-colors',
                  filterOpen || workspace.difficulty
                    ? 'text-paper-ink'
                    : 'text-paper-muted hover:text-paper-ink'
                )}
              >
                <ListFilter className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close questions"
                className="rounded p-0.5 text-paper-muted transition-colors hover:text-paper-ink"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {filterOpen && (
            <div className="-mt-1 mb-2 flex flex-wrap items-center gap-1.5 border-b border-paper-line pb-2">
              <button
                type="button"
                onClick={() => workspace.setDifficulty(null)}
                aria-pressed={!workspace.difficulty}
                className={cn(
                  'rounded-full border px-2 py-1 font-mono text-[8px] font-semibold uppercase tracking-[0.06em] transition-colors active:scale-[0.98]',
                  !workspace.difficulty
                    ? 'border-transparent bg-paper-accent text-paper-accent-ink'
                    : 'border-paper-line bg-paper-panel text-paper-muted hover:text-paper-ink'
                )}
              >
                All
              </button>
              {DIFFICULTIES.map((difficulty) => (
                <button
                  key={difficulty}
                  type="button"
                  onClick={() =>
                    workspace.setDifficulty(
                      workspace.difficulty === difficulty ? null : difficulty
                    )
                  }
                  aria-pressed={workspace.difficulty === difficulty}
                  className={cn(
                    'rounded-full border px-2 py-1 font-mono text-[8px] font-semibold uppercase tracking-[0.06em] transition-colors active:scale-[0.98]',
                    workspace.difficulty === difficulty
                      ? 'border-transparent bg-paper-accent text-paper-accent-ink'
                      : 'border-paper-line bg-paper-panel text-paper-muted hover:text-paper-ink'
                  )}
                >
                  {DIFFICULTY_LABELS[difficulty]}
                  <span className="ml-1 opacity-60">{counts[difficulty] ?? 0}</span>
                </button>
              ))}
              <span className="ml-auto font-mono text-[9px] text-paper-muted">
                {workspace.questions.length} of {workspace.allQuestions.length}
              </span>
            </div>
          )}

          <QuestionListPanel
            workspace={workspace}
            onSelectQuestion={(question) => {
              onSelect(question);
              setOpen(false);
            }}
          />
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label="Show questions"
        aria-expanded={open}
        className={cn(
          'flex h-8 items-center gap-1 rounded-control border px-2 font-mono text-[9px] font-semibold uppercase tracking-[0.06em] transition-colors active:scale-[0.98]',
          open
            ? 'border-transparent bg-paper-accent text-paper-accent-ink'
            : 'border-paper-line bg-paper-panel text-paper-ink hover:border-paper-line-strong'
        )}
      >
        <List className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
