'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import {
  Check,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  ListFilter,
  Loader2,
  RotateCw,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { TYPE_DISPLAY_INFO, type Resource } from '@/types/resources.types';
import type { ResourceTab } from './useQuestionResourceSelection';

interface ResourcePickerProps {
  tabs: ResourceTab[];
  activeType: string | null;
  selectedResourceId: number | null;
  loading: boolean;
  error: string | null;
  expanded: boolean;
  onToggleExpanded: () => void;
  onSelectType: (type: string) => void;
  onSelectResource: (resource: Resource) => void;
  onRetry: () => void;
}

export default function ResourcePicker({
  tabs,
  activeType,
  selectedResourceId,
  loading,
  error,
  expanded,
  onToggleExpanded,
  onSelectType,
  onSelectResource,
  onRetry,
}: ResourcePickerProps) {
  const activeTab = tabs.find((tab) => tab.type === activeType) ?? tabs[0] ?? null;
  const primaryResource =
    activeTab?.resources.find((resource) => resource.id === selectedResourceId) ??
    activeTab?.resources[0] ??
    null;
  const typeInfo = primaryResource?.type
    ? TYPE_DISPLAY_INFO[primaryResource.type]
    : null;
  const TypeIcon = typeInfo?.Icon ?? ExternalLink;

  const [filterOpen, setFilterOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!expanded) setFilterOpen(false);
  }, [expanded]);

  useEffect(() => {
    if (!filterOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!filterRef.current?.contains(event.target as Node)) setFilterOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setFilterOpen(false);
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [filterOpen]);

  const title = primaryResource?.title
    ? primaryResource.title
    : loading
      ? 'Loading resources'
      : error
        ? 'Resources unavailable'
        : 'No resource selected';

  const previewSrc = primaryResource?.videoId
    ? `https://i.ytimg.com/vi/${primaryResource.videoId}/mqdefault.jpg`
    : primaryResource?.previewUrl ?? null;

  const tabResources = activeTab?.resources ?? [];
  const currentIndex = primaryResource
    ? tabResources.findIndex((resource) => resource.id === primaryResource.id)
    : -1;
  const canGoPrevious = currentIndex > 0;
  const canGoNext = currentIndex >= 0 && currentIndex < tabResources.length - 1;

  return (
    <section
      className="flex flex-col rounded-paper border border-paper-line bg-paper-panel p-2 sm:p-2.5"
      aria-label="Resources"
    >
      {expanded && (
        <div
          id="resource-list"
          className="paper-scroll auto-hide-scrollbar mb-2 min-h-0 max-h-[min(45vh,360px)] overflow-y-auto border-b border-paper-line pb-2"
        >
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-6 font-mono text-[9px] uppercase tracking-[0.06em] text-paper-muted">
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              Loading resources
            </div>
          ) : error ? (
            <div className="rounded-control border border-paper-line bg-paper-sheet p-3">
              <p className="font-sans text-xs leading-5 text-paper-muted">{error}</p>
              <button
                type="button"
                onClick={onRetry}
                className="mt-2 inline-flex items-center gap-1 font-mono text-[9px] font-semibold uppercase tracking-[0.06em] text-paper-ink underline-offset-2 hover:underline"
              >
                <RotateCw className="h-3 w-3" aria-hidden="true" />
                Retry
              </button>
            </div>
          ) : activeTab && activeTab.resources.length > 0 ? (
            <ul className="flex flex-col gap-1">
              {activeTab.resources.map((resource) => {
                const active = resource.id === primaryResource?.id;
                const Icon = activeTab.Icon;
                return (
                  <li key={resource.id}>
                    <button
                      type="button"
                      onClick={() => onSelectResource(resource)}
                      aria-pressed={active}
                      className={cn(
                        'flex w-full items-start gap-2 rounded-control border px-2 py-1.5 text-left transition-colors active:scale-[0.995]',
                        active
                          ? 'border-transparent bg-paper-accent text-paper-accent-ink shadow-paper-pop'
                          : 'border-paper-line bg-paper-sheet text-paper-ink hover:border-paper-line-strong'
                      )}
                    >
                      <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-[4px] border border-paper-line">
                        {active ? (
                          <Check className="h-3 w-3" aria-hidden="true" />
                        ) : Icon ? (
                          <Icon className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        )}
                      </span>
                      <span className="line-clamp-1 min-w-0 flex-1 font-sans text-[11px] font-medium leading-4">
                        {resource.title ?? 'Untitled resource'}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="rounded-control border border-paper-line bg-paper-sheet p-3 font-sans text-xs leading-5 text-paper-muted">
              No resources for this question yet.
            </p>
          )}
        </div>
      )}

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleExpanded}
          aria-expanded={expanded}
          aria-controls="resource-list"
          className="flex min-w-0 flex-1 items-center gap-2 text-left"
        >
          <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center overflow-hidden rounded-[6px] border border-paper-line bg-paper-sheet text-paper-muted">
            {previewSrc ? (
              <Image
                src={previewSrc}
                alt=""
                width={32}
                height={32}
                unoptimized
                className="h-full w-full object-cover"
              />
            ) : loading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <TypeIcon className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </span>
          <span className="line-clamp-1 min-w-0 flex-1 font-sans text-[11px] font-medium text-paper-ink">
            {title}
          </span>
        </button>

        <button
          type="button"
          onClick={() =>
            canGoPrevious && onSelectResource(tabResources[currentIndex - 1]!)
          }
          disabled={!canGoPrevious}
          aria-label="Previous resource"
          title="Previous resource"
          className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-control border border-paper-line text-paper-muted transition-colors hover:border-paper-line-strong hover:text-paper-ink disabled:cursor-not-allowed disabled:opacity-40 active:scale-[0.98]"
        >
          <SkipBack className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => canGoNext && onSelectResource(tabResources[currentIndex + 1]!)}
          disabled={!canGoNext}
          aria-label="Next resource"
          title="Next resource"
          className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-control border border-paper-line text-paper-muted transition-colors hover:border-paper-line-strong hover:text-paper-ink disabled:cursor-not-allowed disabled:opacity-40 active:scale-[0.98]"
        >
          <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        {expanded && tabs.length > 0 && (
          <div ref={filterRef} className="relative flex-shrink-0">
            <button
              type="button"
              onClick={() => setFilterOpen((value) => !value)}
              aria-haspopup="menu"
              aria-expanded={filterOpen}
              aria-label="Filter resources by type"
              title="Filter resources by type"
              className={cn(
                'flex h-6 w-6 items-center justify-center rounded-control border transition-colors active:scale-[0.98]',
                filterOpen
                  ? 'border-transparent bg-paper-accent text-paper-accent-ink'
                  : 'border-paper-line text-paper-muted hover:border-paper-line-strong hover:text-paper-ink'
              )}
            >
              <ListFilter className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            {filterOpen && (
              <div
                role="menu"
                aria-label="Resource types"
                className="absolute bottom-full right-0 z-30 mb-1 w-48 rounded-paper border border-paper-line bg-paper-panel p-1 shadow-paper-pop"
              >
                {tabs.map((tab) => {
                  const selected = tab.type === activeTab?.type;
                  return (
                    <button
                      key={tab.type}
                      type="button"
                      role="menuitemradio"
                      aria-checked={selected}
                      onClick={() => {
                        onSelectType(tab.type);
                        setFilterOpen(false);
                      }}
                      className={cn(
                        'flex w-full items-center gap-2 rounded-control px-2 py-1.5 text-left font-mono text-[9px] font-semibold uppercase tracking-[0.06em] transition-colors',
                        selected
                          ? 'bg-paper-accent text-paper-accent-ink'
                          : 'text-paper-muted hover:bg-paper-sheet hover:text-paper-ink'
                      )}
                    >
                      <span className="flex w-3 flex-shrink-0 items-center justify-center">
                        {selected ? <Check className="h-3 w-3" aria-hidden="true" /> : null}
                      </span>
                      <span className="min-w-0 flex-1 truncate">{tab.title}</span>
                      <span
                        className={cn(
                          'text-[8px]',
                          selected ? 'text-paper-accent-ink' : 'text-paper-muted'
                        )}
                      >
                        {tab.resources.length}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={onToggleExpanded}
          aria-expanded={expanded}
          aria-controls="resource-list"
          aria-label={expanded ? 'Collapse resources' : 'Expand resources'}
          className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-control border border-paper-line text-paper-muted transition-colors hover:border-paper-line-strong hover:text-paper-ink active:scale-[0.98]"
        >
          {expanded ? (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </div>
    </section>
  );
}
