'use client';

import type { WorkspaceState } from './useWorkspace';
import AnswerPanel from './AnswerPanel';
import { AnswerSkeleton } from './WorkspaceSkeletons';

interface QuestionRailProps {
  workspace: WorkspaceState;
}

export default function QuestionRail({ workspace }: QuestionRailProps) {
  const question = workspace.selectedQuestion;

  if (!question) {
    return <AnswerSkeleton loading={workspace.topicLoading} />;
  }

  const topicId = question.topic_id ?? workspace.selectedTopicNumericId ?? 0;
  const categoryId = question.categories.id ?? 0;

  return (
    <AnswerPanel
      key={question.id}
      question={question}
      topicId={topicId}
      categoryId={categoryId}
      domain={workspace.domain}
    />
  );
}
