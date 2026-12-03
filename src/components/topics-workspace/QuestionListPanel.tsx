'use client';

import { useMemo } from 'react';
import { Bookmark, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { WorkspaceQuestion, WorkspaceState } from './useWorkspace';
import DifficultyBadge from './DifficultyBadge';

interface QuestionListPanelProps {
  workspace: WorkspaceState;
  onSelectQuestion: (question: WorkspaceQuestion) => void;
}

export default function QuestionListPanel({
  workspace,
  onSelectQuestion,
}: QuestionListPanelProps) {
  const groups = useMemo(() => {
    const map = new Map<number, { id: number; name: string; questions: WorkspaceQuestion[] }>();
    for (const question of workspace.filteredQuestions) {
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
  }, [workspace.filteredQuestions]);

  if (workspace.filteredQuestions.length === 0) {
    return (
      <p className="py-6 text-center font-mono text-[10px] uppercase tracking-[0.08em] text-paper-muted">
        {workspace.bookmarkedOnly
          ? 'No bookmarked questions in this topic'
          : 'No matching questions'}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {groups.map((group) => (
        <section key={group.id} aria-label={group.name}>
          <div className="mb-1.5">
            <h3 className="truncate font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-paper-muted">
              {group.name}
            </h3>
          </div>

          <ul className="flex flex-col gap-1">
            {group.questions.map((question) => {
              const index = workspace.filteredQuestions.findIndex(
                (item) => item.id === question.id
              );
              const active = workspace.selectedQuestion?.id === question.id;
              const bookmarked = workspace.bookmarkedQuestionIds.has(question.id);
              return (
                <li key={question.id}>
                  <button
                    type="button"
                    onClick={() => onSelectQuestion(question)}
                    aria-current={active ? 'true' : undefined}
                    className={cn(
                      'flex w-full items-start gap-2 rounded-control border px-2 py-1.5 text-left transition-colors active:scale-[0.995]',
                      active
                        ? 'border-transparent bg-paper-accent text-paper-accent-ink shadow-paper-pop'
                        : 'border-paper-line bg-paper-sheet text-paper-ink hover:border-paper-line-strong'
                    )}
                  >
                    <span
                      className={cn(
                        'mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-[4px] border font-mono text-[8px] font-semibold',
                        active
                          ? 'border-transparent text-paper-accent-ink'
                          : 'border-paper-line text-paper-muted'
                      )}
                    >
                      {active ? (
                        <Check className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        index + 1
                      )}
                    </span>
                    <span className="min-w-0 flex-1 font-sans text-[11px] font-medium leading-4">
                      {question.question_text}{' '}
                      <DifficultyBadge
                        difficulty={question.difficulty}
                        size="sm"
                        className="ml-1 align-middle"
                      />
                    </span>
                    {bookmarked ? (
                      <Bookmark
                        className="mt-0.5 h-3 w-3 flex-shrink-0 text-paper-callout-ink"
                        fill="currentColor"
                        aria-hidden="true"
                      />
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
