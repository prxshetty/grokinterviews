/**
 * Article extraction: fetch -> Readability -> URL rewrite -> DOMPurify.
 * Shared by the spike and the future closed-proxy API route.
 */

import { Readability } from '@mozilla/readability';
import createDOMPurify from 'dompurify';
import { JSDOM, VirtualConsole } from 'jsdom';

import { fetchHtml } from './fetch';
import { assertAllowedUrl } from './ssrf';

export type ExtractionSource = 'readability' | 'arxiv_html' | 'ar5iv';

export interface ExtractionMetrics {
  textLength: number;
  paragraphs: number;
  linkDensity: number;
}

export interface ExtractionResult {
  title: string | null;
  byline: string | null;
  siteName: string | null;
  excerpt: string | null;
  content: string;
  textContent: string;
  sourceUrl: string;
  source: ExtractionSource;
  noarchive: boolean;
  clean: boolean;
  metrics: ExtractionMetrics;
}

const MIN_TEXT_LENGTH = 700;
const MIN_PARAGRAPHS = 2;
const MAX_LINK_DENSITY = 0.35;

/** Ignore noisy stylesheet parse errors from third-party CSS; surface the rest. */
function quietVirtualConsole(): VirtualConsole {
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', (error: Error) => {
    if (error.message.includes('Could not parse CSS stylesheet')) return;
    console.error('[jsdom]', error.message);
  });
  return virtualConsole;
}

export function rewriteAndSanitize(
  content: string,
  finalUrl: URL,
  window: Parameters<typeof createDOMPurify>[0],
): string {
  const fragment = new JSDOM(content, {
    url: finalUrl.toString(),
    virtualConsole: quietVirtualConsole(),
  });
  const document = fragment.window.document;

  for (const image of document.querySelectorAll('img')) {
    const source = image.getAttribute('src');
    if (source) {
      try {
        image.setAttribute('src', new URL(source, finalUrl).href);
      } catch {
        image.removeAttribute('src');
      }
    }
    image.setAttribute('loading', 'lazy');
    image.setAttribute('referrerpolicy', 'no-referrer');
  }

  for (const element of document.querySelectorAll('[srcset]')) {
    const srcset = element.getAttribute('srcset');
    if (!srcset) continue;
    const rewritten = srcset
      .split(',')
      .map((entry) => {
        const [candidate, descriptor] = entry.trim().split(/\s+/);
        if (!candidate) return '';
        try {
          return `${new URL(candidate, finalUrl).href}${descriptor ? ` ${descriptor}` : ''}`;
        } catch {
          return '';
        }
      })
      .filter(Boolean)
      .join(', ');
    if (rewritten) element.setAttribute('srcset', rewritten);
  }

  for (const anchor of document.querySelectorAll('a[href]')) {
    const href = anchor.getAttribute('href');
    if (!href) continue;
    try {
      anchor.setAttribute('href', new URL(href, finalUrl).href);
    } catch {
      anchor.removeAttribute('href');
    }
    anchor.setAttribute('target', '_blank');
    anchor.setAttribute('rel', 'noopener noreferrer');
  }

  const purifier = createDOMPurify(window);
  return purifier.sanitize(document.body.innerHTML, {
    USE_PROFILES: { html: true },
    ADD_ATTR: ['target', 'loading', 'referrerpolicy'],
  });
}

function hasNoarchive(document: Document): boolean {
  for (const meta of document.querySelectorAll('meta')) {
    const name = (meta.getAttribute('name') ?? '').toLowerCase();
    if (name !== 'robots' && name !== 'googlebot') continue;
    if ((meta.getAttribute('content') ?? '').toLowerCase().includes('noarchive')) {
      return true;
    }
  }
  return false;
}

function parsePage(
  html: string,
  finalUrl: URL,
  source: ExtractionSource,
): ExtractionResult {
  const dom = new JSDOM(html, {
    url: finalUrl.toString(),
    virtualConsole: quietVirtualConsole(),
  });
  const document = dom.window.document;
  const parsed = new Readability(document as unknown as Document).parse();
  if (!parsed?.content) throw new Error('Readability returned no content');

  const content = rewriteAndSanitize(
    parsed.content,
    finalUrl,
    dom.window as unknown as Parameters<typeof createDOMPurify>[0],
  );
  const textContent = (parsed.textContent ?? '').replace(/\s+/g, ' ').trim();

  const contentDom = new JSDOM(content);
  const contentDocument = contentDom.window.document;
  const paragraphs = contentDocument.querySelectorAll('p').length;
  const linkText = Array.from(contentDocument.querySelectorAll('a')).reduce(
    (total, anchor) => total + (anchor.textContent ?? '').length,
    0,
  );
  const linkDensity = textContent.length
    ? Math.min(1, linkText / textContent.length)
    : 1;
  const metrics: ExtractionMetrics = {
    textLength: textContent.length,
    paragraphs,
    linkDensity,
  };

  return {
    title: parsed.title ?? document.title ?? null,
    byline: parsed.byline ?? null,
    siteName: parsed.siteName ?? null,
    excerpt: parsed.excerpt ?? null,
    content,
    textContent,
    sourceUrl: finalUrl.toString(),
    source,
    noarchive: hasNoarchive(document),
    clean:
      metrics.textLength >= MIN_TEXT_LENGTH &&
      metrics.paragraphs >= MIN_PARAGRAPHS &&
      metrics.linkDensity <= MAX_LINK_DENSITY &&
      Boolean(parsed.title ?? document.title),
    metrics,
  };
}

function arxivHtmlCandidates(finalUrl: URL): string[] {
  if (!finalUrl.hostname.endsWith('arxiv.org')) return [];
  const match = /(?:abs|pdf|html)\/([^/]+?)(?:\.pdf)?$/.exec(finalUrl.pathname);
  const id = match?.[1]?.replace(/\.pdf$/i, '');
  if (!id) return [];

  return [`https://arxiv.org/html/${id}`, `https://ar5iv.labs.arxiv.org/html/${id}`]
    .filter((candidate) => candidate !== finalUrl.toString());
}

export async function extractArticle(rawUrl: string): Promise<ExtractionResult> {
  const initialUrl = assertAllowedUrl(rawUrl);

  // arXiv /abs/ pages only contain an abstract, and /pdf/ URLs are binary and
  // bust the body-size cap. Try an HTML rendering first so neither case is
  // mistaken for a failed extraction.
  let bestAlternate: ExtractionResult | null = null;
  for (const candidate of arxivHtmlCandidates(initialUrl)) {
    try {
      const alternatePage = await fetchHtml(assertAllowedUrl(candidate));
      const alternate = parsePage(
        alternatePage.html,
        alternatePage.finalUrl,
        candidate.includes('ar5iv') ? 'ar5iv' : 'arxiv_html',
      );
      if (alternate.clean && alternate.metrics.textLength > 1500) {
        return alternate;
      }
      if (
        !bestAlternate ||
        alternate.metrics.textLength > bestAlternate.metrics.textLength
      ) {
        bestAlternate = alternate;
      }
    } catch {
      // Try the next HTML host, then fall back to the original URL.
    }
  }

  const page = await fetchHtml(initialUrl);
  const original = parsePage(page.html, page.finalUrl, 'readability');
  if (bestAlternate) {
    const substantiallyBetter =
      bestAlternate.metrics.textLength > original.metrics.textLength * 2 &&
      bestAlternate.metrics.textLength > 1500;
    if (substantiallyBetter || (bestAlternate.clean && !original.clean)) {
      return bestAlternate;
    }
  }
  return original;
}
