/**
 * SSRF defenses for the reader fetcher.
 *
 * This module is shared by the (future) closed-proxy API route and the spike
 * script. The route only ever fetches URLs resolved from our own R2 resource
 * files; these checks are defense in depth.
 */

import { lookup as dnsLookup } from 'node:dns/promises';
import http from 'node:http';
import https from 'node:https';
import { isIP } from 'node:net';

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'metadata',
  'metadata.google.internal',
  'instance-data',
]);

const BLOCKED_SUFFIXES = ['.localhost', '.local', '.internal'];

function normalizeHostname(hostname: string): string {
  return hostname
    .toLowerCase()
    .replace(/^\[/, '')
    .replace(/\]$/, '')
    .replace(/\.$/, '');
}

function ipv4ToInt(ip: string): number {
  return ip.split('.').reduce((acc, octet) => (acc << 8) + Number(octet), 0) >>> 0;
}

function blockedIpv4(ip: string): boolean {
  const value = ipv4ToInt(ip);
  const inRange = (base: string, bits: number) => {
    const mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0;
    return (value & mask) === (ipv4ToInt(base) & mask);
  };

  return (
    inRange('0.0.0.0', 8) || // "this network"
    inRange('10.0.0.0', 8) ||
    inRange('100.64.0.0', 10) || // carrier-grade NAT
    inRange('127.0.0.0', 8) ||
    inRange('169.254.0.0', 16) || // link-local / cloud metadata
    inRange('172.16.0.0', 12) ||
    inRange('192.0.0.0', 24) ||
    inRange('192.0.2.0', 24) || // documentation
    inRange('192.168.0.0', 16) ||
    inRange('198.18.0.0', 15) ||
    inRange('198.51.100.0', 24) || // documentation
    inRange('203.0.113.0', 24) || // documentation
    inRange('224.0.0.0', 4) || // multicast
    inRange('240.0.0.0', 4) // reserved
  );
}

function blockedIpv6(ip: string): boolean {
  const value = ip.toLowerCase();

  // IPv4-mapped addresses carry an embedded v4 address.
  const mapped = value.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped?.[1]) return blockedIpv4(mapped[1]);

  return (
    value === '::' ||
    value === '::1' ||
    value.startsWith('fc') || // unique local fc00::/7
    value.startsWith('fd') ||
    value.startsWith('fe8') || // link-local fe80::/10
    value.startsWith('fe9') ||
    value.startsWith('fea') ||
    value.startsWith('feb') ||
    value.startsWith('2001:db8') // documentation
  );
}

export function isBlockedAddress(address: string): boolean {
  const family = isIP(address.replace(/^\[|\]$/g, ''));
  if (family === 4) return blockedIpv4(address);
  if (family === 6) return blockedIpv6(address);
  return true; // Fail closed on anything we cannot parse.
}

/** Parse and validate a URL; throw on anything that should not be fetched. */
export function assertAllowedUrl(raw: string): URL {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error('Invalid URL');
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error(`Unsupported protocol: ${url.protocol}`);
  }
  if (url.username || url.password) {
    throw new Error('URL credentials are not allowed');
  }
  if (url.port && url.port !== (url.protocol === 'https:' ? '443' : '80')) {
    throw new Error(`Unsupported port: ${url.port}`);
  }

  const host = normalizeHostname(url.hostname);
  if (!host) throw new Error('Missing hostname');
  if (
    BLOCKED_HOSTNAMES.has(host) ||
    BLOCKED_SUFFIXES.some((suffix) => host.endsWith(suffix))
  ) {
    throw new Error(`Blocked hostname: ${host}`);
  }
  if (isIP(host) && isBlockedAddress(host)) {
    throw new Error(`Blocked IP literal: ${host}`);
  }

  url.hostname = host;
  return url;
}

/**
 * Resolve DNS once and fail if any answer is private. The caller then pins the
 * connection to one of these answers so fetch() cannot re-resolve to an
 * internal address (DNS rebinding).
 */
export async function resolvePublicIps(hostname: string): Promise<string[]> {
  const host = normalizeHostname(hostname);
  if (isIP(host)) {
    if (isBlockedAddress(host)) throw new Error(`Blocked IP literal: ${host}`);
    return [host];
  }

  const answers = await dnsLookup(host, { all: true, verbatim: true });
  if (answers.length === 0) throw new Error(`No DNS answers for ${host}`);
  const blocked = answers.find((answer) => isBlockedAddress(answer.address));
  if (blocked) throw new Error(`DNS returned blocked address for ${host}`);

  return answers.map((answer) => answer.address);
}

interface PinnedLookupOptions {
  all?: boolean;
}

type PinnedLookupCallback = (
  error: Error | null,
  addressOrEntries?: string | Array<{ address: string; family: number }>,
  family?: number,
) => void;

/** Agent whose connections go to a pre-validated IP, not a second DNS lookup. */
export function createPinnedAgent(protocol: string, address: string): http.Agent | https.Agent {
  const family = isIP(address);
  const lookup = (
    _hostname: string,
    options: PinnedLookupOptions,
    callback: PinnedLookupCallback,
  ): void => {
    // Node asks for either a single address or a list, depending on the
    // socket's autoSelectFamily setting.
    if (options.all) {
      callback(null, [{ address, family }]);
    } else {
      callback(null, address, family);
    }
  };

  return protocol === 'https:'
    ? new https.Agent({ lookup } as https.AgentOptions)
    : new http.Agent({ lookup } as http.AgentOptions);
}
