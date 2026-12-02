/**
 * Throwaway test harness for the reader spike.
 *
 * Closed proxy: the browser supplies only ?q=<questionId>&r=<resourceId>.
 * The URL is resolved from our own R2 file server-side; arbitrary URLs are
 * never accepted. Run: npx tsx spike-server.ts
 */

import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

import { extractArticle, type ExtractionResult } from './src/lib/reader/extract';

const envPath = path.join(process.cwd(), '.env.local');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const match = /^([A-Za-z0-9_]+)=(.*)$/.exec(line.trim());
    if (match?.[1] && match[2] && !process.env[match[1]]) {
      process.env[match[1]] = match[2].replace(/^"|"$/g, '');
    }
  }
}
const r2Base = process.env.NEXT_PUBLIC_R2_PUBLIC_URL;
if (!r2Base) throw new Error('Set NEXT_PUBLIC_R2_PUBLIC_URL');

const fileCache = new Map<number, Array<Record<string, unknown>>>();

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} fetching ${url}`);
  return (await response.json()) as T;
}

async function questionFile(questionId: number) {
  const cached = fileCache.get(questionId);
  if (cached) return cached;
  const rows = await getJson<Array<Record<string, unknown>>>(
    `${r2Base}/resources/q-${questionId}.json`,
  );
  fileCache.set(questionId, rows);
  return rows;
}

async function resolveResourceUrl(questionId: number, resourceId: number) {
  const rows = await questionFile(questionId);
  const row = rows.find((entry) => entry.id === resourceId);
  if (!row) throw new Error(`Resource ${resourceId} not in q-${questionId}`);
  if (row.question_id !== questionId) {
    throw new Error(`Resource ${resourceId} belongs to another question`);
  }
  if (typeof row.url !== 'string') throw new Error('Resource has no URL');
  return row.url;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] ?? char,
  );
}

function sendJson(res: http.ServerResponse, status: number, data: unknown) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data, null, 2));
}

function summarize(result: ExtractionResult) {
  return {
    title: result.title,
    byline: result.byline,
    siteName: result.siteName,
    sourceUrl: result.sourceUrl,
    source: result.source,
    clean: result.clean,
    noarchive: result.noarchive,
    metrics: result.metrics,
    textPreview: result.textContent.slice(0, 500),
  };
}

const server = http.createServer(async (req, res) => {
  const requestUrl = new URL(req.url ?? '/', 'http://localhost');
  try {
    if (requestUrl.pathname === '/sample') {
      const index = await getJson<{ questionIds: number[] }>(
        `${r2Base}/resources/index.json`,
      );
      const samples = [];
      for (const questionId of index.questionIds.slice(0, 3)) {
        const rows = await questionFile(questionId);
        for (const row of rows.filter(
          (entry) => entry.type === 'website' || entry.type === 'paper',
        ).slice(0, 4)) {
          samples.push({
            q: questionId,
            r: row.id,
            type: row.type,
            title: row.title,
            url: row.url,
          });
        }
      }
      sendJson(res, 200, samples);
      return;
    }

    const q = Number(requestUrl.searchParams.get('q'));
    const r = Number(requestUrl.searchParams.get('r'));
    if (!Number.isInteger(q) || !Number.isInteger(r)) {
      if (requestUrl.pathname === '/extract') {
        sendJson(res, 400, { error: 'q and r are required' });
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`<!doctype html><meta charset="utf-8"><title>Reader spike</title>
        <h1>Reader extraction spike</h1>
        <p>Closed proxy: pass a question ID and resource ID from <a href="/sample">/sample</a>.</p>
        <form action="/read"><input name="q" placeholder="question id"><input name="r" placeholder="resource id"><button>Read</button></form>
        <p>JSON: <code>/extract?q=...&amp;r=...&amp;full=1</code></p>`);
      return;
    }

    const resourceUrl = await resolveResourceUrl(q, r);
    const result = await extractArticle(resourceUrl);

    if (requestUrl.pathname === '/extract') {
      sendJson(res, 200, {
        ...summarize(result),
        ...(requestUrl.searchParams.has('full') ? { content: result.content } : {}),
      });
      return;
    }

    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(`<!doctype html><meta charset="utf-8"><title>${escapeHtml(result.title ?? 'Reader spike')}</title>
      <style>
        body { max-width: 46rem; margin: 3rem auto; padding: 0 1.5rem; font: 18px/1.7 system-ui, sans-serif; color: #1a1a1a; }
        h1 { line-height: 1.2; } .byline { color: #666; }
        .warn { background: #fff4d6; padding: .75rem 1rem; border-radius: .5rem; }
        img { max-width: 100%; } a { color: #1456b8; }
      </style>
      <p><a href="/">← spike</a> · <a href="${escapeHtml(result.sourceUrl)}" target="_blank" rel="noopener noreferrer">Open original ↗</a></p>
      ${result.clean ? '' : '<p class="warn">Low-confidence extraction — the original page is linked above.</p>'}
      <h1>${escapeHtml(result.title ?? 'Untitled')}</h1>
      ${result.byline ? `<p class="byline">${escapeHtml(result.byline)}</p>` : ''}
      <p class="byline">Source: ${escapeHtml(result.siteName ?? new URL(result.sourceUrl).hostname)} · ${escapeHtml(result.source)} · ${result.metrics.textLength} chars · ${result.metrics.paragraphs} paragraphs</p>
      <article>${result.content}</article>`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (requestUrl.pathname === '/extract') sendJson(res, 500, { error: message });
    else {
      res.writeHead(500, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`<h1>Extraction failed</h1><pre>${escapeHtml(message)}</pre><a href="/">Back</a>`);
    }
  }
});

server.listen(3201, '127.0.0.1', () => {
  console.log('Reader spike harness: http://127.0.0.1:3201');
  console.log('Sample resource IDs: http://127.0.0.1:3201/sample');
});
