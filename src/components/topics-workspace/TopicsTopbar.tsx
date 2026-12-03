'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { Github, Menu, Users } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { useVisitorCount } from '@/hooks/data/useVisitorCount';
import SettingsMenu from './SettingsMenu';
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
  const { setNavOpen } = useTopicsShell();
  const { visitors, available } = useVisitorCount();

  const isWorkspace = Boolean(
    pathname === '/topics' || pathname?.startsWith('/topics/')
  );
  const learnerLabel =
    available && visitors !== null && visitors > 0
      ? `${visitors.toLocaleString('en-US')} learners`
      : null;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setNavOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setNavOpen]);

  const openNav = () => {
    setNavOpen(true);
  };

  return (
    <div className="flex-shrink-0 border-b border-paper-line bg-paper">
      <header className="relative flex h-[54px] w-full items-center gap-3 px-2">
        <div className="flex min-w-0 items-center gap-1.5">
          {isWorkspace && (
            <button
              type="button"
              onClick={openNav}
              id="topics-menu-trigger"
              aria-label="Open course navigation"
              title="Browse topics and sections"
              className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-control border border-paper-line bg-paper-panel text-paper-muted transition-colors hover:border-paper-line-strong hover:text-paper-ink active:scale-[0.97] xl:hidden"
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
        </div>

        <div className="ml-auto flex items-center gap-1.5">
          {isWorkspace && (
            <button
              type="button"
              onClick={openNav}
              id="topics-nav-trigger"
              aria-label={
                learnerLabel
                  ? `${learnerLabel}. Open course navigation`
                  : 'Open course navigation'
              }
              title={
                learnerLabel
                  ? `${learnerLabel} · Open course navigation`
                  : 'Open course navigation'
              }
              className="flex h-9 items-center gap-1.5 rounded-control border border-paper-line bg-paper-panel px-2 text-paper-muted transition-colors hover:border-paper-line-strong hover:text-paper-ink active:scale-[0.97]"
            >
              <Users className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
              {learnerLabel ? (
                <span className="hidden font-mono text-[10px] font-semibold sm:inline">
                  {visitors?.toLocaleString('en-US')}
                </span>
              ) : null}
            </button>
          )}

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
    </div>
  );
}
