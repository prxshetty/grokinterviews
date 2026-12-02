'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, Loader2, RotateCw } from 'lucide-react';
import type { UseResourcesReturn } from '@/types';
import type { ResourceSelection } from './useQuestionResourceSelection';
import type { WorkspaceState } from './useWorkspace';
import DifficultyBadge from './DifficultyBadge';
import PrimaryResourceStage from './PrimaryResourceStage';
import QuestionsDropup from './QuestionsDropup';

interface WorkspaceMainProps {
  workspace: WorkspaceState;
  resources: UseResourcesReturn;
  resourceSelection: ResourceSelection;
}

function WorkspaceFrame({
  children,
  footer,
}: {
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <main id="workspace-main" className="flex min-h-0 flex-1 flex-col gap-3">
      <div
        id="workspace-main-scroll"
        className="paper-scroll min-h-0 flex-1 overflow-y-auto"
      >
        <div className="flex h-full flex-col gap-3">{children}</div>
      </div>
      {footer ? (
        <div className="relative flex-shrink-0 rounded-paper border border-paper-line bg-paper-panel p-3 sm:p-4">
          {footer}
        </div>
      ) : null}
    </main>
  );
}

function MainLoading({ label }: { label: string }) {
  return (
    <div className="flex min-h-[320px] flex-1 flex-col items-center justify-center gap-3 rounded-[12px] border border-paper-line bg-paper-panel p-8 text-paper-muted">
      <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
      <p className="font-mono text-[10px] uppercase tracking-[0.08em]">{label}</p>
    </div>
  );
}

function MainError({
  title,
  message,
  onRetry,
}: {
  title: string;
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex min-h-[260px] flex-1 flex-col items-center justify-center rounded-[12px] border border-paper-line bg-paper-panel p-8 text-center">
      <p className="font-mono text-sm font-semibold text-paper-ink">{title}</p>
      <p className="mt-2 max-w-md font-sans text-sm leading-6 text-paper-muted">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 inline-flex items-center gap-1.5 rounded-control border border-paper-line bg-paper-panel px-3 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-paper-ink transition-colors hover:border-paper-line-strong active:scale-[0.98]"
      >
        <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
        Retry
      </button>
    </div>
  );
}

