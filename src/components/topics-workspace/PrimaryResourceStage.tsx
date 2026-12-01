'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import {
  AlertCircle,
  ExternalLink,
  FileText,
  Globe,
  Loader2,
  RotateCw,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  TYPE_DISPLAY_INFO,
  getDomainFromUrl,
  getYouTubeVideoId,
  type Resource,
} from '@/types/resources.types';
import { PdfViewer } from '@/components/ui/PdfViewer';
import type { ResourceTab } from './useQuestionResourceSelection';

interface PrimaryResourceStageProps {
  resources: Resource[];
  tabs: ResourceTab[];
  activeType: string | null;
  primaryResource: Resource | null;
  loading: boolean;
  error: string | null;
  onSelectType: (type: string) => void;
  onRetry: () => void;
}

export default function PrimaryResourceStage({
  resources,
  tabs,
  activeType,
  primaryResource,
  loading,
  error,
  onSelectType,
  onRetry,
}: PrimaryResourceStageProps) {
  const [pdfOpen, setPdfOpen] = useState(false);

  const activeTab = tabs.find((tab) => tab.type === activeType) ?? null;
  const type = primaryResource?.type ?? null;
  const typeInfo = type ? TYPE_DISPLAY_INFO[type] : null;
  const TypeIcon = typeInfo?.Icon ?? ExternalLink;

  const videoId = useMemo(() => {
    if (!primaryResource) return null;
    return (
      primaryResource.videoId ??
      getYouTubeVideoId(primaryResource.url ?? '')
    );
  }, [primaryResource]);

  const videoEmbedUrl = videoId
    ? `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`
    : null;

  const previewImage = useMemo(() => {
    if (!primaryResource) return null;
    if (primaryResource.previewUrl) return primaryResource.previewUrl;
    return null;
  }, [primaryResource]);

  return (
    <section className="flex flex-col gap-3" aria-label="Primary resource">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="paper-scroll flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {tabs.map((tab) => {
            const Icon = tab.Icon;
            const active = tab.type === activeType;
            return (
              <button
                key={tab.type}
                type="button"
                onClick={() => onSelectType(tab.type)}
                aria-pressed={active}
                className={cn(
                  'flex flex-shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.06em] transition-colors active:scale-[0.98]',
                  active
                    ? 'border-transparent bg-paper-accent text-paper-accent-ink'
                    : 'border-paper-line bg-paper-panel text-paper-muted hover:border-paper-line-strong hover:text-paper-ink'
                )}
              >
                {Icon ? <Icon className="h-3 w-3" aria-hidden="true" /> : null}
                {tab.title}
                <span className="rounded-full border border-paper-line px-1.5 py-0.5 text-[8px]">
                  {tab.resources.length}
                </span>
              </button>
            );
          })}
        </div>
        {activeTab && (
          <span className="flex-shrink-0 font-mono text-[9px] uppercase tracking-[0.08em] text-paper-muted">
            {resources.length} resources
          </span>
        )}
      </div>

      <div className="overflow-hidden rounded-[12px] border border-paper-line bg-paper-panel">
        <div className={cn('paper-grid relative flex items-center justify-center bg-paper-panel', primaryResource ? 'min-h-[220px] sm:min-h-[320px] lg:min-h-[360px]' : 'min-h-[180px] sm:min-h-[220px]')}>
          {loading ? (
            <div className="flex flex-col items-center gap-3 text-paper-muted">
              <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
              <span className="font-mono text-[10px] uppercase tracking-[0.08em]">
                Loading resources
              </span>
            </div>
          ) : error ? (
            <div className="max-w-sm px-6 py-10 text-center">
              <AlertCircle className="mx-auto h-6 w-6 text-paper-danger" aria-hidden="true" />
              <p className="mt-3 font-mono text-xs font-semibold text-paper-ink">
                Resources unavailable
              </p>
              <p className="mt-1 font-sans text-sm leading-6 text-paper-muted">{error}</p>
              <button
                type="button"
                onClick={onRetry}
                className="mt-4 inline-flex items-center gap-1.5 rounded-control border border-paper-line bg-paper-sheet px-3 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-paper-ink transition-colors hover:border-paper-line-strong active:scale-[0.98]"
              >
                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                Retry
              </button>
            </div>
          ) : primaryResource && videoEmbedUrl ? (
            <iframe
              src={videoEmbedUrl}
              title={primaryResource.title ?? 'Recommended video resource'}
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              loading="lazy"
              className="aspect-video h-full min-h-[220px] w-full bg-black"
            />
          ) : primaryResource && previewImage && type === 'image' ? (
            <div className="relative aspect-video w-full">
              <Image
                src={previewImage}
                alt={primaryResource.title ?? 'Resource preview'}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1280px) 70vw, 60vw"
                className="object-contain p-4 sm:p-8"
                unoptimized
              />
            </div>
          ) : primaryResource && type === 'website' ? (
            <div className="flex flex-col items-center gap-3 px-6 py-10 text-center">
              <span className="flex h-24 w-24 items-center justify-center rounded-paper border border-paper-line bg-paper-sheet shadow-paper-control">
                <Globe className="h-9 w-9 text-paper-muted" aria-hidden="true" />
              </span>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-paper-muted">
                {getDomainFromUrl(primaryResource.url ?? '') ?? 'Website'}
              </span>
              <span className="max-w-md font-sans text-sm leading-6 text-paper-muted">
                Open this resource to read the full article.
              </span>
            </div>
          ) : primaryResource ? (
            <div className="flex flex-col items-center gap-3 px-6 py-12 text-paper-muted">
              <span className="flex h-14 w-14 items-center justify-center rounded-control border border-paper-line bg-paper-sheet">
                <TypeIcon className="h-6 w-6" aria-hidden="true" />
              </span>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em]">
                {typeInfo?.title ?? 'Resource'}
              </span>
              <span className="max-w-sm text-center font-sans text-sm text-paper-muted">
                Preview not available for this resource. Open it in a new tab.
              </span>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 px-6 py-12 text-paper-muted">
              <span className="flex h-14 w-14 items-center justify-center rounded-control border border-paper-line bg-paper-sheet">
                <FileText className="h-6 w-6" aria-hidden="true" />
              </span>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em]">
                No resource yet
              </span>
              <span className="max-w-sm text-center font-sans text-sm text-paper-muted">
                This question does not have a previewable resource. Read the answer
                in the panel beside the question.
              </span>
            </div>
          )}
        </div>

        {primaryResource && (
          <div className="flex flex-col gap-3 border-t border-paper-line bg-paper-sheet p-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-paper-line bg-paper-panel px-2 py-0.5 font-mono text-[8px] font-semibold uppercase tracking-[0.08em] text-paper-muted">
                  {typeInfo?.title ?? primaryResource.type ?? 'Resource'}
                </span>
                {primaryResource.relevance_score ? (
                  <span className="font-mono text-[9px] text-paper-muted">
                    relevance {Math.round(primaryResource.relevance_score)}
                  </span>
                ) : null}
              </div>
              <h2 className="mt-2 font-sans text-base font-semibold leading-snug text-paper-ink sm:text-lg">
                {primaryResource.title ?? 'Untitled resource'}
              </h2>
              {primaryResource.description ? (
                <p className="mt-1 line-clamp-2 max-w-2xl font-sans text-sm leading-6 text-paper-muted">
                  {primaryResource.description}
                </p>
              ) : null}
            </div>

            <div className="flex flex-shrink-0 flex-wrap items-center gap-2">
              {primaryResource.type === 'pdf' && (
                <button
                  type="button"
                  onClick={() => setPdfOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-control border border-paper-line bg-paper-panel px-3 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-paper-ink transition-colors hover:border-paper-line-strong active:scale-[0.98]"
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  Open PDF
                </button>
              )}
              {primaryResource.url && (
                <a
                  href={primaryResource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-control border border-paper-line bg-paper-accent px-3 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-paper-accent-ink transition-transform hover:border-paper-line-strong active:scale-[0.98]"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  Open resource
                </a>
              )}
            </div>
          </div>
        )}
      </div>

      {primaryResource && (
        <PdfViewer
          resource={primaryResource}
          isOpen={pdfOpen}
          onClose={() => setPdfOpen(false)}
        />
      )}
    </section>
  );
}
