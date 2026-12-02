import { generateSystemPrompt, type LibrarySpec } from '@openuidev/lang-core';
import answerLibrarySpec from './openui-answer-library.spec.json';

export type AnswerDepth = 'brief' | 'standard' | 'comprehensive';

const PLAIN_SYSTEM_PROMPT =
  'You are a helpful AI assistant specialized in providing clear, accurate answers to technical interview questions. Always respond in well-formatted Markdown.';

const VISUAL_PREAMBLE = `You are a helpful AI assistant specialized in providing clear, accurate answers to technical interview questions. Write the explanation in well-formatted Markdown.

This is a knowledge answer, not a UI editing task. When a concept benefits from a visual, include a fenced \`openui-lang\` block between Markdown paragraphs, for example:

\`\`\`openui-lang
root = AnswerVisual([points])
points = KeyPoints("Key idea", ["First point", "Second point"])
\`\`\`

Each block is a complete, self-contained program whose FIRST line is \`root = AnswerVisual([...])\`. Explain the concept in the surrounding Markdown prose too: the visual supports the answer, it does not replace it.`;

const VISUAL_ADDITIONAL_RULES = [
  'Include a fenced openui-lang visual whenever one clarifies the answer. The components listed in Component Signatures are the only ones you may use. Ignore generic suggestions about charts or forms; there are no chart or form components in this library.',
  'Every fenced program must start with `root = AnswerVisual([...])`. Define child statements as separate lines and reference every name you define.',
  'Include as many visual blocks as the explanation genuinely needs, placing each one immediately after the prose step it illustrates. Never repeat the same visual twice.',
  'Use only components listed in Component Signatures. Never invent component names. Do not use Query(), Mutation(), @functions, actions, or $variables.',
  'Keep every string value to a short phrase of about 12 words or fewer. No Markdown, no newlines, and no code fences inside string values. Escape inner double quotes.',
  'Never write openui-lang statements or `root =` outside a fenced block. Prose outside fences must remain Markdown.',
];

const VISUAL_EXAMPLES = [
  'root = AnswerVisual([points])\npoints = KeyPoints("Key idea", ["Indexes trade write speed for read speed", "Hash indexes support equality checks only"])',
  'root = AnswerVisual([flow])\nclient = FlowStep("Client", "Sends the request to the gateway")\napi = FlowStep("API", "Validates input and reads the cache")\nflow = FlowSteps("Request path", [client, api])',
  'root = AnswerVisual([compare])\nsql = CompareColumn("SQL", ["Fixed schema", "Strong joins"])\nnosql = CompareColumn("NoSQL", ["Flexible schema", "Horizontal scaling"])\ncompare = CompareGrid("Storage options", [sql, nosql])',
];

let cachedVisualPrompt: string | null = null;

function getVisualSystemPrompt(): string {
  if (!cachedVisualPrompt) {
    cachedVisualPrompt = generateSystemPrompt({
      library: answerLibrarySpec as LibrarySpec,
      promptOptions: {
        preamble: VISUAL_PREAMBLE,
        examples: VISUAL_EXAMPLES,
        additionalRules: VISUAL_ADDITIONAL_RULES,
      },
    });
  }
  return cachedVisualPrompt;
}

/** Comprehensive answers get the visual system prompt; other depths stay prose-only. */
export function getAnswerSystemPrompt(depth: AnswerDepth): string {
  return depth === 'comprehensive' ? getVisualSystemPrompt() : PLAIN_SYSTEM_PROMPT;
}
