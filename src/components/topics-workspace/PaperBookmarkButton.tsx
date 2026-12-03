'use client';

import { Bookmark } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQuestionBookmark } from '@/hooks/questions/useQuestionBookmark';

interface PaperBookmarkButtonProps {
  questionId: number;
  topicId: number;
  categoryId: number;
  label?: string;
  className?: string;
}

export default function PaperBookmarkButton({
  questionId,
  topicId,
  categoryId,
  label,
  className,
}: PaperBookmarkButtonProps) {
  const { isBookmarked, handleBookmarkChange } = useQuestionBookmark({
    questionId,
    topicId,
    categoryId,
  });

  return (
    <button
      type="button"
      onClick={() => handleBookmarkChange(!isBookmarked)}
      aria-pressed={isBookmarked}
      aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark question'}
      title={isBookmarked ? 'Remove bookmark' : 'Bookmark question'}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-control border px-2 py-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.06em] transition-colors active:scale-[0.98]',
        isBookmarked
          ? 'border-transparent bg-paper-callout text-paper-callout-ink'
          : 'border-paper-line bg-paper-panel text-paper-muted hover:border-paper-line-strong hover:text-paper-ink',
        className
      )}
    >
      <Bookmark
        className={cn('h-3.5 w-3.5', isBookmarked && 'fill-current')}
        aria-hidden="true"
      />
      {label ? <span>{label}</span> : null}
    </button>
  );
}
