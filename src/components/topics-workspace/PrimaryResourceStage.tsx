'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import Image from 'next/image';
import {
  AlertCircle,
  ExternalLink,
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
import { pdfMetadataService } from '@/services/PdfMetadataService';
import WebsiteArticle from './WebsiteArticle';
import { useWebsiteReader } from './useWebsiteReader';

function looksLikeDirectPdf(url: string | null): boolean {
  if (!url) return false;
  return /\.pdf($|[?#])/i.test(url) || /arxiv\.org\/pdf\//i.test(url);
}

interface PrimaryResourceStageProps {
  primaryResource: Resource | null;
  loading: boolean;
  error: string | null;
  loadingLabel?: string;
  emptyTitle?: string | undefined;
  emptyDescription?: string | undefined;
  onRetry: () => void;
  /** Optional extra footer rendered inside the resource card (mobile picker). */
  footer?: ReactNode;
  /** When the embedded footer's list is open, the preview yields its space. */
  footerExpanded?: boolean;
}

export default function PrimaryResourceStage({
  primaryResource,
  loading,
  error,
  loadingLabel = 'Loading resources',
  emptyTitle,
  emptyDescription,
  onRetry,
  footer,
  footerExpanded = false,
}: PrimaryResourceStageProps) {
  const resourceId = primaryResource?.id ?? null;
  const resourceUrl = primaryResource?.url ?? null;
  const directPdfUrl = primaryResource?.directPdfUrl ?? null;
  const type = primaryResource?.type ?? null;
  const typeInfo = type ? TYPE_DISPLAY_INFO[type] : null;
  const TypeIcon = typeInfo?.Icon ?? ExternalLink;
  const isPdf =
    type === 'pdf' ||
    type === 'paper' ||
    (resourceUrl ? /\.pdf($|[?#])/i.test(resourceUrl) : false);

  const [resolvedPdfUrl, setResolvedPdfUrl] = useState<string | null>(null);
  const [resolvingPdf, setResolvingPdf] = useState(false);
  const websiteReader = useWebsiteReader(primaryResource);
  const readerResult = websiteReader.result;

  useEffect(() => {
    let cancelled = false;
    setResolvedPdfUrl(directPdfUrl);
    setResolvingPdf(false);

    if (!isPdf || !resourceUrl || directPdfUrl) return;

    setResolvingPdf(true);
    pdfMetadataService
      .extractMetadata(resourceUrl)
      .then((metadata) => {
        if (!cancelled && metadata?.directPdfUrl) {
          setResolvedPdfUrl(metadata.directPdfUrl);
        }
      })
      .finally(() => {
        if (!cancelled) setResolvingPdf(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isPdf, resourceId, resourceUrl, directPdfUrl]);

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
    return primaryResource.previewUrl ?? null;
  }, [primaryResource]);

  const inlinePdfUrl = isPdf && looksLikeDirectPdf(resolvedPdfUrl) ? resolvedPdfUrl : null;
  const showPdf = Boolean(inlinePdfUrl);

  return (
    <section className="flex flex-1 flex-col gap-3" aria-label="Primary resource">
      <div className="flex flex-1 flex-col overflow-hidden rounded-[12px] border border-paper-line bg-paper-panel">
        <div
          className={cn(
            'relative flex flex-1 items-center justify-center bg-paper-panel',
            footerExpanded ? 'hidden lg:flex' : 'flex',
            primaryResource || loading
              ? 'min-h-[220px] sm:min-h-[320px] lg:min-h-[360px]'
              : 'min-h-[180px] sm:min-h-[220px]'
          )}
        >
          {loading ? (
            <div className="flex flex-col items-center gap-3 text-paper-muted">
              <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
              <span className="font-mono text-[10px] uppercase tracking-[0.08em]">
                {loadingLabel}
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
            <div className="absolute inset-0">
              <iframe
                src={videoEmbedUrl}
                title={primaryResource.title ?? 'Recommended video resource'}
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                loading="lazy"
                className="h-full w-full bg-black"
              />
            </div>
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
          ) : primaryResource && isPdf && resolvingPdf && !inlinePdfUrl ? (
            <div className="flex flex-col items-center gap-3 text-paper-muted">
              <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
              <span className="font-mono text-[10px] uppercase tracking-[0.08em]">
                Preparing PDF preview
              </span>
            </div>
          ) : primaryResource && showPdf && inlinePdfUrl ? (
            <div className="absolute inset-0">
              <iframe
                src={inlinePdfUrl}
                title={primaryResource.title ?? 'PDF document'}
                className="h-full w-full border-0 bg-white"
              />
            </div>
          ) : primaryResource && type === 'website' && websiteReader.loading ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-paper-muted">
              <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
              <span className="font-mono text-[10px] uppercase tracking-[0.08em]">
                Preparing reader view
              </span>
            </div>
          ) : primaryResource && type === 'website' && readerResult?.clean ? (
            <div className="absolute inset-0">
              <WebsiteArticle result={readerResult} />
            </div>
          ) : primaryResource && type === 'website' ? (
            <div className="flex flex-col items-center gap-3 px-6 py-10 text-center">
              {previewImage ? (
                <span className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-paper border border-paper-line bg-paper-sheet p-3 shadow-paper-control">
                  <Image
                    src={previewImage}
                    alt=""
                    width={96}
                    height={96}
                    unoptimized
                    className="h-full w-full object-contain"
                  />
                </span>
              ) : (
                <span className="flex h-24 w-24 items-center justify-center rounded-paper border border-paper-line bg-paper-sheet shadow-paper-control">
                  <Globe className="h-9 w-9 text-paper-muted" aria-hidden="true" />
                </span>
              )}
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-paper-muted">
                {getDomainFromUrl(primaryResource.url ?? '') ?? 'Website'}
              </span>
              <span className="max-w-xs font-sans text-xs leading-5 text-paper-muted">
                No clean reader view is available for this page. Open the original below.
              </span>
            </div>
          ) : primaryResource ? (
            <div className="flex flex-col items-center gap-3 px-6 py-12 text-paper-muted">
              <span className="flex h-14 w-14 items-center justify-center rounded-control border border-paper-line bg-paper-sheet">
                <TypeIcon className="h-6 w-6" aria-hidden="true" />
              </span>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em]">
                {typeInfo?.title ?? 'Resource'}
              </span>
              <span className="max-w-sm text-center font-sans text-xs leading-5 text-paper-muted">
                Preview not available for this resource. Open it in a new tab.
              </span>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 px-6 py-12 text-paper-muted">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em]">
                {emptyTitle ?? 'No resource yet'}
              </span>
              <span className="max-w-sm text-center font-sans text-xs leading-5 text-paper-muted">
                {emptyDescription ??
                  'This question does not have a previewable resource.'}
              </span>
            </div>
          )}
        </div>

        {primaryResource && (
          <div
            className={cn(
              'flex-col gap-2 border-t border-paper-line bg-paper-sheet p-2.5 sm:flex-row sm:items-start sm:justify-between',
              footer ? 'hidden lg:flex' : 'flex'
            )}
          >
            <div className="min-w-0 flex-1">
              <h2
                className="line-clamp-1 font-sans text-base font-semibold leading-snug text-paper-ink sm:text-lg"
                title={primaryResource.title ?? undefined}
              >
                {primaryResource.title ?? 'Untitled resource'}
              </h2>
              {primaryResource.description ? (
                <p className="mt-1 line-clamp-2 max-w-2xl font-sans text-sm leading-6 text-paper-muted">
                  {primaryResource.description}
                </p>
              ) : null}
            </div>

            {!showPdf && primaryResource.url && (
              <a
                href={primaryResource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-shrink-0 items-center rounded-control border border-paper-line bg-paper-accent px-2.5 py-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.06em] text-paper-accent-ink shadow-paper-pop transition-[transform,box-shadow] hover:-translate-y-0.5 hover:border-paper-line-strong active:scale-[0.98]"
              >
                Open
              </a>
            )}
          </div>
        )}

        {footer ? (
          <div
            className={cn(
              'border-t border-paper-line bg-paper-panel lg:hidden',
              footerExpanded && 'flex min-h-0 flex-1 flex-col max-lg:border-t-0'
            )}
          >
            {footer}
          </div>
        ) : null}
      </div>
    </section>
  );
}
