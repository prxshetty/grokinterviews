/**
 * Small, bounded HTTP client for article extraction.
 *
 * DNS is resolved once and the connection is pinned to a validated IP (see
 * ssrf.ts), redirects are followed manually with re-validation on every hop,
 * and the response body is capped while streaming.
 */

import type { IncomingHttpHeaders } from 'node:http';
import http from 'node:http';
import https from 'node:https';
import type { Readable } from 'node:stream';
import {
  createBrotliDecompress,
  createGunzip,
  createInflate,
} from 'node:zlib';

import { assertAllowedUrl, createPinnedAgent, resolvePublicIps } from './ssrf';

const MAX_BYTES = 2 * 1024 * 1024;
const TIMEOUT_MS = 8000;
const MAX_REDIRECTS = 5;
const USER_AGENT =
  'Mozilla/5.0 (compatible; GrokInterviewsReader/1.0; +https://grokinterviews.com)';

interface RawResponse {
  status: number;
  headers: IncomingHttpHeaders;
  body: Buffer;
}

function decodeHtml(body: Buffer, contentType: string): string {
  const charset = /charset\s*=\s*"?([a-z0-9_-]+)"?/i.exec(contentType)?.[1];
  try {
    return new TextDecoder(charset ?? 'utf-8').decode(body);
  } catch {
    return new TextDecoder('utf-8').decode(body);
  }
}

function requestOnce(url: URL, agent: http.Agent | https.Agent): Promise<RawResponse> {
  return new Promise((resolve, reject) => {
    const client = url.protocol === 'https:' ? https : http;
    const request = client.get(
      url,
      {
        agent,
        maxHeaderSize: 64 * 1024,
        headers: {
          'User-Agent': USER_AGENT,
          Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.5',
          'Accept-Encoding': 'gzip, deflate, br',
        },
      },
      (response) => {
        const encoding = String(response.headers['content-encoding'] ?? '')
          .toLowerCase();
        let stream: Readable = response;
        if (encoding.includes('gzip')) {
          stream = response.pipe(createGunzip());
        } else if (encoding.includes('deflate')) {
          stream = response.pipe(createInflate());
        } else if (encoding.includes('br')) {
          stream = response.pipe(createBrotliDecompress());
        }

        const chunks: Buffer[] = [];
        let size = 0;
        stream.on('data', (chunk: Buffer) => {
          size += chunk.length;
          if (size > MAX_BYTES) {
            request.destroy(new Error('Response exceeded 2 MB limit'));
            return;
          }
          chunks.push(chunk);
        });
        stream.on('error', reject);
        stream.on('end', () => {
          resolve({
            status: response.statusCode ?? 0,
            headers: response.headers,
            body: Buffer.concat(chunks),
          });
        });
      },
    );

    request.setTimeout(TIMEOUT_MS, () => {
      request.destroy(new Error('Fetch timed out'));
    });
    request.on('error', reject);
  });
}

export async function fetchHtml(
  initialUrl: URL,
): Promise<{ html: string; finalUrl: URL }> {
  let current = assertAllowedUrl(initialUrl.toString());

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const addresses = await resolvePublicIps(current.hostname);
    const address = addresses[0];
    if (!address) throw new Error(`No DNS answer for ${current.hostname}`);

    const agent = createPinnedAgent(current.protocol, address);
    try {
      const response = await requestOnce(current, agent);

      if (
        response.status >= 300 &&
        response.status < 400 &&
        response.headers.location
      ) {
        current = assertAllowedUrl(
          new URL(response.headers.location, current).toString(),
        );
        continue;
      }
      if (response.status < 200 || response.status >= 300) {
        throw new Error(`HTTP ${response.status} from ${current.hostname}`);
      }

      const contentType = String(response.headers['content-type'] ?? '');
      if (contentType && !/html|text\//i.test(contentType)) {
        throw new Error(`Unsupported content type: ${contentType}`);
      }
      return {
        html: decodeHtml(response.body, contentType),
        finalUrl: current,
      };
    } finally {
      agent.destroy();
    }
  }

  throw new Error('Too many redirects');
}
