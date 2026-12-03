'use client';

import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { Bookmark, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import QuestionListPanel from './QuestionListPanel';
import { DIFFICULTY_THEME } from './difficultyTheme';
import type {
  DifficultyFilter,
  WorkspaceQuestion,
  WorkspaceState,
} from './useWorkspace';
import { DIFFICULTIES, normalizeDifficulty } from './useWorkspace';

interface QuestionsDropupProps {
  workspace: WorkspaceState;
  onSelect: (question: WorkspaceQuestion) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  triggerRef?: RefObject<HTMLElement | null>;
}

const DIFFICULTY_LABELS: Record<DifficultyFilter, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

const DIFFICULTY_LETTERS: Record<DifficultyFilter, string> = {
  beginner: 'B',
  intermediate: 'I',
  advanced: 'A',
};

export default function QuestionsDropup({
  workspace,
  onSelect,
  open,
  onOpenChange,
  triggerRef,
}: QuestionsDropupProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (rootRef.current?.contains(target)) return;
      if (triggerRef?.current?.contains(target)) return;
      onOpenChange(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onOpenChange(false);
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onOpenChange, open, triggerRef]);

  const counts = useMemo(() => {
    const next: Record<string, number> = {};
    for (const question of workspace.allQuestions) {
      const key = normalizeDifficulty(question.difficulty);
      if (key) next[key] = (next[key] ?? 0) + 1;
    }
    return next;
  }, [workspace.allQuestions]);

  const bookmarkCount = useMemo(
    () =>
      workspace.allQuestions.filter((question) =>
        workspace.bookmarkedQuestionIds.has(question.id)
      ).length,
    [workspace.allQuestions, workspace.bookmarkedQuestionIds]
  );

  return (
    <div ref={rootRef}>
      {open && (
        <div className="absolute -left-px -right-px bottom-full z-30 flex max-h-[min(60vh,420px)] flex-col rounded-t-paper border border-b-0 border-paper-line bg-paper-panel">
          <div className="flex items-center gap-1 px-3 pb-1 pt-2">
            <span className="mr-auto font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-paper-muted">
              Questions
            </span>
            {DIFFICULTIES.map((difficulty) => {
              const active = workspace.difficulty === difficulty;
              const theme = DIFFICULTY_THEME[difficulty];
              return (
                <span key={difficulty} className="group relative">
                  <button
                    type="button"
                    onClick={() => workspace.setDifficulty(active ? null : difficulty)}
                    aria-pressed={active}
                    aria-label={DIFFICULTY_LABELS[difficulty]}
                    className={`flex h-6 w-6 items-center justify-center rounded-control border font-mono text-[9px] font-bold transition-[border-color,opacity,transform] hover:opacity-90 active:scale-[0.98] ${theme.filter} ${
                      active ? theme.filterActive : ''
                    }`}
                  >
                    {DIFFICULTY_LETTERS[difficulty]}
                  </button>
                  <span
                    role="tooltip"
                    className="pointer-events-none absolute bottom-full left-1/2 z-40 mb-1 -translate-x-1/2 whitespace-nowrap rounded-control border border-paper-line bg-paper-panel px-2 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.06em] text-paper-ink opacity-0 shadow-paper-pop transition-opacity group-hover:opacity-100"
                  >
                    {DIFFICULTY_LABELS[difficulty]} · {counts[difficulty] ?? 0}
                  </span>
                </span>
              );
            })}
            <span className="group relative">
              <button
                type="button"
                onClick={() => workspace.setBookmarkedOnly(!workspace.bookmarkedOnly)}
                aria-pressed={workspace.bookmarkedOnly}
                aria-label="Bookmarked questions only"
                className={cn(
                  'flex h-6 w-6 items-center justify-center rounded-control border transition-colors active:scale-[0.98]',
                  workspace.bookmarkedOnly
                    ? 'border-transparent bg-paper-callout text-paper-callout-ink'
                    : 'border-paper-line bg-paper-panel text-paper-muted hover:border-paper-line-strong hover:text-paper-ink'
                )}
              >
                <Bookmark
                  className={cn(
                    'h-3 w-3',
                    workspace.bookmarkedOnly && 'fill-current'
                  )}
                  aria-hidden="true"
                />
              </button>
              <span
                role="tooltip"
                className="pointer-events-none absolute bottom-full left-1/2 z-40 mb-1 -translate-x-1/2 whitespace-nowrap rounded-control border border-paper-line bg-paper-panel px-2 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.06em] text-paper-ink opacity-0 shadow-paper-pop transition-opacity group-hover:opacity-100"
              >
                Bookmarked · {bookmarkCount}
              </span>
            </span>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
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
                onOpenChange(false);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
