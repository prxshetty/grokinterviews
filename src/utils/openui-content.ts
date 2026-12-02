export type AnswerSegment =
  | { type: 'markdown'; content: string }
  | { type: 'ui'; content: string; isComplete: boolean };

const OPEN_FENCE_SOURCE = '```(?:openui-lang|openui)[ \\t]*\\r?\\n';
const CLOSE_FENCE = '```';

/**
 * Splits a streamed answer into Markdown prose and fenced OpenUI programs.
 * An unterminated fence is returned as an incomplete UI segment so the
 * renderer can show the structure while it is still arriving.
 */
export function splitAnswerContent(text: string): AnswerSegment[] {
  const segments: AnswerSegment[] = [];
  const openFence = new RegExp(OPEN_FENCE_SOURCE, 'g');
  let cursor = 0;

  while (cursor < text.length) {
    openFence.lastIndex = cursor;
    const match = openFence.exec(text);

    if (!match) {
      segments.push({ type: 'markdown', content: text.slice(cursor) });
      break;
    }

    if (match.index > cursor) {
      segments.push({ type: 'markdown', content: text.slice(cursor, match.index) });
    }

    const codeStart = match.index + match[0].length;
    const closeIndex = text.indexOf(CLOSE_FENCE, codeStart);

    if (closeIndex === -1) {
      segments.push({ type: 'ui', content: text.slice(codeStart), isComplete: false });
      break;
    }

    segments.push({ type: 'ui', content: text.slice(codeStart, closeIndex), isComplete: true });
    cursor = closeIndex + CLOSE_FENCE.length;
  }

  return segments;
}

/** Removes generated UI programs so copying an answer yields only prose. */
export function stripOpenUiBlocks(text: string): string {
  const openFence = new RegExp(OPEN_FENCE_SOURCE, 'g');
  let result = '';
  let cursor = 0;

  while (cursor < text.length) {
    openFence.lastIndex = cursor;
    const match = openFence.exec(text);

    if (!match) {
      result += text.slice(cursor);
      break;
    }

    result += text.slice(cursor, match.index);
    const codeStart = match.index + match[0].length;
    const closeIndex = text.indexOf(CLOSE_FENCE, codeStart);

    if (closeIndex === -1) break;

    cursor = closeIndex + CLOSE_FENCE.length;
  }

  return result.trim();
}
