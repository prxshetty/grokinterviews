'use client';

import type { ReaderPayload } from '@/types/reader.types';
import styles from './topics-workspace.module.css';

interface WebsiteArticleProps {
  result: ReaderPayload;
}

export default function WebsiteArticle({ result }: WebsiteArticleProps) {
  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-paper-panel">
      {/* content is sanitized server-side by DOMPurify before it reaches the client */}
      <div
        className={`${styles.readerContent} paper-scroll flex-1 overflow-y-auto px-4 py-4 font-sans sm:px-6`}
        dangerouslySetInnerHTML={{ __html: result.content }}
      />
    </div>
  );
}
