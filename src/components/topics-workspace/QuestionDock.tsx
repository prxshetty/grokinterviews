'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import DifficultyBadge from './DifficultyBadge';
import PaperBookmarkButton from './PaperBookmarkButton';
import QuestionsDropup from './QuestionsDropup';
import type { WorkspaceState } from './useWorkspace';

interface QuestionDockProps {
  workspace: WorkspaceState;
}

/**
 * Bottom dock that always shows the current question for the workspace.
 * The question text doubles as the trigger for the question list drop-up.
 */
export default function QuestionDock({ workspace }: QuestionDockProps) {
  const question = workspace.selectedQuestion;
  const [questionsOpen, setQuestionsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setQuestionsOpen(false);
  }, [question?.id]);

  if (!workspace.activeTopic) {
    return (
      <div
        className="flex flex-col items-center justify-center gap-1 rounded-paper border border-paper-line bg-paper-panel px-3 py-3 text-center"
        aria-label="Current question"
      >
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-paper-muted">
          No question selected
        </p>
        <p className="font-sans text-xs leading-5 text-paper-muted">
          Pick a question from the list below to see it here.
        </p>
      </div>
    );
  }

  const showQuestionsDropup = workspace.allQuestions.length > 0;

  const bookmarkTarget =
    question &&
    workspace.selectedQuestionTopicId !== null &&
    workspace.selectedCategoryId !== null &&
    Number.isFinite(question.id) &&
    Number.isFinite(workspace.selectedQuestionTopicId) &&
    Number.isFinite(workspace.selectedCategoryId)
      ? {
          questionId: question.id,
          topicId: workspace.selectedQuestionTopicId,
          categoryId: workspace.selectedCategoryId,
        }
      : null;

  return (
    <section
      className={cn(
        'relative flex flex-col gap-2 rounded-paper border border-paper-line bg-paper-panel p-3',
        questionsOpen && 'rounded-t-none border-t-transparent'
      )}
      aria-label="Current question"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-paper-muted">
            {question
              ? `Question ${workspace.selectedIndex + 1} of ${workspace.questions.length}`
              : 'No question selected'}
          </span>
          <span className="h-1 w-1 rounded-full bg-paper-line-strong" aria-hidden="true" />
          <span className="hidden font-mono text-[9px] uppercase tracking-[0.06em] text-paper-muted sm:inline">
            {question?.categories.name ??
              workspace.activeTopic?.label ??
              workspace.activeSection?.label ??
              'Question set'}
          </span>
          {question ? (
            <>
              <span
                className="hidden h-1 w-1 rounded-full bg-paper-line-strong sm:block"
                aria-hidden="true"
              />
              <DifficultyBadge difficulty={question.difficulty} />
              {bookmarkTarget ? (
                <PaperBookmarkButton
                  questionId={bookmarkTarget.questionId}
                  topicId={bookmarkTarget.topicId}
                  categoryId={bookmarkTarget.categoryId}
                  className="h-6 px-1.5 py-0"
                />
              ) : null}
            </>
          ) : null}
        </div>
        <div className="flex items-center gap-1">
          {showQuestionsDropup ? (
            <QuestionsDropup
              workspace={workspace}
              onSelect={workspace.selectQuestion}
              open={questionsOpen}
              onOpenChange={setQuestionsOpen}
              triggerRef={triggerRef}
            />
          ) : null}
          <button
            type="button"
            onClick={workspace.previousQuestion}
            disabled={!question || workspace.selectedIndex <= 0}
            aria-label="Previous question"
            className="flex h-8 w-8 items-center justify-center rounded-control border border-paper-line bg-paper-panel text-paper-ink transition-colors hover:border-paper-line-strong disabled:cursor-not-allowed disabled:opacity-40 active:scale-[0.98]"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={workspace.nextQuestion}
            disabled={!question || workspace.selectedIndex >= workspace.questions.length - 1}
            aria-label="Next question"
            className="flex h-8 w-8 items-center justify-center rounded-control border border-paper-line bg-paper-panel text-paper-ink transition-colors hover:border-paper-line-strong disabled:cursor-not-allowed disabled:opacity-40 active:scale-[0.98]"
          >
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <h2 className="font-sans text-sm font-semibold leading-snug text-paper-ink sm:min-h-[3.5rem] sm:text-base lg:text-lg">
        {showQuestionsDropup ? (
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setQuestionsOpen((value) => !value)}
            aria-expanded={questionsOpen}
            className="line-clamp-3 w-full text-left decoration-paper-line-strong underline-offset-4 hover:underline sm:line-clamp-none"
          >
            {question?.question_text ??
              (workspace.topicLoading
                ? 'Loading questions…'
                : 'Select a question from the list to see it here.')}
          </button>
        ) : (
          question?.question_text ??
          (workspace.topicLoading
            ? 'Loading questions…'
            : 'Select a question from the list to see it here.')
        )}
      </h2>
    </section>
  );
}
