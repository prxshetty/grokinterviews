'use client';

import { useEffect, type ReactNode } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  Loader2,
  MessageSquare,
  RotateCw,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { UseResourcesReturn } from '@/types';
import { useTopicsShell } from './TopicsShell';
import type { ResourceSelection } from './useQuestionResourceSelection';
import type { WorkspaceState } from './useWorkspace';
import { normalizeDifficulty } from './useWorkspace';
import PrimaryResourceStage from './PrimaryResourceStage';
import QuestionStepStrip from './QuestionStepStrip';

interface WorkspaceMainProps {
  workspace: WorkspaceState;
  domainLabel: string;
  resources: UseResourcesReturn;
  resourceSelection: ResourceSelection;
  onReadAnswer: () => void;
}

function WorkspaceFrame({
  children,
  footer,
}: {
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <main id="workspace-main" className="flex min-h-0 flex-1 flex-col">
      <div
        id="workspace-main-scroll"
        className="paper-scroll min-h-0 flex-1 overflow-y-auto p-4 sm:p-5"
      >
        <div className="flex flex-col gap-4">{children}</div>
      </div>
      {footer ? (
        <div className="flex-shrink-0 border-t border-paper-line bg-paper-sheet px-4 pb-2 pt-2 sm:px-5">
          {footer}
        </div>
      ) : null}
    </main>
  );
}

function DifficultyChip({ difficulty }: { difficulty?: string | null | undefined }) {
  const normalized = normalizeDifficulty(difficulty);
  if (!normalized) return null;

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2 py-1 font-mono text-[8px] font-semibold uppercase tracking-[0.08em]',
        normalized === 'beginner' && 'border-paper-line bg-paper-panel text-paper-muted',
        normalized === 'intermediate' &&
          'border-paper-line bg-paper-callout text-paper-callout-ink',
        normalized === 'advanced' &&
          'border-paper-line bg-paper-panel text-paper-danger'
      )}
    >
      {difficulty}
    </span>
  );
}

