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

interface TopicsShellContextValue {
  filterQuery: string;
  setFilterQuery: (value: string) => void;
  navOpen: boolean;
  setNavOpen: (open: boolean) => void;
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

  useEffect(() => {
    setFilterQuery('');
    setNavOpen(false);
  }, [pathname]);

  const value = useMemo(
    () => ({ filterQuery, setFilterQuery, navOpen, setNavOpen }),
    [filterQuery, navOpen]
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
      </div>
    </TopicsShellContext.Provider>
  );
}
