export interface ReaderMetrics {
  textLength: number;
  paragraphs: number;
  linkDensity: number;
}

/** Client-safe shape returned by /api/reader. */
export interface ReaderPayload {
  title: string | null;
  byline: string | null;
  siteName: string | null;
  excerpt: string | null;
  content: string;
  textContent: string;
  sourceUrl: string;
  source: 'readability' | 'arxiv_html' | 'ar5iv';
  clean: boolean;
  noarchive: boolean;
  metrics: ReaderMetrics;
}
