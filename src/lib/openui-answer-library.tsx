import { createLibrary, defineComponent } from '@openuidev/react-lang';
import { z } from 'zod/v4';
import { Check } from 'lucide-react';

/**
 * Components the model may use for visual interview answers. Each one is a
 * normal React component styled with the workspace paper design system, so
 * generated visuals cannot emit arbitrary HTML or foreign styles.
 */

const headingClass =
  'mb-2 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-paper-muted';
const panelClass = 'rounded-control border border-paper-line bg-paper-panel p-3';
const bodyClass = 'text-[11px] leading-relaxed text-paper-ink';
const mutedClass = 'text-[11px] leading-relaxed text-paper-muted';

const FlowStep = defineComponent({
  name: 'FlowStep',
  description: 'One step in a process. Keep label and detail to short phrases.',
  props: z.object({
    label: z.string(),
    detail: z.string(),
  }),
  component: ({ props }) => (
    <li className="relative pl-6 pb-3 last:pb-0">
      <span className="absolute left-0 top-1 h-2 w-2 rounded-full border border-paper-accent bg-paper-sheet" />
      <div className={`${bodyClass} font-semibold`}>{props.label}</div>
      <div className={mutedClass}>{props.detail}</div>
    </li>
  ),
});

const FlowSteps = defineComponent({
  name: 'FlowSteps',
  description: 'Ordered sequence of steps, such as a request lifecycle or algorithm phases.',
  props: z.object({
    title: z.string(),
    steps: z.array(FlowStep.ref),
  }),
  component: ({ props, renderNode }) => (
    <section className={panelClass}>
      <h4 className={headingClass}>{props.title}</h4>
      <ol className="relative before:absolute before:left-[3px] before:top-2 before:h-[calc(100%-1rem)] before:w-px before:bg-paper-line">
        {renderNode(props.steps)}
      </ol>
    </section>
  ),
});

const CompareColumn = defineComponent({
  name: 'CompareColumn',
  description: 'One option in a comparison, with a short list of points for that option.',
  props: z.object({
    heading: z.string(),
    items: z.array(z.string()),
  }),
  component: ({ props }) => (
    <div className="rounded-control border border-paper-line bg-paper-sheet p-3">
      <div className={`${bodyClass} mb-2 font-semibold`}>{props.heading}</div>
      <ul className="space-y-1">
        {props.items.map((item, i) => (
          <li key={i} className={mutedClass}>• {item}</li>
        ))}
      </ul>
    </div>
  ),
});

const CompareGrid = defineComponent({
  name: 'CompareGrid',
  description: 'Side-by-side comparison of two to four options across short bullet points.',
  props: z.object({
    title: z.string(),
    columns: z.array(CompareColumn.ref),
  }),
  component: ({ props, renderNode }) => (
    <section className={panelClass}>
      <h4 className={headingClass}>{props.title}</h4>
      <div className="grid gap-2 sm:grid-cols-2">{renderNode(props.columns)}</div>
    </section>
  ),
});

const TagList = defineComponent({
  name: 'TagList',
  description: 'Group of short keyword labels, for example technologies, traits, or categories.',
  props: z.object({
    title: z.string(),
    tags: z.array(z.string()),
  }),
  component: ({ props }) => (
    <section className={panelClass}>
      <h4 className={headingClass}>{props.title}</h4>
      <div className="flex flex-wrap gap-1.5">
        {props.tags.map((tag, i) => (
          <span
            key={i}
            className="rounded-control border border-paper-line bg-paper-callout px-2 py-0.5 font-mono text-[10px] text-paper-callout-ink"
          >
            {tag}
          </span>
        ))}
      </div>
    </section>
  ),
});

const ArchDiagram = defineComponent({
  name: 'ArchDiagram',
  description: 'System architecture sketch: a list of components and a list of short connection descriptions.',
  props: z.object({
    title: z.string(),
    nodes: z.array(z.string()),
    flows: z.array(z.string()),
  }),
  component: ({ props }) => (
    <section className={panelClass}>
      <h4 className={headingClass}>{props.title}</h4>
      <div className="flex flex-wrap items-center gap-1.5">
        {props.nodes.map((node, i) => (
          <span key={i} className="flex items-center gap-1.5">
            <span className="rounded-control border border-paper-line bg-paper-sheet px-2 py-1 font-mono text-[10px] text-paper-ink">
              {node}
            </span>
            {i < props.nodes.length - 1 && (
              <span className="text-[10px] text-paper-muted">→</span>
            )}
          </span>
        ))}
      </div>
      {props.flows.length > 0 && (
        <ul className="mt-3 space-y-1 border-t border-paper-line pt-2">
          {props.flows.map((flow, i) => (
            <li key={i} className={mutedClass}>↳ {flow}</li>
          ))}
        </ul>
      )}
    </section>
  ),
});

const KeyPoints = defineComponent({
  name: 'KeyPoints',
  description: 'Short list of key takeaways or reasons, each written as a concise phrase.',
  props: z.object({
    title: z.string(),
    points: z.array(z.string()),
  }),
  component: ({ props }) => (
    <section className={panelClass}>
      <h4 className={headingClass}>{props.title}</h4>
      <ul className="space-y-1.5">
        {props.points.map((point, i) => (
          <li key={i} className="flex items-start gap-2">
            <Check className="mt-0.5 h-3 w-3 shrink-0 text-paper-accent" aria-hidden="true" />
            <span className={`min-w-0 flex-1 ${mutedClass}`}>{point}</span>
          </li>
        ))}
      </ul>
    </section>
  ),
});

const AnswerVisual = defineComponent({
  name: 'AnswerVisual',
  description: 'Root container for one visual explanation. Holds one or more visual blocks in reading order.',
  props: z.object({
    items: z.array(
      z.union([FlowSteps.ref, CompareGrid.ref, TagList.ref, ArchDiagram.ref, KeyPoints.ref]),
    ),
  }),
  component: ({ props, renderNode }) => (
    <div className="my-3 space-y-2">{renderNode(props.items)}</div>
  ),
});

export const answerLibrary = createLibrary({
  root: 'AnswerVisual',
  components: [
    AnswerVisual,
    FlowSteps,
    FlowStep,
    CompareGrid,
    CompareColumn,
    TagList,
    ArchDiagram,
    KeyPoints,
  ],
  componentGroups: [
    {
      name: 'Structure',
      components: ['AnswerVisual', 'KeyPoints', 'TagList'],
      notes: [
        '- Every program must start with `root = AnswerVisual([...])`.',
        '- Define each child as its own named statement and reference it inside AnswerVisual.',
      ],
    },
    {
      name: 'Process',
      components: ['FlowSteps', 'FlowStep'],
      notes: [
        '- Use FlowSteps for ordered phases, request lifecycles, and algorithm walks.',
        '- Define each FlowStep as its own named statement.',
      ],
    },
    {
      name: 'Comparison',
      components: ['CompareGrid', 'CompareColumn'],
      notes: [
        '- Use CompareGrid for options, trade-offs, or pros and cons.',
        '- Define each CompareColumn as its own named statement.',
      ],
    },
    {
      name: 'Architecture',
      components: ['ArchDiagram'],
      notes: [
        '- Use ArchDiagram for system design: nodes are components, flows are short descriptions of data movement.',
      ],
    },
  ],
});
