'use client';

import { useEffect, useRef } from 'react';
import { List, Loader2, MessageSquare } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { UseResourcesReturn } from '@/types';
import styles from './topics-workspace.module.css';
import type { ResourceSelection } from './useQuestionResourceSelection';
import type { WorkspaceQuestion, WorkspaceState } from './useWorkspace';
import QuestionListPanel from './QuestionListPanel';
import AnswerPanel from './AnswerPanel';
import ResourcePicker from './ResourcePicker';

interface QuestionRailProps {
  workspace: WorkspaceState;
  resources: UseResourcesReturn;
  resourceSelection: ResourceSelection;
  mode: 'answer' | 'list';
  onModeChange: (mode: 'answer' | 'list') => void;
  className?: string;
}

export default function QuestionRail({
  workspace,
  resources,
  resourceSelection,
  mode,
  onModeChange,
  className,
}: QuestionRailProps) {
  const railRef = useRef<HTMLElement>(null);
  const question = workspace.selectedQuestion;
  const questionId = question?.id ?? null;

  useEffect(() => {
    railRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [questionId]);

  const changeMode = (nextMode: 'answer' | 'list') => {
    onModeChange(nextMode);
    if (nextMode === 'answer') {
      railRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const selectQuestion = (nextQuestion: WorkspaceQuestion) => {
    workspace.selectQuestion(nextQuestion);
    changeMode('answer');
    if (window.matchMedia('(max-width: 1023px)').matches) {
      window.setTimeout(() => {
        document
          .getElementById('answer-panel')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  };

  const topicId = question?.topic_id ?? workspace.selectedTopicNumericId ?? 0;
  const categoryId = question?.categories.id ?? 0;

  return (
    <aside ref={railRef} className={cn(styles.rail, className)} aria-label="Questions and answers">
      <div className="relative z-20 border-b border-paper-line bg-paper pb-2 lg:sticky lg:top-0">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-paper-muted">
              {mode === 'answer' && question ? 'Answer' : 'Question list'}
            </p>
            <p className="mt-1 truncate font-mono text-[10px] font-semibold text-paper-ink">
              {question ? `Question ${workspace.selectedIndex + 1}` : 'Question set'}
            </p>
          </div>
          <span className="flex-shrink-0 rounded-full border border-paper-line px-2 py-1 font-mono text-[8px] uppercase tracking-[0.06em] text-paper-muted">
            {workspace.questions.length} questions
          </span>
        </div>

        {question ? (
          <div className="mt-2 flex items-center rounded-control border border-paper-line bg-paper-sheet p-1">
            <button
              type="button"
              onClick={() => changeMode('answer')}
              aria-pressed={mode === 'answer'}
              className={cn(
                'flex flex-1 items-center justify-center gap-1.5 rounded-[6px] px-2 py-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.06em] transition-colors active:scale-[0.99]',
                mode === 'answer'
                  ? 'bg-paper-accent text-paper-accent-ink shadow-paper-pop'
                  : 'text-paper-muted hover:text-paper-ink'
              )}
            >
              <MessageSquare className="h-3 w-3" aria-hidden="true" />
              Answer
            </button>
            <button
              type="button"
              onClick={() => changeMode('list')}
              aria-pressed={mode === 'list'}
              className={cn(
                'flex flex-1 items-center justify-center gap-1.5 rounded-[6px] px-2 py-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.06em] transition-colors active:scale-[0.99]',
                mode === 'list'
                  ? 'bg-paper-accent text-paper-accent-ink shadow-paper-pop'
                  : 'text-paper-muted hover:text-paper-ink'
              )}
            >
              <List className="h-3 w-3" aria-hidden="true" />
              Questions
            </button>
          </div>
        ) : null}
      </div>

      <div className="flex min-h-0 flex-col gap-3 pb-2">
        {!workspace.activeTopic ? (
          <div className="rounded-paper border border-dashed border-paper-line bg-paper-panel p-5 text-center">
            <p className="font-mono text-xs font-semibold text-paper-ink">
              Select a topic
            </p>
            <p className="mt-1 font-sans text-sm leading-6 text-paper-muted">
              Choose a topic from the center list or the course navigation to load its
              question set.
            </p>
          </div>
        ) : workspace.topicLoading && workspace.questions.length === 0 ? (
          <div className="flex items-center justify-center gap-2 rounded-paper border border-paper-line bg-paper-panel py-10 font-mono text-[9px] uppercase tracking-[0.06em] text-paper-muted">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Loading questions
          </div>
        ) : workspace.allQuestions.length === 0 ? (
          <div className="rounded-paper border border-dashed border-paper-line bg-paper-panel p-5 text-center">
            <p className="font-mono text-xs font-semibold text-paper-ink">
              No questions in this topic
            </p>
            <p className="mt-1 font-sans text-sm leading-6 text-paper-muted">
              Choose another topic from the course navigation.
            </p>
          </div>
        ) : question ? (
          <>
            <div className={cn('flex flex-col gap-3', mode !== 'answer' && 'hidden')}>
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
                onSelectType={resourceSelection.setType}
                onSelectResource={resourceSelection.selectResource}
                onRetry={resources.refetch}
              />
            </div>
            <div className={cn(mode === 'list' ? 'block' : 'hidden')}>
              <QuestionListPanel
                workspace={workspace}
                onSelectQuestion={selectQuestion}
              />
            </div>
          </>
        ) : (
          <QuestionListPanel workspace={workspace} onSelectQuestion={selectQuestion} />
        )}
      </div>
    </aside>
  );
}
