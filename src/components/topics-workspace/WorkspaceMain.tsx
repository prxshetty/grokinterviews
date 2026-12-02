'use client';

import { useEffect, type ReactNode } from 'react';
import { RotateCw } from 'lucide-react';
import type { UseResourcesReturn } from '@/types';
import type { ResourceSelection } from './useQuestionResourceSelection';
import type { WorkspaceState } from './useWorkspace';
import PrimaryResourceStage from './PrimaryResourceStage';
import { WorkspacePlaceholder } from './WorkspaceSkeletons';

interface WorkspaceMainProps {
  workspace: WorkspaceState;
  resources: UseResourcesReturn;
  resourceSelection: ResourceSelection;
  /** Mobile-only picker rendered inside the resource card. */
  resourceFooter?: ReactNode;
  resourceFooterExpanded?: boolean;
}

function WorkspaceFrame({ children }: { children: ReactNode }) {
  return (
    <main id="workspace-main" className="flex min-h-0 flex-1 flex-col">
      <div
        id="workspace-main-scroll"
        className="paper-scroll min-h-0 flex-1 overflow-y-auto"
      >
        <div className="flex min-h-full flex-col gap-2">{children}</div>
      </div>
    </main>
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
      <WorkspacePlaceholder title={title} description={message} />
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
  resourceFooter,
  resourceFooterExpanded = false,
}: WorkspaceMainProps) {
  const question = workspace.selectedQuestion;

  useEffect(() => {
    document
      .getElementById('workspace-main-scroll')
      ?.scrollTo({ top: 0, behavior: 'auto' });
  }, [workspace.activeSectionId, workspace.activeTopicId, question?.id]);

  const preview: ReactNode = (() => {
    if (workspace.sectionsLoading && workspace.sections.length === 0) {
      return (
        <EmptyState
          title="No topic selected"
          message="Choose a topic from the course navigation to load its questions."
        />
      );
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
          emptyTitle="No topic selected"
          emptyDescription="Choose a section or topic from the course navigation to load its questions."
          onRetry={resources.refetch}
        />
      );
    }
    if (!workspace.activeTopic) {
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
          emptyTitle="No topic selected"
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
        footer={resourceFooter}
        footerExpanded={resourceFooterExpanded}
      />
    );
  })();

  return <WorkspaceFrame>{preview}</WorkspaceFrame>;
}
