'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Github, Menu, Search, X } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import SettingsMenu from './SettingsMenu';
import VisitorBadge from './VisitorBadge';
import { useTopicsShell } from './TopicsShell';

function XLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export default function TopicsTopbar() {
  const pathname = usePathname();
  const { filterQuery, setFilterQuery, setNavOpen } = useTopicsShell();
  const desktopSearchRef = useRef<HTMLInputElement>(null);
  const mobileSearchRef = useRef<HTMLInputElement>(null);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const isWorkspace = Boolean(
    pathname === '/topics' || pathname?.startsWith('/topics/')
  );
  const searchPlaceholder = 'Search sections & topics...';

  useEffect(() => {
    if (mobileSearchOpen) {
      mobileSearchRef.current?.focus();
    }
  }, [mobileSearchOpen]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (window.matchMedia('(min-width: 768px)').matches) {
          desktopSearchRef.current?.focus();
        } else {
          setMobileSearchOpen(true);
        }
      }
      if (event.key === 'Escape') {
        setMobileSearchOpen(false);
        desktopSearchRef.current?.blur();
        mobileSearchRef.current?.blur();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const openNav = () => {
    setNavOpen(true);
  };

  return (
    <div className="flex-shrink-0 border-b border-paper-line bg-paper">
      <header className="relative mx-auto flex h-[54px] w-full max-w-[1672px] items-center gap-3 px-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-1.5">
          {isWorkspace && (
            <button
              type="button"
              onClick={openNav}
              id="topics-nav-trigger"
              className="flex h-9 w-9 items-center justify-center rounded-control border border-paper-line bg-paper-panel text-paper-muted transition-colors hover:border-paper-line-strong hover:text-paper-ink active:scale-[0.97] xl:hidden"
              aria-label="Open course navigation"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          <Link href="/topics" className="flex min-w-0 items-center gap-2">
            <Logo
              size="sm"
              className="text-paper-ink"
              showText={false}
            />
            <span className="max-w-[110px] truncate font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-paper-ink sm:max-w-none sm:text-sm">
              Grok Interviews
            </span>
          </Link>
          <VisitorBadge />
        </div>

        <div className="ml-auto flex items-center gap-1.5">
          <label className="relative hidden items-center md:flex">
            <Search
              className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-paper-muted"
              aria-hidden="true"
            />
            <input
              ref={desktopSearchRef}
              value={filterQuery}
              onChange={(event) => setFilterQuery(event.target.value)}
              placeholder={searchPlaceholder}
              aria-label="Search domains, sections, and topics"
              className="h-9 w-56 rounded-control border border-paper-line bg-paper-sheet pl-8 pr-14 font-mono text-xs text-paper-ink outline-none transition-colors placeholder:text-paper-muted lg:w-72"
            />
            <span className="pointer-events-none absolute right-2 rounded border border-paper-line px-1.5 py-0.5 font-mono text-[10px] text-paper-muted">
              Ctrl K
            </span>
          </label>

          <button
            type="button"
            onClick={() => setMobileSearchOpen((open) => !open)}
            className="flex h-9 w-9 items-center justify-center rounded-control border border-paper-line bg-paper-panel text-paper-muted transition-colors hover:text-paper-ink active:scale-[0.97] md:hidden"
            aria-label={mobileSearchOpen ? 'Close search' : 'Open search'}
            aria-expanded={mobileSearchOpen}
          >
            {mobileSearchOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Search className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <SettingsMenu />

          <Link
            href="https://github.com/prxshetty/grokinterviews"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden h-9 w-9 items-center justify-center rounded-control border border-paper-line bg-paper-panel text-paper-muted transition-colors hover:text-paper-ink active:scale-[0.97] sm:flex"
            aria-label="View source on GitHub"
          >
            <Github className="h-4 w-4" aria-hidden="true" />
          </Link>

          <Link
            href="https://x.com/pnxshy"
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-9 items-center gap-1.5 rounded-control border border-paper-line bg-paper-panel px-2.5 text-paper-muted transition-colors hover:text-paper-ink active:scale-[0.97] xl:px-3"
            aria-label="X profile @pnxshy"
            title="X @pnxshy"
          >
            <XLogo className="h-3.5 w-3.5 flex-shrink-0" />
            <span className="hidden text-[10px] font-semibold xl:inline">@pnxshy</span>
          </Link>
        </div>
      </header>

      {mobileSearchOpen && (
        <div className="border-t border-paper-line px-3 pb-3 pt-2 md:hidden">
          <label className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-paper-muted"
              aria-hidden="true"
            />
            <input
              ref={mobileSearchRef}
              value={filterQuery}
              onChange={(event) => setFilterQuery(event.target.value)}
              placeholder={searchPlaceholder}
              aria-label="Search domains, sections, and topics"
              className="h-10 w-full rounded-control border border-paper-line bg-paper-sheet pl-8 pr-3 font-mono text-base text-paper-ink outline-none placeholder:text-paper-muted"
            />
          </label>
        </div>
      )}

    </div>
  );
}
