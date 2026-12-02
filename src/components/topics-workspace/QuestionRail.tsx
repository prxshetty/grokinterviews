'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import type { UseResourcesReturn } from '@/types';
import styles from './topics-workspace.module.css';
import type { ResourceSelection } from './useQuestionResourceSelection';
import type { WorkspaceState } from './useWorkspace';
import AnswerPanel from './AnswerPanel';
import ResourcePicker from './ResourcePicker';
import { AnswerSkeleton, ResourceSkeleton } from './WorkspaceSkeletons';

interface QuestionRailProps {
  workspace: WorkspaceState;
  resources: UseResourcesReturn;
  resourceSelection: ResourceSelection;
  className?: string;
}

export default function QuestionRail({
  workspace,
  resources,
  resourceSelection,
  className,
}: QuestionRailProps) {
  const railRef = useRef<HTMLDivElement>(null);
  const question = workspace.selectedQuestion;
  const questionId = question?.id ?? null;
  const [resourcesExpanded, setResourcesExpanded] = useState(false);

  useEffect(() => {
    setResourcesExpanded(false);
    railRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [questionId]);

  const topicId = question?.topic_id ?? workspace.selectedTopicNumericId ?? 0;
  const categoryId = question?.categories.id ?? 0;

  return (
    <aside className={cn(styles.rail, className)} aria-label="Questions and answers">
      <div
        ref={railRef}
        className="flex min-h-0 flex-col gap-3 overflow-visible pr-1 lg:flex-1 lg:overflow-hidden"
      >
        {!question ? (
          <>
            <AnswerSkeleton loading={workspace.topicLoading} />
            <ResourceSkeleton loading={workspace.topicLoading || resources.loading} />
          </>
        ) : (
          <>
            <AnswerPanel
              key={question.id}
              question={question}
              topicId={topicId}
              categoryId={categoryId}
              domain={workspace.domain}
            />
            <ResourcePicker
              tabs={resourceSelection.tabs}
              activeType={resourceSelection.activeType}
              selectedResourceId={resourceSelection.selectedResourceId}
              loading={resources.loading}
              error={resources.error}
              expanded={resourcesExpanded}
              onToggleExpanded={() => setResourcesExpanded((value) => !value)}
              onSelectType={resourceSelection.setType}
              onSelectResource={resourceSelection.selectResource}
              onRetry={resources.refetch}
            />
          </>
        )}
      </div>
    </aside>
  );
}
