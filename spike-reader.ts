/**
 * Reader extraction spike (no UI, no database writes).
 *
 * Samples real website/paper resources from the R2 export, resolves each one
 * the way the closed-proxy API route will (?q + ?r -> R2 lookup), runs the
 * production extraction path, and reports the clean-extraction rate.
 *
 * Run: NEXT_PUBLIC_R2_PUBLIC_URL=https://... npx tsx spike-reader.ts
 */

import fs from 'node:fs';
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
if (!r2Base) {
  throw new Error('Set NEXT_PUBLIC_R2_PUBLIC_URL (or add .env.local)');
}

const SAMPLE = Number(process.env.SPIKE_SAMPLE ?? 30);
const QUESTION_FILES = Number(process.env.SPIKE_QUESTION_FILES ?? 60);
const PAPERS = Number(process.env.SPIKE_PAPERS ?? 0);
const SEED = 42;

interface Candidate {
  url: string;
  questionId: number;
  resourceId: number;
  type: string;
  host: string;
}

interface Outcome {
  candidate: Candidate;
  result: ExtractionResult | null;
  error: string | null;
  durationMs: number;
}

function mulberry32(seed: number): () => number {
  let value = seed;
  return () => {
    value |= 0;
    value = (value + 0x6d2b79f5) | 0;
    let t = Math.imul(value ^ (value >>> 15), 1 | value);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const questionFileCache = new Map<number, Array<Record<string, unknown>>>();

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    headers: { 'User-Agent': 'GrokInterviewsReaderSpike/1.0' },
  });
  if (!response.ok) throw new Error(`${response.status} fetching ${url}`);
  return (await response.json()) as T;
}

async function questionFile(questionId: number) {
  const cached = questionFileCache.get(questionId);
  if (cached) return cached;
  const rows = await getJson<Array<Record<string, unknown>>>(
    `${r2Base}/resources/q-${questionId}.json`,
  );
  questionFileCache.set(questionId, rows);
  return rows;
}

/** Mirrors the intended closed proxy: IDs in, URL out of our own R2 file. */
async function resolveResourceUrl(
  questionId: number,
  resourceId: number,
): Promise<string> {
  const rows = await questionFile(questionId);
  const row = rows.find((entry) => entry.id === resourceId);
  if (!row) throw new Error(`Resource ${resourceId} not in q-${questionId}`);
  if (row.question_id !== questionId) {
    throw new Error(`Resource ${resourceId} belongs to another question`);
  }
  if (typeof row.url !== 'string' || !row.url) {
    throw new Error(`Resource ${resourceId} has no URL`);
  }
  return row.url;
}

function selectCandidates(
  all: Candidate[],
  count: number,
  paperCount: number,
): Candidate[] {
  const selected: Candidate[] = [];
  const seen = new Set<string>();

  const pick = (type: 'paper' | 'website', limit: number) => {
    const byHost = new Map<string, Candidate[]>();
    for (const candidate of all) {
      if (candidate.type !== type) continue;
      const list = byHost.get(candidate.host) ?? [];
      list.push(candidate);
      byHost.set(candidate.host, list);
    }
    const hosts = Array.from(byHost.entries()).sort(
      (a, b) => b[1].length - a[1].length,
    );
    let picked = 0;
    for (let round = 0; picked < limit; round++) {
      let added = false;
      for (const [, list] of hosts) {
        const candidate = list[round];
        if (!candidate || seen.has(candidate.url)) continue;
        selected.push(candidate);
        seen.add(candidate.url);
        picked += 1;
        added = true;
        if (picked >= limit) break;
      }
      if (!added) break;
    }
  };

  if (paperCount > 0) {
    pick('paper', Math.min(paperCount, count));
    pick('website', count - selected.length);
    return selected.slice(0, count);
  }

  // Default: round-robin across all hosts, with a few arXiv papers guaranteed.
  const byHost = new Map<string, Candidate[]>();
  for (const candidate of all) {
    const list = byHost.get(candidate.host) ?? [];
    list.push(candidate);
    byHost.set(candidate.host, list);
  }
  const hosts = Array.from(byHost.entries()).sort(
    (a, b) => b[1].length - a[1].length,
  );
  for (const candidate of (byHost.get('arxiv.org') ?? []).slice(0, 3)) {
    selected.push(candidate);
    seen.add(candidate.url);
  }
  for (let round = 0; selected.length < count; round++) {
    let added = false;
    for (const [, list] of hosts) {
      const candidate = list[round];
      if (!candidate || seen.has(candidate.url)) continue;
      selected.push(candidate);
      seen.add(candidate.url);
      added = true;
      if (selected.length >= count) break;
    }
    if (!added) break;
  }
  return selected.slice(0, count);
}

