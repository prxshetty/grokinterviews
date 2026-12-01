'use client';

import { Check, ExternalLink, Loader2, RotateCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Resource } from '@/types/resources.types';
import type { ResourceTab } from './useQuestionResourceSelection';

interface ResourcePickerProps {
  tabs: ResourceTab[];
  activeType: string | null;
  selectedResourceId: number | null;
  loading: boolean;
  error: string | null;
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
  onSelectType,
  onSelectResource,
  onRetry,
}: ResourcePickerProps) {
  const activeTab = tabs.find((tab) => tab.type === activeType) ?? tabs[0] ?? null;

  return (
    <section
      className="rounded-paper border border-paper-line bg-paper-panel p-3 sm:p-4"
      aria-label="Choose a resource for the stage"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-paper-muted">
            You’ll explore
          </p>
          <h2 className="mt-1 font-mono text-[11px] font-semibold text-paper-ink">
            Pick the primary resource
          </h2>
        </div>
        <span className="rounded-full border border-paper-line px-2 py-1 font-mono text-[8px] uppercase tracking-[0.06em] text-paper-muted">
          {tabs.reduce((total, tab) => total + tab.resources.length, 0)} total
        </span>
      </div>

      {tabs.length > 1 && (
        <div className="paper-scroll mt-3 flex items-center gap-1 overflow-x-auto pb-1">
          {tabs.map((tab) => (
            <button
              key={tab.type}
              type="button"
              onClick={() => onSelectType(tab.type)}
              aria-pressed={tab.type === activeTab?.type}
              className={cn(
                'flex-shrink-0 rounded-full border px-2 py-1 font-mono text-[8px] font-semibold uppercase tracking-[0.06em] transition-colors',
                tab.type === activeTab?.type
                  ? 'border-transparent bg-paper-accent text-paper-accent-ink'
                  : 'border-paper-line bg-paper-sheet text-paper-muted hover:text-paper-ink'
              )}
            >
              {tab.title}
            </button>
          ))}
        </div>
      )}

      <div className="paper-scroll mt-2 max-h-[260px] overflow-y-auto">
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
              const active =
                resource.id === (selectedResourceId ?? activeTab.resources[0]?.id);
              const Icon = activeTab.Icon;
              return (
                <li key={resource.id}>
                  <button
                    type="button"
                    onClick={() => onSelectResource(resource)}
                    aria-pressed={active}
                    className={cn(
                      'flex w-full items-start gap-2 rounded-control border px-2 py-2 text-left transition-colors active:scale-[0.995]',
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
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-2 block font-sans text-[11px] font-medium leading-4">
                        {resource.title ?? 'Untitled resource'}
                      </span>
                      <span
                        className={cn(
                          'mt-1 block font-mono text-[8px] uppercase tracking-[0.06em]',
                          active ? 'text-paper-accent-ink' : 'text-paper-muted'
                        )}
                      >
                        {resource.type ?? 'resource'}
                        {resource.duration ? ` · ${resource.duration}` : ''}
                      </span>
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
    </section>
  );
}
