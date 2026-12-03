'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Folder, FolderOpen, Loader2, RotateCw, Search, X } from 'lucide-react';
import { DOMAIN_OPTIONS, getDomainLabel } from '@/config/domain.constants';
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

interface SearchTopic extends WorkspaceTopic {
  domainId: string;
  sectionId: string;
  sectionName: string;
}

interface SearchTopicSource {
  id: number;
  name: string;
  section_id?: number | undefined;
}

interface SectionHeaderSource {
  id: number;
  name: string;
}

interface SidebarTreeProps {
  domain: string;
  sections: WorkspaceSection[];
  activeSectionId: string | null;
  topics: WorkspaceTopic[];
  searchTopics: SearchTopic[];
  activeTopicId: string | null;
  sectionsLoading: boolean;
  topicsLoading: boolean;
  sectionsError: string | null;
  topicsError: string | null;
  onSelectSection: (sectionId: string) => void;
  onSelectTopic: (topicId: string) => void;
  onOpenSearchTopic: (topic: SearchTopic) => void;
  retrySections: () => void;
  retryTopics: () => void;
  isCurrentDomainCollapsed: boolean;
  onToggleCurrentDomain: () => void;
  isActiveSectionCollapsed: boolean;
  onToggleActiveSection: () => void;
  onNavigate?: (() => void) | undefined;
  className?: string | undefined;
}

function DomainFolder({ domainId, expanded }: { domainId: string; expanded: boolean }) {
  const domain = DOMAIN_OPTIONS.find((item) => item.id === domainId);
  if (!domain) return null;

  const Icon = expanded ? FolderOpen : Folder;

  return (
    <Icon
      className="h-4 w-4 flex-shrink-0"
      style={{ color: domain.progressColor }}
      fill={`${domain.progressColor}33`}
      aria-hidden="true"
    />
  );
}

