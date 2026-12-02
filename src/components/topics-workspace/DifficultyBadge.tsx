'use client';

import { cn } from '@/lib/utils';
import { normalizeDifficulty } from './useWorkspace';

const LETTERS: Record<string, string> = {
  beginner: 'B',
  intermediate: 'I',
  advanced: 'A',
};

const LABELS: Record<string, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

interface DifficultyBadgeProps {
  difficulty?: string | null | undefined;
  className?: string | undefined;
}

export default function DifficultyBadge({ difficulty, className }: DifficultyBadgeProps) {
  const key = normalizeDifficulty(difficulty);
  if (!key || !LETTERS[key]) return null;

  return (
    <span
      title={LABELS[key]}
      aria-label={LABELS[key]}
      className={cn(
        'inline-flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border border-paper-line bg-paper-panel font-mono text-[8px] font-bold uppercase tracking-[0.06em] text-paper-muted',
        className
      )}
    >
      {LETTERS[key]}
    </span>
  );
}
