'use client';

import { useMemo } from 'react';
import { ListFilter } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { DifficultyFilter, WorkspaceQuestion, WorkspaceState } from './useWorkspace';
import { DIFFICULTIES, normalizeDifficulty } from './useWorkspace';

interface QuestionListPanelProps {
  workspace: WorkspaceState;
  onSelectQuestion: (question: WorkspaceQuestion) => void;
}

const DIFFICULTY_LABELS: Record<DifficultyFilter, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

export default function QuestionListPanel({
  workspace,
  onSelectQuestion,
}: QuestionListPanelProps) {
  const groups = useMemo(() => {
    const map = new Map<number, { id: number; name: string; questions: WorkspaceQuestion[] }>();
    for (const question of workspace.questions) {
      const category = question.categories;
      const group = map.get(category.id);
      if (group) {
        group.questions.push(question);
      } else {
        map.set(category.id, {
          id: category.id,
          name: category.name,
          questions: [question],
        });
      }
    }
    return Array.from(map.values());
  }, [workspace.questions]);

  const counts = useMemo(() => {
    const next: Record<string, number> = {};
    for (const question of workspace.allQuestions) {
      const key = normalizeDifficulty(question.difficulty);
      if (key) next[key] = (next[key] ?? 0) + 1;
    }
    return next;
  }, [workspace.allQuestions]);

  return (
    <div className="flex flex-col gap-3">
      <div className="-mx-1 flex flex-col gap-2 border-b border-paper-line bg-paper-sheet px-1 pb-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <ListFilter className="h-3.5 w-3.5 text-paper-muted" aria-hidden="true" />
            <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-paper-muted">
              Filter
            </span>
          </div>
          <span className="font-mono text-[9px] text-paper-muted">
            {workspace.questions.length} of {workspace.allQuestions.length}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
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
        </div>
      </div>

      {workspace.questions.length === 0 ? (
        <div className="rounded-paper border border-dashed border-paper-line bg-paper-panel p-5 text-center">
          <p className="font-mono text-xs font-semibold text-paper-ink">
            No matching questions
          </p>
          <p className="mt-1 font-sans text-sm leading-6 text-paper-muted">
            Clear the difficulty filter to see the full set.
          </p>
          <button
            type="button"
            onClick={() => workspace.setDifficulty(null)}
            className="mt-3 rounded-control border border-paper-line bg-paper-sheet px-3 py-2 font-mono text-[9px] font-semibold uppercase tracking-[0.06em] text-paper-ink transition-colors hover:border-paper-line-strong"
          >
            Clear filter
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {groups.map((group) => (
            <section key={group.id} aria-label={group.name}>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <h3 className="truncate font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-paper-muted">
                  {group.name}
                </h3>
                <span className="flex-shrink-0 font-mono text-[8px] text-paper-muted">
                  {group.questions.length}
                </span>
              </div>

              <ul className="flex flex-col gap-1">
                {group.questions.map((question) => {
                  const index = workspace.questions.findIndex(
                    (item) => item.id === question.id
                  );
                  const active = workspace.selectedQuestion?.id === question.id;
                  return (
                    <li key={question.id}>
                      <button
                        type="button"
                        onClick={() => onSelectQuestion(question)}
                        aria-current={active ? 'true' : undefined}
                        className={cn(
                          'flex w-full items-start gap-2 rounded-control border px-2 py-2 text-left transition-colors active:scale-[0.995]',
                          active
                            ? 'border-transparent bg-paper-accent text-paper-accent-ink shadow-paper-pop'
                            : 'border-paper-line bg-paper-panel text-paper-ink hover:border-paper-line-strong hover:bg-paper-sheet'
                        )}
                      >
                        <span
                          className={cn(
                            'mt-0.5 w-4 flex-shrink-0 font-mono text-[8px] font-semibold',
                            active ? 'text-paper-accent-ink' : 'text-paper-muted'
                          )}
                        >
                          {index + 1}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="line-clamp-3 block font-sans text-[11px] font-medium leading-4">
                            {question.question_text}
                          </span>
                          {question.difficulty && (
                            <span
                              className={cn(
                                'mt-1 block font-mono text-[8px] uppercase tracking-[0.06em]',
                                active ? 'text-paper-accent-ink' : 'text-paper-muted'
                              )}
                            >
                              {question.difficulty}
                            </span>
                          )}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
