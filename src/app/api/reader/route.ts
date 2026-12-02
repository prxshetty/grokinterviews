import { NextRequest, NextResponse } from 'next/server';

import { extractArticle, type ExtractionResult } from '@/lib/reader/extract';
import { resolveResource, ResourceLookupError } from '@/lib/reader/resolve';
import type { ReaderPayload } from '@/types/reader.types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 20;

const CACHE_TTL_MS = 30 * 60 * 1000;
const MAX_CACHE_ENTRIES = 100;

interface CacheEntry {
  result: ExtractionResult;
  expiresAt: number;
}

const cache = new Map<string, CacheEntry>();
const inflight = new Map<string, Promise<ExtractionResult>>();

function toPayload(result: ExtractionResult): ReaderPayload {
  return {
    title: result.title,
    byline: result.byline,
    siteName: result.siteName,
    excerpt: result.excerpt,
    content: result.content,
    textContent: result.textContent,
    sourceUrl: result.sourceUrl,
    source: result.source,
    clean: result.clean,
    noarchive: result.noarchive,
    metrics: result.metrics,
  };
}

function readCache(url: string): ExtractionResult | null {
  const entry = cache.get(url);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    cache.delete(url);
    return null;
  }
  return entry.result;
}

function writeCache(url: string, result: ExtractionResult): void {
  // noarchive pages must not be retained.
  if (result.noarchive) return;

  cache.set(url, { result, expiresAt: Date.now() + CACHE_TTL_MS });
  while (cache.size > MAX_CACHE_ENTRIES) {
    const oldest = cache.keys().next().value;
    if (oldest === undefined) break;
    cache.delete(oldest);
  }
}

async function extractShared(url: string): Promise<ExtractionResult> {
  const cached = readCache(url);
  if (cached) return cached;

  const pending = inflight.get(url);
  if (pending) return pending;

  const request = extractArticle(url)
    .then((result) => {
      writeCache(url, result);
      return result;
    })
    .finally(() => {
      inflight.delete(url);
    });

  inflight.set(url, request);
  return request;
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const params = new URL(request.url).searchParams;
  const questionId = Number(params.get('q'));
  const resourceId = Number(params.get('r'));

  if (
    !params.has('q') ||
    !params.has('r') ||
    !Number.isInteger(questionId) ||
    !Number.isInteger(resourceId)
  ) {
    return NextResponse.json(
      { error: 'q and r are required' },
      { status: 400 },
    );
  }

  try {
    const resource = await resolveResource(questionId, resourceId);
    if (resource.type !== 'website' || !resource.url) {
      return NextResponse.json(
        { error: 'Reader view is only available for website resources' },
        { status: 422 },
      );
    }

    const result = await extractShared(resource.url);
    return NextResponse.json(toPayload(result), {
      headers: {
        'Cache-Control': 'private, max-age=300',
      },
    });
  } catch (error) {
    if (error instanceof ResourceLookupError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    console.error('Reader extraction failed:', error);
    return NextResponse.json(
      { error: 'Unable to build reader view' },
      { status: 502 },
    );
  }
}
