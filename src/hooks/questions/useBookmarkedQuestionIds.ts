'use client';

import { useEffect, useMemo, useState } from 'react';
import { BOOKMARKS_CHANGED_EVENT, getBookmarks } from '@/utils/bookmark-storage';

/**
 * Reactive set of bookmarked question IDs.
 *
 * Storage is only read in an effect (so SSR/hydration stay stable), and the set
 * is refreshed on in-tab bookmark toggles and cross-tab `storage` events.
 */
export function useBookmarkedQuestionIds(): ReadonlySet<number> {
  const [bookmarks, setBookmarks] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    const sync = () => setBookmarks(getBookmarks());
    sync();
    window.addEventListener(BOOKMARKS_CHANGED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(BOOKMARKS_CHANGED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return useMemo(() => {
    const ids = new Set<number>();
    for (const key of bookmarks) {
      const parts = key.split(':');
      const rawId = parts[parts.length - 1];
      if (rawId === undefined) continue;
      const id = Number(rawId);
      if (Number.isFinite(id)) ids.add(id);
    }
    return ids;
  }, [bookmarks]);
}
