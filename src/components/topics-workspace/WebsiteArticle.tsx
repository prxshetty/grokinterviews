'use client';

import { ExternalLink } from 'lucide-react';

import type { ReaderPayload } from '@/types/reader.types';
import styles from './topics-workspace.module.css';

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'website';
  }
}

interface WebsiteArticleProps {
  result: ReaderPayload;
}

export default function WebsiteArticle({ result }: WebsiteArticleProps) {
  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-paper-panel">
      <div className="flex flex-shrink-0 items-center justify-between gap-3 border-b border-paper-line px-4 py-2">
        <div className="min-w-0">
          <p className="truncate font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-paper-muted">
            {result.siteName ?? hostOf(result.sourceUrl)}
          </p>
          {result.byline ? (
            <p className="truncate font-sans text-[11px] leading-5 text-paper-muted">
              {result.byline}
            </p>
          ) : null}
        </div>
        <a
          href={result.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-control border border-paper-line bg-paper-sheet px-2 py-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.06em] text-paper-ink transition-colors hover:border-paper-line-strong"
        >
          Original
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      </div>

      {/* content is sanitized server-side by DOMPurify before it reaches the client */}
      <div
        className={`${styles.readerContent} paper-scroll flex-1 overflow-y-auto px-4 py-4 font-sans sm:px-6`}
        dangerouslySetInnerHTML={{ __html: result.content }}
      />
    </div>
  );
}