function EmptyState({
  title,
  message,
  action,
}: {
  title: string;
  message: string;
  action?: { label: string; onClick: () => void };
}) {
  return (
    <div className="flex min-h-[220px] flex-1 flex-col items-center justify-center rounded-[12px] border border-dashed border-paper-line bg-paper-panel p-8 text-center">
      <BookOpen className="h-6 w-6 text-paper-muted" aria-hidden="true" />
      <p className="mt-3 font-mono text-sm font-semibold text-paper-ink">{title}</p>
      <p className="mt-1 max-w-md font-sans text-sm leading-6 text-paper-muted">{message}</p>
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="mt-4 rounded-control border border-paper-line bg-paper-sheet px-3 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-paper-ink transition-colors hover:border-paper-line-strong active:scale-[0.98]"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}

export default function WorkspaceMain({
  workspace,
  resources,
  resourceSelection,
}: WorkspaceMainProps) {
  const question = workspace.selectedQuestion;
  const [questionsOpen, setQuestionsOpen] = useState(false);
  const questionTriggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    document
      .getElementById('workspace-main-scroll')
      ?.scrollTo({ top: 0, behavior: 'auto' });
  }, [workspace.activeSectionId, workspace.activeTopicId, question?.id]);

  useEffect(() => {
    setQuestionsOpen(false);
  }, [question?.id]);

  const moveQuestion = (move: () => void) => {
    move();
    if (window.matchMedia('(max-width: 1023px)').matches) {
      window.setTimeout(() => {
        document
          .getElementById('answer-panel')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }
  };

  const preview: ReactNode = (() => {
    if (workspace.sectionsLoading && workspace.sections.length === 0) {
      return <MainLoading label="Loading sections" />;
    }
    if (workspace.sectionsError && workspace.sections.length === 0) {
      return (
        <MainError
          title="Unable to load this domain"
          message={workspace.sectionsError}
          onRetry={workspace.retrySections}
        />
      );
    }
    if (!workspace.activeSection) {
      if (workspace.sections.length === 0) {
        return (
          <EmptyState
            title="This domain has no sections yet"
            message="Choose another domain from the course navigation while this one is being prepared."
          />
        );
      }
      return (
        <PrimaryResourceStage
          primaryResource={null}
          loading={false}
          error={null}
          emptyTitle="Select a topic"
          emptyDescription="Choose a section or topic from the course navigation to load its questions."
          onRetry={resources.refetch}
        />
      );
    }
    if (!workspace.activeTopic) {
      if (workspace.topicsLoading && workspace.topics.length === 0) {
        return <MainLoading label="Loading topics" />;
      }
      if (workspace.topicsError) {
        return (
          <MainError
            title="Unable to load topics"
            message={workspace.topicsError}
            onRetry={workspace.retryTopics}
          />
        );
      }
      return (
        <PrimaryResourceStage
          primaryResource={null}
          loading={false}
          error={null}
          emptyTitle="Select a topic"
          emptyDescription="Choose a topic from the course navigation to load its questions."
          onRetry={resources.refetch}
        />
      );
    }
    if (workspace.topicLoading && !workspace.topicDetails) {
      return (
        <PrimaryResourceStage
          primaryResource={null}
          loading
          error={null}
          loadingLabel="Loading questions"
          onRetry={resources.refetch}
        />
      );
    }
    if (workspace.topicError && !workspace.topicDetails) {
      return (
        <MainError
          title="Unable to load this topic"
          message={workspace.topicError}
          onRetry={workspace.retryTopic}
        />
      );
    }
    if (workspace.allQuestions.length === 0) {
      return (
        <EmptyState
          title="No questions in this topic"
          message="Choose another topic from the course navigation."
        />
      );
    }
    if (workspace.questions.length === 0) {
      return (
        <EmptyState
          title={`No ${workspace.difficulty ?? ''} questions`}
          message="Clear the difficulty filter to see all questions in this topic."
          action={{ label: 'Clear filter', onClick: () => workspace.setDifficulty(null) }}
        />
      );
    }
    return (
      <PrimaryResourceStage
        primaryResource={resourceSelection.primaryResource}
        loading={resources.loading}
        error={resources.error}
        emptyTitle={question ? undefined : 'No question selected'}
        emptyDescription={
          question
            ? undefined
            : 'Pick a question from the bottom list to preview its resource.'
        }
        onRetry={resources.refetch}
      />
    );
  })();

  const showQuestionControls = Boolean(workspace.activeTopic);
  const showQuestionsDropup =
    Boolean(workspace.activeTopic) && workspace.allQuestions.length > 0;

  return (
    <WorkspaceFrame
      footer={
        showQuestionControls ? (
          <section className="flex flex-col gap-2" aria-label="Current question">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-paper-muted">
                  {question
                    ? `Question ${workspace.selectedIndex + 1} of ${workspace.questions.length}`
                    : 'No question selected'}
                </span>
                <span className="h-1 w-1 rounded-full bg-paper-line-strong" aria-hidden="true" />
                <span className="font-mono text-[9px] uppercase tracking-[0.06em] text-paper-muted">
                  {question?.categories.name ??
                    workspace.activeTopic?.label ??
                    workspace.activeSection?.label ??
                    'Question set'}
                </span>
                {question ? (
                  <>
                    <span
                      className="h-1 w-1 rounded-full bg-paper-line-strong"
                      aria-hidden="true"
                    />
                    <DifficultyBadge difficulty={question.difficulty} />
                  </>
                ) : null}
              </div>
              <div className="flex items-center gap-1">
                {showQuestionsDropup ? (
                  <QuestionsDropup
                    workspace={workspace}
                    onSelect={(next) => moveQuestion(() => workspace.selectQuestion(next))}
                    open={questionsOpen}
                    onOpenChange={setQuestionsOpen}
                    triggerRef={questionTriggerRef}
                  />
                ) : null}
                <button
                  type="button"
                  onClick={() => moveQuestion(workspace.previousQuestion)}
                  disabled={!question || workspace.selectedIndex <= 0}
                  aria-label="Previous question"
                  className="flex h-8 w-8 items-center justify-center rounded-control border border-paper-line bg-paper-panel text-paper-ink transition-colors hover:border-paper-line-strong disabled:cursor-not-allowed disabled:opacity-40 active:scale-[0.98]"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => moveQuestion(workspace.nextQuestion)}
                  disabled={!question || workspace.selectedIndex >= workspace.questions.length - 1}
                  aria-label="Next question"
                  className="flex h-8 w-8 items-center justify-center rounded-control border border-paper-line bg-paper-panel text-paper-ink transition-colors hover:border-paper-line-strong disabled:cursor-not-allowed disabled:opacity-40 active:scale-[0.98]"
                >
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <h2 className="min-h-[3.5rem] font-sans text-base font-semibold leading-snug text-paper-ink sm:text-lg">
              {showQuestionsDropup ? (
                <button
                  ref={questionTriggerRef}
                  type="button"
                  onClick={() => setQuestionsOpen((value) => !value)}
                  aria-expanded={questionsOpen}
                  className="w-full text-left decoration-paper-line-strong underline-offset-4 hover:underline"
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
        ) : (
          <div
            className="flex items-center justify-center py-3"
            aria-label="Current question"
          >
            <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-paper-muted">
              No questions selected
            </p>
          </div>
        )
      }
    >
      {preview}
    </WorkspaceFrame>
  );
}
