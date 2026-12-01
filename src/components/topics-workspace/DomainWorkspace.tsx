'use client';

import { useEffect, useState } from 'react';
import { useResources } from '@/hooks/data/useResources';
import { getDomainLabel } from '@/config/domain.constants';
import styles from './topics-workspace.module.css';
import WorkspaceSidebar from './WorkspaceSidebar';
import WorkspaceMain from './WorkspaceMain';
import QuestionRail from './QuestionRail';
import { useWorkspace } from './useWorkspace';
import { useQuestionResourceSelection } from './useQuestionResourceSelection';

interface DomainWorkspaceProps {
  domain: string;
}

export default function DomainWorkspace({ domain }: DomainWorkspaceProps) {
  const workspace = useWorkspace(domain);
  const [railMode, setRailMode] = useState<'answer' | 'list'>('list');
  const selectedQuestionId = workspace.selectedQuestion?.id ?? null;
  const questionId = workspace.selectedQuestion?.id ?? null;

  const resources = useResources({
    questionId,
    domain,
    topicId: workspace.selectedQuestionTopicId,
    categoryId: workspace.selectedCategoryId,
  });

  const resourceSelection = useQuestionResourceSelection(
    resources.resources,
    questionId
  );

  const domainLabel = workspace.domainOption?.label ?? getDomainLabel(domain);

  useEffect(() => {
    setRailMode(selectedQuestionId ? 'answer' : 'list');
  }, [selectedQuestionId]);

  const showAnswer = () => {
    setRailMode('answer');
    window.setTimeout(() => {
      document
        .getElementById('answer-panel')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  useEffect(() => {
    const shell = document.querySelector('.topics-surface');
    const scroller = Array.from(shell?.children ?? []).find((element) =>
      element.classList.contains('paper-scroll')
    );
    scroller?.scrollTo({ top: 0, behavior: 'auto' });
  }, [workspace.activeSectionId, workspace.activeTopicId]);

  return (
    <div className={styles.workspace}>
      <WorkspaceSidebar
        domain={domain}
        sections={workspace.sections}
        activeSectionId={workspace.activeSectionId}
        topics={workspace.topics}
        activeTopicId={workspace.activeTopicId}
        sectionsLoading={workspace.sectionsLoading}
        topicsLoading={workspace.topicsLoading}
        sectionsError={workspace.sectionsError}
        topicsError={workspace.topicsError}
        onSelectSection={workspace.selectSection}
        onSelectTopic={workspace.selectTopic}
        retrySections={workspace.retrySections}
        retryTopics={workspace.retryTopics}
        className={styles.sidebar ?? undefined}
      />

      <div className={styles.main}>
        <WorkspaceMain
          workspace={workspace}
          domainLabel={domainLabel}
          resources={resources}
          resourceSelection={resourceSelection}
          onReadAnswer={showAnswer}
        />
      </div>

      <QuestionRail
        workspace={workspace}
        resources={resources}
        resourceSelection={resourceSelection}
        mode={railMode}
        onModeChange={setRailMode}
      />
    </div>
  );
}
