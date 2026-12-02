/**
 * Resolve a (questionId, resourceId) pair to a resource URL from our own R2
 * export. The reader API never accepts a URL from the client.
 */

import type { Resource } from '@/types/resources.types';

const R2_BASE = process.env.NEXT_PUBLIC_R2_PUBLIC_URL;
const FILE_TTL_MS = 5 * 60 * 1000;
const MAX_CACHED_FILES = 40;

interface FileEntry {
  rows: Resource[];
  expiresAt: number;
}

const files = new Map<number, FileEntry>();

export class ResourceLookupError extends Error {
  readonly status: number;

  constructor(message: string, status = 404) {
    super(message);
    this.name = 'ResourceLookupError';
    this.status = status;
  }
}

function evictExpired(now: number): void {
  for (const [questionId, entry] of files) {
    if (entry.expiresAt <= now) files.delete(questionId);
  }
}

async function questionFile(questionId: number): Promise<Resource[]> {
  const now = Date.now();
  const cached = files.get(questionId);
  if (cached && cached.expiresAt > now) return cached.rows;

  if (!R2_BASE) {
    throw new ResourceLookupError('Storage configuration missing', 503);
  }

  const response = await fetch(`${R2_BASE}/resources/q-${questionId}.json`);
  if (!response.ok) {
    throw new ResourceLookupError(
      response.status === 404 ? 'Resources not found' : 'Failed to load resources',
      response.status === 404 ? 404 : 502,
    );
  }

  const rows = (await response.json()) as Resource[];
  if (!Array.isArray(rows)) {
    throw new ResourceLookupError('Unexpected resource payload', 502);
  }

  evictExpired(now);
  files.set(questionId, { rows, expiresAt: now + FILE_TTL_MS });
  while (files.size > MAX_CACHED_FILES) {
    const oldest = files.keys().next().value;
    if (oldest === undefined) break;
    files.delete(oldest);
  }

  return rows;
}

export async function resolveResource(
  questionId: number,
  resourceId: number,
): Promise<Resource> {
  if (!Number.isInteger(questionId) || !Number.isInteger(resourceId)) {
    throw new ResourceLookupError('Invalid resource identifiers', 400);
  }
  if (questionId <= 0 || resourceId <= 0) {
    throw new ResourceLookupError('Invalid resource identifiers', 400);
  }

  const rows = await questionFile(questionId);
  const resource = rows.find((row) => row.id === resourceId);
  if (!resource || resource.question_id !== questionId) {
    throw new ResourceLookupError('Resource not found', 404);
  }
  if (!resource.url || !/^https?:\/\//i.test(resource.url)) {
    throw new ResourceLookupError('Resource has no readable URL', 422);
  }

  return resource;
}
