'use client';

import { useEffect, useState } from 'react';

import type { Resource } from '@/types/resources.types';
import type { ReaderPayload } from '@/types/reader.types';

interface WebsiteReaderState {
  result: ReaderPayload | null;
  loading: boolean;
  error: string | null;
}

async function readError(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { error?: unknown };
    if (typeof body.error === 'string') return body.error;
  } catch {
    // Fall through to a generic message.
  }
  return `Reader request failed (${response.status})`;
}

/**
 * Loads the extracted article for a website resource through the closed-proxy
 * reader route. Only question/resource IDs are sent; the URL never leaves the
 * server.
 */
export function useWebsiteReader(resource: Resource | null): WebsiteReaderState {
  const [state, setState] = useState<WebsiteReaderState>({
    result: null,
    loading: false,
    error: null,
  });

  const resourceId = resource?.id ?? null;
  const questionId = resource?.question_id ?? null;
  const isWebsite = resource?.type === 'website';

  useEffect(() => {
    if (!isWebsite || resourceId === null || questionId === null) {
      setState({ result: null, loading: false, error: null });
      return;
    }

    let active = true;
    const controller = new AbortController();
    setState({ result: null, loading: true, error: null });

    fetch(`/api/reader?q=${questionId}&r=${resourceId}`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error(await readError(response));
        return (await response.json()) as ReaderPayload;
      })
      .then((result) => {
        if (active) setState({ result, loading: false, error: null });
      })
      .catch((error: unknown) => {
        if (!active || (error instanceof DOMException && error.name === 'AbortError')) {
          return;
        }
        setState({
          result: null,
          loading: false,
          error: error instanceof Error ? error.message : 'Reader request failed',
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [isWebsite, questionId, resourceId]);

  return state;
}
