import { useState, useEffect, useCallback } from 'react';
import {
  BOOKMARKS_CHANGED_EVENT,
  isBookmarked as checkIsBookmarked,
  addBookmark,
  removeBookmark
} from '@/utils/bookmark-storage';

interface UseQuestionBookmarkProps {
  questionId: number;
  initialIsBookmarked?: boolean;
  onBookmarkStatusChange?: ((questionId: number, newStatus: boolean) => void) | undefined;
  topicId?: number;
  categoryId?: number;
}

interface UseQuestionBookmarkReturn {
  isBookmarked: boolean;
  setIsBookmarked: (bookmarked: boolean) => void;
  handleBookmarkChange: (newStatus: boolean) => void;
}

export function useQuestionBookmark({
  questionId,
  initialIsBookmarked,
  onBookmarkStatusChange,
  topicId,
  categoryId
}: UseQuestionBookmarkProps): UseQuestionBookmarkReturn {
  // Start from the prop so server and client markup match; storage is read in the effect below.
  const [isBookmarked, setIsBookmarked] = useState(initialIsBookmarked ?? false);

  // Sync with local storage on mount, on question changes, and on any bookmark toggle
  // (including toggles elsewhere in the workspace or in another tab).
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const sync = () => setIsBookmarked(checkIsBookmarked(questionId));
    sync();
    window.addEventListener(BOOKMARKS_CHANGED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(BOOKMARKS_CHANGED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, [questionId]);

  const handleBookmarkChange = useCallback((newStatus: boolean) => {
    // Validate required IDs
    if (!topicId || !categoryId) {
      console.warn(`Cannot bookmark question ${questionId}: missing topicId or categoryId`);
      return;
    }

    // Update local storage
    if (newStatus) {
      addBookmark(topicId, categoryId, questionId);
    } else {
      removeBookmark(questionId);
    }

    // Update state
    setIsBookmarked(newStatus);

    // Notify parent if callback provided
    onBookmarkStatusChange?.(questionId, newStatus);
  }, [questionId, topicId, categoryId, onBookmarkStatusChange]);

  return {
    isBookmarked,
    setIsBookmarked,
    handleBookmarkChange
  };
}
