export type DifficultyKey = 'beginner' | 'intermediate' | 'advanced';

interface DifficultyTheme {
  /** Pill/tag styling for a difficulty. */
  badge: string;
  /** Neutral chip tint (question list index, etc.). */
  chip: string;
  /** Always-on tinted styling for a difficulty filter button. */
  filter: string;
  /** Border shown when the filter is active. */
  filterActive: string;
}

export const DIFFICULTY_THEME: Record<DifficultyKey, DifficultyTheme> = {
  beginner: {
    badge: 'bg-[var(--difficulty-beginner-bg)] text-[var(--difficulty-beginner-ink)]',
    chip: 'bg-[var(--difficulty-beginner-bg)] text-[var(--difficulty-beginner-ink)]',
    filter:
      'border-paper-line bg-[var(--difficulty-beginner-bg)] text-[var(--difficulty-beginner-ink)]',
    filterActive: 'shadow-paper-pop',
  },
  intermediate: {
    badge: 'bg-[var(--difficulty-intermediate-bg)] text-[var(--difficulty-intermediate-ink)]',
    chip: 'bg-[var(--difficulty-intermediate-bg)] text-[var(--difficulty-intermediate-ink)]',
    filter:
      'border-paper-line bg-[var(--difficulty-intermediate-bg)] text-[var(--difficulty-intermediate-ink)]',
    filterActive: 'shadow-paper-pop',
  },
  advanced: {
    badge: 'bg-[var(--difficulty-advanced-bg)] text-[var(--difficulty-advanced-ink)]',
    chip: 'bg-[var(--difficulty-advanced-bg)] text-[var(--difficulty-advanced-ink)]',
    filter:
      'border-paper-line bg-[var(--difficulty-advanced-bg)] text-[var(--difficulty-advanced-ink)]',
    filterActive: 'shadow-paper-pop',
  },
};