function percentile(values: number[], fraction: number): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * fraction))] ?? 0;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

async function main(): Promise<void> {
  const index = await getJson<{ questionIds: number[] }>(
    `${r2Base}/resources/index.json`,
  );
  const random = mulberry32(SEED);
  const questionIds = [...index.questionIds]
    .sort(() => random() - 0.5)
    .slice(0, QUESTION_FILES);

  const candidates: Candidate[] = [];
  const seenUrls = new Set<string>();
  for (const questionId of questionIds) {
    let rows: Array<Record<string, unknown>>;
    try {
      rows = await questionFile(questionId);
    } catch {
      continue;
    }
    for (const row of rows) {
      if (row.type !== 'website' && row.type !== 'paper') continue;
      if (typeof row.url !== 'string' || !/^https?:\/\//i.test(row.url)) continue;
      if (seenUrls.has(row.url)) continue;
      seenUrls.add(row.url);
      candidates.push({
        url: row.url,
        questionId,
        resourceId: Number(row.id),
        type: String(row.type),
        host: new URL(row.url).hostname.replace(/^www\./, ''),
      });
    }
  }

  const selected = selectCandidates(candidates, SAMPLE, PAPERS);
  console.log(
    `question files sampled: ${questionIds.length}, candidate URLs: ${candidates.length}, testing: ${selected.length}\n`,
  );

  const outcomes: Outcome[] = [];
  for (let i = 0; i < selected.length; i++) {
    const candidate = selected[i]!;
    const started = Date.now();
    let result: ExtractionResult | null = null;
    let error: string | null = null;
    try {
      const url = await resolveResourceUrl(
        candidate.questionId,
        candidate.resourceId,
      );
      result = await extractArticle(url);
    } catch (caught) {
      error = errorMessage(caught);
    }
    const durationMs = Date.now() - started;
    outcomes.push({ candidate, result, error, durationMs });
    const label = result
      ? `${result.clean ? 'CLEAN' : 'LOW  '} ${result.metrics.textLength} chars, ${result.metrics.paragraphs} p, linkDensity ${result.metrics.linkDensity.toFixed(2)}, ${result.source}`
      : `FAIL  ${error}`;
    console.log(
      `${String(i + 1).padStart(2)}. [${candidate.host}] ${label} (${durationMs} ms)`,
    );
    await new Promise((resolve) => setTimeout(resolve, 250));
  }

  const successes = outcomes.filter((outcome) => outcome.result !== null);
  const clean = successes.filter((outcome) => outcome.result?.clean);
  const durations = outcomes.map((outcome) => outcome.durationMs);
  const average = durations.length
    ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length)
    : 0;

  console.log('\n=== SUMMARY ===');
  console.log(`total: ${outcomes.length}`);
  console.log(
    `clean: ${clean.length} (${Math.round((clean.length / outcomes.length) * 100)}%)`,
  );
  console.log(
    `low confidence: ${successes.length - clean.length}, fetch/parse errors: ${outcomes.length - successes.length}`,
  );
  console.log(
    `duration avg ${average} ms, p95 ${percentile(durations, 0.95)} ms`,
  );

  for (const type of ['website', 'paper']) {
    const group = outcomes.filter((outcome) => outcome.candidate.type === type);
    const groupClean = group.filter((outcome) => outcome.result?.clean).length;
    console.log(
      `${type}: ${groupClean}/${group.length} clean`,
    );
  }

  const hostStats = new Map<string, { total: number; clean: number }>();
  for (const outcome of outcomes) {
    const stats = hostStats.get(outcome.candidate.host) ?? { total: 0, clean: 0 };
    stats.total += 1;
    if (outcome.result?.clean) stats.clean += 1;
    hostStats.set(outcome.candidate.host, stats);
  }
  console.log('\nby host:');
  for (const [host, stats] of Array.from(hostStats.entries()).sort(
    (a, b) => b[1].total - a[1].total,
  )) {
    console.log(`  ${host.padEnd(30)} ${stats.clean}/${stats.total}`);
  }

  const failures = outcomes.filter(
    (outcome) => !outcome.result?.clean,
  );
  if (failures.length > 0) {
    console.log('\nnot clean (' + failures.length + '):');
    for (const outcome of failures.slice(0, 15)) {
      const reason = outcome.error ??
        `${outcome.result?.metrics.textLength ?? 0} chars, ${outcome.result?.metrics.paragraphs ?? 0} p, density ${outcome.result?.metrics.linkDensity.toFixed(2) ?? 'n/a'}`;
      console.log(`  ${outcome.candidate.url} -> ${reason}`);
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
