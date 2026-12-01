'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronRight, Loader2, RotateCw } from 'lucide-react';
import { DOMAIN_OPTIONS } from '@/config/domain.constants';
import { MAIN_NAV_TOPICS } from '@/config/navigation.constants';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { useTopicsShell } from './TopicsShell';
import type { WorkspaceSection, WorkspaceTopic } from './useWorkspace';

interface SidebarTreeProps {
  domain: string;
  sections: WorkspaceSection[];
  activeSectionId: string | null;
  topics: WorkspaceTopic[];
  activeTopicId: string | null;
  sectionsLoading: boolean;
  topicsLoading: boolean;
  sectionsError: string | null;
  topicsError: string | null;
  onSelectSection: (sectionId: string) => void;
  onSelectTopic: (topicId: string) => void;
  retrySections: () => void;
  retryTopics: () => void;
  isCurrentDomainCollapsed: boolean;
  onToggleCurrentDomain: () => void;
  isActiveSectionCollapsed: boolean;
  onToggleActiveSection: () => void;
  onNavigate?: (() => void) | undefined;
  className?: string | undefined;
}

function DomainGlyph({ domainId }: { domainId: string }) {
  const domain = DOMAIN_OPTIONS.find((item) => item.id === domainId);
  const navTopic = MAIN_NAV_TOPICS.find((item) => item.id === domainId);
  if (!domain) return null;

  return (
    <span
      className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-[4px] border font-mono text-[8px] font-bold"
      style={{
        borderColor: domain.progressColor,
        color: domain.progressColor,
        backgroundColor: `${domain.progressColor}1A`,
      }}
      aria-hidden="true"
    >
      {navTopic?.abbreviation ?? domain.id.slice(0, 2).toUpperCase()}
    </span>
  );
}

function TreeChevron({ expanded }: { expanded: boolean }) {
  return (
    <ChevronRight
      className={cn(
        'h-3.5 w-3.5 flex-shrink-0 text-paper-muted transition-transform',
        expanded && 'rotate-90'
      )}
      aria-hidden="true"
    />
  );
}

