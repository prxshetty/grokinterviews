'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { List, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import FilterMenu, { type FilterMenuOption } from './FilterMenu';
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

  const filterOptions: FilterMenuOption<DifficultyFilter | null>[] = useMemo(
    () => [
      { value: null, label: 'All', count: workspace.allQuestions.length },
      ...DIFFICULTIES.map((difficulty) => ({
        value: difficulty,
        label: DIFFICULTY_LABELS[difficulty],
        count: counts[difficulty] ?? 0,
      })),
    ],
    [counts, workspace.allQuestions.length]
  );

  return (
    <div ref={rootRef}>
      {open && (
        <div className="absolute inset-x-0 bottom-full z-30 flex max-h-[min(60vh,420px)] flex-col rounded-t-paper border border-b-0 border-paper-line bg-paper-panel shadow-paper-pop">
          <div className="flex items-center justify-end gap-1 px-3 pb-1 pt-2">
            <FilterMenu
              label="Filter questions"
              options={filterOptions}
              value={workspace.difficulty}
              onChange={workspace.setDifficulty}
              side="bottom"
            />
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close questions"
              className="flex h-6 w-6 items-center justify-center rounded-control border border-paper-line text-paper-muted transition-colors hover:border-paper-line-strong hover:text-paper-ink active:scale-[0.98]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="paper-scroll min-h-0 overflow-y-auto px-3 pb-3">
            <QuestionListPanel
              workspace={workspace}
              onSelectQuestion={(question) => {
                onSelect(question);
                setOpen(false);
              }}
            />
          </div>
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
