'use client';

import Image from 'next/image';
import { useId } from 'react';
import {
  Check,
  ExternalLink,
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
  /** Renders flush inside a parent card instead of as a floating bar + popover. */
  embedded?: boolean;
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
  embedded = false,
}: ResourcePickerProps) {
  const listId = useId();
  const activeTab = tabs.find((tab) => tab.type === activeType) ?? tabs[0] ?? null;
  const primaryResource =
    activeTab?.resources.find((resource) => resource.id === selectedResourceId) ??
    activeTab?.resources[0] ??
    null;
  const typeInfo = primaryResource?.type
    ? TYPE_DISPLAY_INFO[primaryResource.type]
    : null;
  const TypeIcon = typeInfo?.Icon ?? ExternalLink;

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
      className={cn(
        'flex flex-col bg-paper-panel p-2',
        embedded
          ? expanded && 'min-h-0 flex-1 p-0'
          : 'relative rounded-paper border border-paper-line'
      )}
      aria-label="Resources"
      data-resource-picker
    >
      {expanded && (
        <div
          id={listId}
          className={cn(
            'flex flex-col rounded-paper border border-paper-line bg-paper-panel shadow-paper-pop',
            embedded
              ? 'mb-0 min-h-0 flex-1 overflow-hidden rounded-none border-x-0 border-t-0'
              : 'absolute bottom-full left-0 right-0 z-20 mb-2 max-h-[min(45vh,360px)]'
          )}
        >
          {tabs.length > 0 && (
            <div className="flex items-center justify-between gap-2 px-2 py-1.5">
              <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-paper-muted">
                Resources
              </span>
              <div className="flex items-center gap-1">
                {tabs.map((tab) => {
                  const Icon = tab.Icon ?? ExternalLink;
                  const active = tab.type === activeTab?.type;
                  return (
                    <span key={tab.type} className="group relative">
                      <button
                        type="button"
                        onClick={() => onSelectType(tab.type)}
                        aria-pressed={active}
                        aria-label={tab.title}
                        className={cn(
                          'flex h-6 w-6 items-center justify-center rounded-control border transition-colors active:scale-[0.98]',
                          active
                            ? 'border-transparent bg-paper-accent text-paper-accent-ink'
                            : 'border-paper-line text-paper-muted hover:border-paper-line-strong hover:text-paper-ink'
                        )}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <span
                        role="tooltip"
                        className={cn(
                          'pointer-events-none absolute z-40 whitespace-nowrap rounded-control border border-paper-line bg-paper-panel px-2 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.06em] text-paper-ink opacity-0 shadow-paper-pop transition-opacity group-hover:opacity-100',
                          embedded
                            ? 'right-0 top-full mt-1'
                            : 'bottom-full left-1/2 mb-1 -translate-x-1/2'
                        )}
                      >
                        {tab.title}
                      </span>
                    </span>
                  );
                })}
              </div>
            </div>
          )}
          <div className="paper-scroll auto-hide-scrollbar min-h-0 overflow-y-auto p-2">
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
                      <span
                        className={cn(
                          'mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-[4px] border',
                          active ? 'border-transparent' : 'border-paper-line'
                        )}
                      >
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
        </div>
      )}

      <div className={cn('flex items-center gap-2', embedded && expanded && 'px-2 py-2')}>
        <button
          type="button"
          onClick={onToggleExpanded}
          aria-expanded={expanded}
          aria-controls={listId}
          className="group flex min-w-0 flex-1 items-center gap-2 text-left"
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
          <span className="line-clamp-1 min-w-0 flex-1 font-sans text-[11px] font-medium text-paper-ink decoration-paper-line-strong underline-offset-4 group-hover:underline">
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

        {embedded && primaryResource?.url ? (
          <a
            href={primaryResource.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-6 flex-shrink-0 items-center rounded-control border border-paper-line bg-paper-accent px-2 font-mono text-[9px] font-semibold uppercase tracking-[0.06em] text-paper-accent-ink shadow-paper-pop transition-[transform,box-shadow] hover:-translate-y-0.5 hover:border-paper-line-strong active:scale-[0.98]"
          >
            Open
          </a>
        ) : null}
      </div>
    </section>
  );
}
