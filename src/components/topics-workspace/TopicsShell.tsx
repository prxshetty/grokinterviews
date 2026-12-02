'use client';

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { usePathname } from 'next/navigation';
import TopicsTopbar from './TopicsTopbar';
import VisitorBadge from './VisitorBadge';

interface TopicsShellContextValue {
  filterQuery: string;
  setFilterQuery: (value: string) => void;
  navOpen: boolean;
  setNavOpen: (open: boolean) => void;
  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
}

const TopicsShellContext = createContext<TopicsShellContextValue | null>(null);

export function useTopicsShell() {
  const context = useContext(TopicsShellContext);
  if (!context) {
    throw new Error('useTopicsShell must be used inside TopicsShell');
  }
  return context;
}

export default function TopicsShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [filterQuery, setFilterQuery] = useState('');
  const [navOpen, setNavOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    setFilterQuery('');
    setNavOpen(false);
    setSettingsOpen(false);
  }, [pathname]);

  useEffect(() => {
    const timers = new WeakMap<Element, number>();

    const handleScroll = (event: Event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      if (!target.classList.contains('auto-hide-scrollbar')) return;

      target.classList.add('is-scrolling');
      const existing = timers.get(target);
      if (existing) window.clearTimeout(existing);
      const timer = window.setTimeout(() => {
        target.classList.remove('is-scrolling');
        timers.delete(target);
      }, 700);
      timers.set(target, timer);
    };

    document.addEventListener('scroll', handleScroll, true);
    return () => document.removeEventListener('scroll', handleScroll, true);
  }, []);

  const value = useMemo(
    () => ({
      filterQuery,
      setFilterQuery,
      navOpen,
      setNavOpen,
      settingsOpen,
      setSettingsOpen,
    }),
    [filterQuery, navOpen, settingsOpen]
  );

  return (
    <TopicsShellContext.Provider value={value}>
      <div className="topics-surface flex h-[100dvh] min-h-[100dvh] w-full flex-col overflow-hidden">
        <TopicsTopbar />
        <div className="topics-scroll paper-scroll flex min-h-0 flex-1 flex-col overflow-y-auto">
          <div className="topics-shell-content flex min-h-0 flex-1 flex-col">
            {children}
          </div>
        </div>
        <VisitorBadge />
      </div>
    </TopicsShellContext.Provider>
  );
}
