'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Github, Menu, Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Logo } from '@/components/ui/Logo';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MAIN_NAV_ITEMS } from '@/config';
import SettingsMenu from './SettingsMenu';
import VisitorBadge from './VisitorBadge';
import { useTopicsShell } from './TopicsShell';

function isActivePath(pathname: string | null, href: string) {
  if (!pathname) return false;
  if (href === '/topics') return pathname === '/topics' || pathname.startsWith('/topics/');
  return pathname === href || pathname.startsWith(`${href}/`);
}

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

function VoiceNavItem({ className }: { className: string }) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <button type="button" className={className}>
          Voice
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="center"
        sideOffset={6}
        className="w-60 rounded-paper border-paper-line bg-paper-panel p-3 text-left text-paper-ink shadow-paper-pop"
      >
        <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-paper-muted">
          Coming soon
        </p>
        <p className="mt-1.5 max-w-[15rem] font-sans text-xs leading-5 text-paper-ink">
          Voice interviews are being rebuilt for this workspace. Speak through
          questions, hear feedback, and review everything in one place — landing
          here soon.
        </p>
      </DropdownMenuContent>
    </DropdownMenu>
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

        <div className="pointer-events-none absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 lg:block">
          <nav
            className="pointer-events-auto flex items-center gap-1 rounded-control border border-paper-line bg-paper-sheet p-1 lg:-translate-x-[176px] xl:-translate-x-10"
            aria-label="Primary"
          >
            {MAIN_NAV_ITEMS.map((item) => {
              const active = isActivePath(pathname, item.href);
              const itemClass = cn(
                'rounded-[6px] px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] transition-[background-color,color,box-shadow,transform] duration-150 active:scale-[0.98]',
                active
                  ? 'bg-paper-accent text-paper-accent-ink shadow-paper-pop'
                  : 'text-paper-muted hover:bg-paper-panel hover:text-paper-ink'
              );

              if (item.id === 'voice') {
                return <VoiceNavItem key={item.id} className={itemClass} />;
              }

              return (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={itemClass}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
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

      <nav
        className="paper-scroll flex items-center gap-1 overflow-x-auto border-t border-paper-line px-3 py-2 lg:hidden"
        aria-label="Primary mobile"
      >
        {MAIN_NAV_ITEMS.map((item) => {
          const active = isActivePath(pathname, item.href);
          const itemClass = cn(
            'flex-shrink-0 rounded-[6px] px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] transition-colors',
            active
              ? 'bg-paper-accent text-paper-accent-ink'
              : 'text-paper-muted hover:bg-paper-panel hover:text-paper-ink'
          );

          if (item.id === 'voice') {
            return <VoiceNavItem key={item.id} className={itemClass} />;
          }

          return (
            <Link
              key={item.id}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={itemClass}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