export function SidebarTree({
  domain,
  sections,
  activeSectionId,
  topics,
  activeTopicId,
  sectionsLoading,
  topicsLoading,
  sectionsError,
  topicsError,
  onSelectSection,
  onSelectTopic,
  retrySections,
  retryTopics,
  isCurrentDomainCollapsed,
  onToggleCurrentDomain,
  isActiveSectionCollapsed,
  onToggleActiveSection,
  onNavigate,
  className,
}: SidebarTreeProps) {
  const { filterQuery } = useTopicsShell();
  const query = filterQuery.trim().toLowerCase();

  const filteredDomains = useMemo(
    () =>
      DOMAIN_OPTIONS.filter(
        (item) =>
          !query ||
          item.id === domain ||
          item.label.toLowerCase().includes(query) ||
          item.description.toLowerCase().includes(query)
      ),
    [domain, query]
  );

  const filteredTopics = useMemo(
    () => topics.filter((topic) => !query || topic.label.toLowerCase().includes(query)),
    [query, topics]
  );

  const filteredSections = useMemo(
    () =>
      sections.filter(
        (section) =>
          !query ||
          section.label.toLowerCase().includes(query) ||
          (section.id === activeSectionId && filteredTopics.length > 0)
      ),
    [activeSectionId, filteredTopics.length, query, sections]
  );

  const showTopics = Boolean(activeSectionId) && (!query || filteredTopics.length > 0);

  return (
    <div className={cn('flex flex-col gap-4', className)}>
      <div className="px-1 pt-2">
        <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-paper-muted">
          Course
        </p>
      </div>

      <nav className="flex flex-col gap-0.5" aria-label="Domains, sections, and topics">
        {filteredDomains.map((item) => {
          const isCurrent = item.id === domain;
          const expanded = isCurrent && !isCurrentDomainCollapsed;
          const rowClass = cn(
            'flex w-full items-center gap-2 rounded-control px-2 py-1.5 text-left font-mono text-xs font-semibold transition-colors',
            isCurrent
              ? 'text-paper-ink'
              : 'text-paper-muted hover:bg-paper-panel hover:text-paper-ink'
          );
          const rowContent = (
            <>
              <DomainGlyph domainId={item.id} />
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
              <TreeChevron expanded={expanded} />
            </>
          );

          return (
            <div key={item.id}>
              {isCurrent ? (
                <button
                  type="button"
                  onClick={onToggleCurrentDomain}
                  aria-expanded={!isCurrentDomainCollapsed}
                  className={rowClass}
                >
                  {rowContent}
                </button>
              ) : (
                <Link
                  href={`/topics/${item.id}`}
                  {...(onNavigate ? { onClick: onNavigate } : {})}
                  className={rowClass}
                >
                  {rowContent}
                </Link>
              )}

              {isCurrent && !isCurrentDomainCollapsed && (
                <div className="ml-3 border-l border-paper-line pl-2">
                  {sectionsLoading && sections.length === 0 && (
                    <div className="flex items-center gap-2 px-2 py-3 font-mono text-[10px] text-paper-muted">
                      <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                      Loading sections
                    </div>
                  )}

                  {sectionsError && (
                    <div className="my-2 rounded-control border border-paper-line bg-paper-panel p-2">
                      <p className="font-mono text-[10px] leading-4 text-paper-muted">
                        {sectionsError}
                      </p>
                      <button
                        type="button"
                        onClick={retrySections}
                        className="mt-1 inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-paper-ink underline-offset-2 hover:underline"
                      >
                        <RotateCw className="h-3 w-3" aria-hidden="true" />
                        Retry
                      </button>
                    </div>
                  )}

                  {query && filteredSections.length === 0 && (
                    <p className="px-2 py-3 font-mono text-[10px] leading-4 text-paper-muted">
                      No sections or topics match “{filterQuery}”.
                    </p>
                  )}

                  {filteredSections.map((section, index) => {
                    const isActive = section.id === activeSectionId;
                    const expanded = isActive && !isActiveSectionCollapsed;
                    return (
                      <div key={section.id}>
                        <button
                          type="button"
                          onClick={() =>
                            isActive
                              ? onToggleActiveSection()
                              : onSelectSection(section.id)
                          }
                          aria-expanded={expanded}
                          className={cn(
                            'group flex w-full items-center gap-1.5 rounded-[6px] px-2 py-1.5 text-left font-mono text-[11px] font-medium transition-colors',
                            isActive
                              ? 'bg-paper-panel text-paper-ink'
                              : 'text-paper-muted hover:bg-paper-panel hover:text-paper-ink'
                          )}
                        >
                          <TreeChevron expanded={expanded} />
                          <span className="w-4 flex-shrink-0 text-[9px] text-paper-muted">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <span className="line-clamp-2 min-w-0 flex-1 leading-4">{section.label}</span>
                          {isActive && topicsLoading && (
                            <Loader2
                              className="h-3 w-3 flex-shrink-0 animate-spin text-paper-muted"
                              aria-hidden="true"
                            />
                          )}
                        </button>

                        {isActive && topicsError && (
                          <div className="mb-1 ml-4 rounded-control border border-paper-line bg-paper-panel p-2">
                            <p className="font-mono text-[10px] leading-4 text-paper-muted">
                              {topicsError}
                            </p>
                            <button
                              type="button"
                              onClick={retryTopics}
                              className="mt-1 inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-paper-ink underline-offset-2 hover:underline"
                            >
                              <RotateCw className="h-3 w-3" aria-hidden="true" />
                              Retry
                            </button>
                          </div>
                        )}

                        {expanded && showTopics && (
                          <ul className="mb-1 ml-4 mt-0.5 space-y-0.5 border-l border-paper-line pl-2">
                            {filteredTopics.map((topic, topicIndex) => {
                              const isCurrentTopic = topic.id === activeTopicId;
                              return (
                                <li key={topic.id}>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onSelectTopic(topic.id);
                                      onNavigate?.();
                                    }}
                                    aria-current={isCurrentTopic ? 'true' : undefined}
                                    className={cn(
                                      'flex w-full items-center gap-1.5 rounded-[5px] px-2 py-1.5 text-left font-mono text-[10px] leading-4 transition-colors',
                                      isCurrentTopic
                                        ? 'bg-paper-accent text-paper-accent-ink shadow-paper-pop'
                                        : 'text-paper-muted hover:bg-paper-panel hover:text-paper-ink'
                                    )}
                                  >
                                    <span className="w-3 flex-shrink-0 text-[8px] opacity-70">
                                      {String(topicIndex + 1).padStart(2, '0')}
                                    </span>
                                    <span className="line-clamp-2 min-w-0 flex-1">{topic.label}</span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {filteredDomains.length === 0 && (
        <p className="rounded-control border border-paper-line bg-paper-panel p-3 font-mono text-[10px] leading-4 text-paper-muted">
          No domains match “{filterQuery}”.
        </p>
      )}

    </div>
  );
}

interface WorkspaceSidebarProps {
  domain: string;
  sections: WorkspaceSection[];
  activeSectionId: string | null;
  topics: WorkspaceTopic[];
  activeTopicId: string | null;
  sectionsLoading: boolean;
  topicsLoading: boolean;
  sectionsError: string | null;
  topicsError: string | null;
  onSelectSection: (sectionId: string) => void;
  onSelectTopic: (topicId: string) => void;
  retrySections: () => void;
  retryTopics: () => void;
  className?: string | undefined;
}

export default function WorkspaceSidebar({
  className,
  ...props
}: WorkspaceSidebarProps) {
  const pathname = usePathname();
  const { filterQuery, navOpen, setNavOpen } = useTopicsShell();
  const [isCurrentDomainCollapsed, setCurrentDomainCollapsed] = useState(false);
  const [isActiveSectionCollapsed, setActiveSectionCollapsed] = useState(false);

  useEffect(() => {
    if (filterQuery.trim()) setCurrentDomainCollapsed(false);
  }, [filterQuery]);

  useEffect(() => {
    setActiveSectionCollapsed(false);
  }, [props.activeSectionId]);

  const toggleCurrentDomain = useCallback(() => {
    setCurrentDomainCollapsed((collapsed) => !collapsed);
  }, []);

  const toggleActiveSection = useCallback(() => {
    setActiveSectionCollapsed((collapsed) => !collapsed);
  }, []);

  const closeNav = useCallback(() => {
    setNavOpen(false);
    window.setTimeout(() => {
      document.getElementById('topics-nav-trigger')?.focus();
    }, 0);
  }, [setNavOpen]);

  const lastPathnameRef = useRef(pathname);
  useEffect(() => {
    if (lastPathnameRef.current === pathname) return;
    lastPathnameRef.current = pathname;
    if (navOpen) closeNav();
  }, [pathname, navOpen, closeNav]);

  return (
    <>
      <aside className={cn(className, 'auto-hide-scrollbar')} aria-label="Course navigation">
        <SidebarTree
          {...props}
          isCurrentDomainCollapsed={isCurrentDomainCollapsed}
          onToggleCurrentDomain={toggleCurrentDomain}
          isActiveSectionCollapsed={isActiveSectionCollapsed}
          onToggleActiveSection={toggleActiveSection}
        />
      </aside>

      <Sheet open={navOpen} onOpenChange={(open) => (open ? setNavOpen(true) : closeNav())}>
        <SheetContent
          side="left"
          className="topics-surface w-[min(90vw,340px)] border-r border-paper-line bg-paper p-0"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Course navigation</SheetTitle>
            <SheetDescription>
              Browse domains, sections, and topics.
            </SheetDescription>
          </SheetHeader>
          <div className="paper-scroll auto-hide-scrollbar h-full overflow-y-auto px-3 pb-4 pt-10">
            <SidebarTree
              {...props}
              onNavigate={closeNav}
              isCurrentDomainCollapsed={isCurrentDomainCollapsed}
              onToggleCurrentDomain={toggleCurrentDomain}
              isActiveSectionCollapsed={isActiveSectionCollapsed}
              onToggleActiveSection={toggleActiveSection}
            />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