export function SidebarTree({
  domain,
  sections,
  activeSectionId,
  topics,
  searchTopics,
  activeTopicId,
  sectionsLoading,
  topicsLoading,
  sectionsError,
  topicsError,
  onSelectSection,
  onSelectTopic,
  onOpenSearchTopic,
  retrySections,
  retryTopics,
  isCurrentDomainCollapsed,
  onToggleCurrentDomain,
  isActiveSectionCollapsed,
  onToggleActiveSection,
  onNavigate,
  className,
}: SidebarTreeProps) {
  const { filterQuery, setFilterQuery } = useTopicsShell();
  const query = filterQuery.trim().toLowerCase();
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!searchOpen) return;
    searchInputRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setFilterQuery('');
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [searchOpen, setFilterQuery]);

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

  // The active section's topics are loaded on demand; search results cover the
  // rest of the domain so nested topics can be found from any section.
  const matchingTopics = useMemo(() => {
    if (!query) return [];
    return searchTopics.filter(
      (topic) =>
        topic.label.toLowerCase().includes(query) &&
        !(
          topic.domainId === domain &&
          topics.some((activeTopic) => activeTopic.id === topic.id)
        )
    );
  }, [domain, query, searchTopics, topics]);

  return (
    <div className={cn('flex flex-col gap-4', className)}>
      <div className="relative flex h-5 items-center justify-between px-1">
        <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-paper-muted">
          Course
        </p>
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          aria-label="Search sections and topics"
          title="Search sections and topics"
          className="flex h-5 w-5 items-center justify-center rounded-[4px] text-paper-muted transition-colors hover:bg-paper-panel hover:text-paper-ink"
        >
          <Search className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        {searchOpen && (
          <div className="absolute inset-0 z-10 flex items-center gap-1 bg-paper pl-1">
            <input
              ref={searchInputRef}
              value={filterQuery}
              onChange={(event) => setFilterQuery(event.target.value)}
              onBlur={() => {
                if (!filterQuery.trim()) setSearchOpen(false);
              }}
              placeholder="Search..."
              aria-label="Search domains, sections, and topics"
              className="min-w-0 flex-1 bg-transparent font-mono text-[10px] text-paper-ink outline-none placeholder:text-paper-muted focus:!outline-none focus-visible:!outline-none"
            />
            <button
              type="button"
              onClick={() => {
                setFilterQuery('');
                setSearchOpen(false);
              }}
              aria-label="Close search"
              className="flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-control bg-paper text-paper-muted transition-colors hover:text-paper-ink"
            >
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      <nav className="flex flex-col gap-0.5" aria-label="Domains, sections, and topics">
        {filteredDomains.map((item) => {
          const isCurrent = item.id === domain;
          const expanded = isCurrent && !isCurrentDomainCollapsed;
          const rowClass = cn(
            'flex w-full items-center gap-2 rounded-control px-1 py-1.5 text-left font-mono text-xs font-semibold transition-colors',
            isCurrent
              ? 'text-paper-ink'
              : 'text-paper-muted hover:bg-paper-panel hover:text-paper-ink'
          );
          const rowContent = (
            <>
              <DomainFolder domainId={item.id} expanded={expanded} />
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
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

                  {query && filteredSections.length === 0 && matchingTopics.length === 0 && (
                    <p className="px-2 py-3 font-mono text-[10px] leading-4 text-paper-muted">
                      No sections or topics match “{filterQuery}”.
                    </p>
                  )}

                  {filteredSections.map((section) => {
                    const isActive = section.id === activeSectionId;
                    const expanded = isActive && !isActiveSectionCollapsed;
                    const SectionIcon = expanded ? FolderOpen : Folder;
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
                          <SectionIcon
                            className={cn(
                              'h-3.5 w-3.5 flex-shrink-0',
                              isActive ? 'text-paper-ink' : 'text-paper-muted'
                            )}
                            aria-hidden="true"
                          />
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

        {matchingTopics.length > 0 && (
          <div className="mt-2 border-t border-paper-line pt-2">
            <p className="px-2 pb-1 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-paper-muted">
              Matching topics
            </p>
            <ul className="space-y-0.5">
              {matchingTopics.map((topic) => (
                <li key={`${topic.domainId}:${topic.id}`}>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenSearchTopic(topic);
                      onNavigate?.();
                    }}
                    className="flex w-full items-center gap-2 rounded-[5px] px-2 py-1.5 text-left font-mono text-[10px] leading-4 text-paper-muted transition-colors hover:bg-paper-panel hover:text-paper-ink"
                  >
                    <span className="line-clamp-2 min-w-0 flex-1">
                      {topic.label}
                    </span>
                    <span className="max-w-[110px] flex-shrink-0 truncate text-right text-[8px] opacity-70">
                      {topic.domainId === domain
                        ? topic.sectionName
                        : `${getDomainLabel(topic.domainId)} · ${topic.sectionName}`}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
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
  const router = useRouter();
  const { filterQuery, navOpen, setNavOpen } = useTopicsShell();
  const [isCurrentDomainCollapsed, setCurrentDomainCollapsed] = useState(false);
  const [isActiveSectionCollapsed, setActiveSectionCollapsed] = useState(false);
  const [searchTopics, setSearchTopics] = useState<SearchTopic[] | null>(null);

  // Search spans every domain, so a term like "SGD" works even while the
  // workspace is showing a different domain. Loaded once on first search.
  useEffect(() => {
    if (!filterQuery.trim() || searchTopics) return;

    let cancelled = false;
    const load = async () => {
      const groups = await Promise.all(
        DOMAIN_OPTIONS.map(async (option) => {
          const [topicsResponse, headersResponse] = await Promise.all([
            fetch(`/api/topics?domain=${encodeURIComponent(option.id)}`),
            fetch(`/api/section-headers?domain=${encodeURIComponent(option.id)}`),
          ]);
          if (!topicsResponse.ok || !headersResponse.ok) return [];

          const [topics, headers] = (await Promise.all([
            topicsResponse.json(),
            headersResponse.json(),
          ])) as [SearchTopicSource[], SectionHeaderSource[]];
          const sectionNames = new Map(
            headers.map((header) => [header.id, header.name])
          );

          const next: SearchTopic[] = [];
          for (const topic of topics) {
            if (topic.section_id === undefined) continue;
            next.push({
              id: `topic-${topic.id}`,
              label: topic.name,
              domainId: option.id,
              sectionId: `header-${topic.section_id}`,
              sectionName: sectionNames.get(topic.section_id) ?? '',
            });
          }
          return next;
        })
      );
      if (!cancelled) setSearchTopics(groups.flat());
    };

    void load().catch(() => {
      if (!cancelled) setSearchTopics([]);
    });

    return () => {
      cancelled = true;
    };
  }, [filterQuery, searchTopics]);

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

  const openSearchTopic = useCallback(
    (topic: SearchTopic) => {
      const params = new URLSearchParams({
        category: topic.sectionId,
        subtopic: topic.id,
      });
      router.push(`/topics/${topic.domainId}?${params.toString()}`, { scroll: false });
    },
    [router]
  );

  const closeNav = useCallback(() => {
    setNavOpen(false);
    window.setTimeout(() => {
      const menuTrigger = document.getElementById('topics-menu-trigger');
      const trigger =
        menuTrigger && menuTrigger.getClientRects().length > 0
          ? menuTrigger
          : document.getElementById('topics-nav-trigger');
      trigger?.focus();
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
          searchTopics={searchTopics ?? []}
          onOpenSearchTopic={openSearchTopic}
          isCurrentDomainCollapsed={isCurrentDomainCollapsed}
          onToggleCurrentDomain={toggleCurrentDomain}
          isActiveSectionCollapsed={isActiveSectionCollapsed}
          onToggleActiveSection={toggleActiveSection}
        />
      </aside>

      <Sheet open={navOpen} onOpenChange={(open) => (open ? setNavOpen(true) : closeNav())}>
        <SheetContent
          side="left"
          hideCloseButton
          className="topics-surface w-[min(80vw,320px)] border-r border-paper-line bg-paper p-0"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Course navigation</SheetTitle>
            <SheetDescription>
              Browse domains, sections, and topics.
            </SheetDescription>
          </SheetHeader>
          <div className="flex h-full flex-col">
            <div className="paper-scroll auto-hide-scrollbar min-h-0 flex-1 overflow-y-auto px-3 pb-4 pt-6">
              <SidebarTree
                {...props}
                searchTopics={searchTopics ?? []}
                onOpenSearchTopic={openSearchTopic}
                onNavigate={closeNav}
                isCurrentDomainCollapsed={isCurrentDomainCollapsed}
                onToggleCurrentDomain={toggleCurrentDomain}
                isActiveSectionCollapsed={isActiveSectionCollapsed}
                onToggleActiveSection={toggleActiveSection}
              />
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