function MainLoading({ label }: { label: string }) {
  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center gap-3 p-8 text-paper-muted">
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
    <div className="flex min-h-[260px] flex-col items-center justify-center p-8 text-center">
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
    <div className="flex min-h-[220px] flex-col items-center justify-center rounded-paper border border-dashed border-paper-line bg-paper-panel p-8 text-center">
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
  domainLabel,
  resources,
  resourceSelection,
  onReadAnswer,
}: WorkspaceMainProps) {
  const { filterQuery } = useTopicsShell();
  const query = filterQuery.trim().toLowerCase();

  useEffect(() => {
    document
      .getElementById('workspace-main-scroll')
      ?.scrollTo({ top: 0, behavior: 'auto' });
  }, [
    workspace.activeSectionId,
    workspace.activeTopicId,
    workspace.selectedQuestion?.id,
  ]);

  const breadcrumb = [
    domainLabel,
    workspace.activeSection?.label,
    workspace.activeTopic?.label,
  ].filter(Boolean);

  const visibleTopics = workspace.topics.filter(
    (topic) => !query || topic.label.toLowerCase().includes(query)
  );

  const header = (
    <div className="flex items-center justify-between gap-3 border-b border-paper-line pb-3">
      <div className="flex min-w-0 items-center gap-2">
        <nav aria-label="Breadcrumb" className="min-w-0">
          <ol className="flex min-w-0 items-center gap-1 overflow-hidden font-mono text-[9px] uppercase tracking-[0.06em] text-paper-muted">
            {breadcrumb.map((item, index) => (
              <li key={`${item}-${index}`} className="flex min-w-0 items-center gap-1">
                {index > 0 && (
                  <ChevronRight
                    className="h-3 w-3 flex-shrink-0 opacity-50"
                    aria-hidden="true"
                  />
                )}
                <span
                  className={cn(
                    'truncate',
                    index === breadcrumb.length - 1 && 'text-paper-ink'
                  )}
                >
                  {item}
                </span>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </div>
  );

  if (workspace.sectionsLoading && workspace.sections.length === 0) {
    return (
      <WorkspaceFrame>
        {header}
        <MainLoading label="Loading sections" />
      </WorkspaceFrame>
    );
  }

  if (workspace.sectionsError && workspace.sections.length === 0) {
    return (
      <WorkspaceFrame>
        {header}
        <MainError
          title="Unable to load this domain"
          message={workspace.sectionsError}
          onRetry={workspace.retrySections}
        />
      </WorkspaceFrame>
    );
  }

  if (!workspace.activeSection) {
    return (
      <WorkspaceFrame>
        {header}
        <EmptyState
          title="This domain has no sections yet"
          message="Choose another domain from the course navigation while this one is being prepared."
        />
      </WorkspaceFrame>
    );
  }

  if (!workspace.activeTopic) {
    return (
      <WorkspaceFrame>
        {header}

        <div>
          <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-paper-muted">
            Section
          </p>
          <h1 className="mt-2 font-mono text-2xl font-extrabold leading-tight tracking-[-0.04em] text-paper-ink sm:text-3xl">
            {workspace.activeSection.label}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-paper-line px-2 py-1 font-mono text-[8px] font-semibold uppercase tracking-[0.08em] text-paper-muted">
              {workspace.topics.length} topics
            </span>
            {workspace.domainOption?.stats.difficulty && (
              <span className="rounded-full border border-paper-line px-2 py-1 font-mono text-[8px] font-semibold uppercase tracking-[0.08em] text-paper-muted">
                {workspace.domainOption.stats.difficulty}
              </span>
            )}
          </div>
          <p className="mt-3 max-w-2xl font-sans text-sm leading-6 text-paper-muted">
            Pick a topic to open its question set. Each question opens with its best
            resource and a streamed answer.
          </p>
        </div>

        {workspace.topicsLoading && workspace.topics.length === 0 ? (
          <MainLoading label="Loading topics" />
        ) : workspace.topicsError ? (
          <MainError
            title="Unable to load topics"
            message={workspace.topicsError}
            onRetry={workspace.retryTopics}
          />
        ) : visibleTopics.length === 0 ? (
          <EmptyState
            title="No topics match your search"
            message="Try a broader search or clear the search field in the top bar."
          />
        ) : (
          <div className="overflow-hidden rounded-paper border border-paper-line">
            {visibleTopics.map((topic, index) => (
              <button
                key={topic.id}
                type="button"
                onClick={() => workspace.selectTopic(topic.id)}
                className="group flex w-full items-center gap-3 border-b border-paper-line bg-paper-panel px-3 py-3 text-left transition-colors last:border-b-0 hover:bg-paper-sheet active:bg-paper-panel sm:px-4"
              >
                <span className="w-6 flex-shrink-0 font-mono text-[9px] font-semibold text-paper-muted">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="min-w-0 flex-1 font-mono text-xs font-semibold leading-5 text-paper-ink sm:text-sm">
                  {topic.label}
                </span>
                <ArrowRight
                  className="h-3.5 w-3.5 flex-shrink-0 text-paper-muted"
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>
        )}
      </WorkspaceFrame>
    );
  }

  if (workspace.topicLoading && !workspace.topicDetails) {
    return (
      <WorkspaceFrame>
        {header}
        <MainLoading label="Loading questions" />
      </WorkspaceFrame>
    );
  }

  if (workspace.topicError && !workspace.topicDetails) {
    return (
      <WorkspaceFrame>
        {header}
        <MainError
          title="Unable to load this topic"
          message={workspace.topicError}
          onRetry={workspace.retryTopic}
        />
      </WorkspaceFrame>
    );
  }

  if (workspace.allQuestions.length === 0) {
    return (
      <WorkspaceFrame>
        {header}
        <EmptyState
          title="No questions in this topic"
          message="Choose another topic from the course navigation."
        />
      </WorkspaceFrame>
    );
  }

  if (workspace.questions.length === 0) {
    return (
      <WorkspaceFrame>
        {header}
        <EmptyState
          title={`No ${workspace.difficulty ?? ''} questions`}
          message="Clear the difficulty filter to see all questions in this topic."
          action={{ label: 'Clear filter', onClick: () => workspace.setDifficulty(null) }}
        />
      </WorkspaceFrame>
    );
  }

  const question = workspace.selectedQuestion;

  if (!question) {
    return (
      <WorkspaceFrame>
        {header}
        <MainLoading label="Opening question" />
      </WorkspaceFrame>
    );
  }

  return (
    <WorkspaceFrame
      footer={
        <QuestionStepStrip
          questions={workspace.questions}
          selectedId={question.id}
          selectedIndex={workspace.selectedIndex}
          onSelect={(nextQuestion) => {
            workspace.selectQuestion(nextQuestion);
            if (window.matchMedia('(max-width: 1023px)').matches) {
              window.setTimeout(() => {
                document
                  .getElementById('answer-panel')
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }, 80);
            }
          }}
          onPrevious={workspace.previousQuestion}
          onNext={workspace.nextQuestion}
        />
      }
    >
      {header}

      <div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-paper-line bg-paper-panel px-2 py-1 font-mono text-[8px] font-semibold uppercase tracking-[0.08em] text-paper-muted">
            {workspace.questions.length === workspace.allQuestions.length
              ? `${workspace.allQuestions.length} questions`
              : `${workspace.questions.length} of ${workspace.allQuestions.length} questions`}
          </span>
          {workspace.difficulty && (
            <span className="rounded-full border border-paper-line bg-paper-callout px-2 py-1 font-mono text-[8px] font-semibold uppercase tracking-[0.08em] text-paper-callout-ink">
              {workspace.difficulty}
            </span>
          )}
        </div>
        <h1 className="mt-2 font-mono text-2xl font-extrabold leading-tight tracking-[-0.04em] text-paper-ink sm:text-3xl">
          {workspace.activeTopic.label}
        </h1>
      </div>

      <PrimaryResourceStage
        resources={resources.resources}
        tabs={resourceSelection.tabs}
        activeType={resourceSelection.activeType}
        primaryResource={resourceSelection.primaryResource}
        loading={resources.loading}
        error={resources.error}
        onSelectType={resourceSelection.setType}
        onRetry={resources.refetch}
      />

      <section className="rounded-paper border border-paper-line bg-paper-panel p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-paper-muted">
            Question {workspace.selectedIndex + 1} of {workspace.questions.length}
          </span>
          <span className="h-1 w-1 rounded-full bg-paper-line-strong" aria-hidden="true" />
          <span className="font-mono text-[9px] uppercase tracking-[0.06em] text-paper-muted">
            {question.categories.name}
          </span>
        </div>

        <h2 className="mt-3 font-sans text-xl font-semibold leading-snug text-paper-ink sm:text-2xl">
          {question.question_text}
        </h2>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <DifficultyChip difficulty={question.difficulty} />
          <button
            type="button"
            onClick={onReadAnswer}
            className="inline-flex items-center gap-1.5 rounded-control border border-paper-line bg-paper-sheet px-2 py-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.06em] text-paper-ink transition-colors hover:border-paper-line-strong active:scale-[0.98]"
          >
            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
            Read answer
          </button>
        </div>
      </section>
    </WorkspaceFrame>
  );
}
