'use client';

import { cn } from '@/lib/utils';
import { DIFFICULTY_THEME, type DifficultyKey } from './difficultyTheme';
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
  size?: 'sm' | 'md';
}

export default function DifficultyBadge({
  difficulty,
  className,
  size = 'md',
}: DifficultyBadgeProps) {
  const key = normalizeDifficulty(difficulty) as DifficultyKey | null;
  if (!key || !LETTERS[key]) return null;
  const theme = DIFFICULTY_THEME[key];

  return (
    <span
      title={LABELS[key]}
      aria-label={LABELS[key]}
      className={cn(
        'inline-flex items-center justify-center rounded-full font-mono font-bold uppercase tracking-[0.06em]',
        size === 'sm' ? 'h-4 min-w-4 px-1 text-[7px]' : 'h-5 min-w-5 px-1.5 text-[8px]',
        theme?.badge,
        className
      )}
    >
      {LETTERS[key]}
    </span>
  );
}
