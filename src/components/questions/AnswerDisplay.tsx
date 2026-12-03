'use client';

import { useCallback, useEffect, useMemo, useRef, useState, Children, isValidElement } from 'react';
import { Renderer } from '@openuidev/react-lang';
import { answerLibrary } from '@/lib/openui-answer-library';
import { splitAnswerContent } from '@/utils/openui-content';
import ReactMarkdown from 'react-markdown';
import { Copy, Check, AlertCircle, RotateCw, MessageSquare } from 'lucide-react';
import { InlineLoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Button } from '@/components/ui/button';
import { useIsTabletOrSmaller } from '@/hooks/ui';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import Link from 'next/link';

// Default markdown components
const defaultMarkdownComponents = {
  // Add any default components here
};

// Code block memoized
import { memo } from 'react';

const CodeBlock = memo(function CodeBlock({ inline, className, children, ...props }: any) {
  const codeRef = useRef<HTMLElement>(null);
  const [isCopied, setIsCopied] = useState(false);

  const copyToClipboard = useCallback(() => {
    if (codeRef.current) {
      navigator.clipboard.writeText(codeRef.current.textContent || '');
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  }, []);

  // Detects here if this is inline code:
  // - Block code - language-* class or is inside <pre>
  // - Inline code - no language class, single-line content
  const isBlockCode = className?.includes('language-') ||
    (typeof children === 'string' && children.includes('\n')) ||
    inline === false;

  const isInlineCode = inline === true || (!isBlockCode && !className);

  if (isInlineCode) {
    return (
      <code
        className="px-1.5 py-0.5 mx-0.5 text-sm font-mono bg-paper-sheet text-paper-ink rounded whitespace-nowrap"
        {...props}
      >
        {children}
      </code>
    );
  }

  // Extract language for syntax highlighting
  const match = /language-(\w+)/.exec(className || '');
  const language = match ? match[1] : '';

  return (
    <div className="relative group my-4 rounded-control overflow-hidden border border-paper-line">
      {/* Header Bar */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-paper-sheet border-b border-paper-line">
        <span className="text-xs text-paper-muted font-mono uppercase tracking-wider select-none">
          {language || 'Code'}
        </span>
        <button
          type="button"
          className="h-6 w-6 text-paper-muted hover:text-paper-ink transition-colors flex items-center justify-center rounded"
          onClick={copyToClipboard}
          title="Copy code"
          aria-label={isCopied ? 'Code copied' : 'Copy code'}
        >
          {isCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* Code Content */}
      <pre className="p-4 overflow-x-auto bg-paper-panel text-sm">
        <code ref={codeRef} className={className} {...props}>
          {children}
        </code>
      </pre>
    </div>
  );
}, (prevProps, nextProps) => {
  return prevProps.children === nextProps.children && prevProps.className === nextProps.className;
});

// One fenced OpenUI program. Unknown components are dropped by the renderer,
// so a malformed visual never breaks the surrounding prose answer.
const AnswerVisualBlock = memo(function AnswerVisualBlock({
  code,
  isStreaming,
}: {
  code: string;
  isStreaming: boolean;
}) {
  return (
    <Renderer
      library={answerLibrary}
      response={code}
      isStreaming={isStreaming}
      onError={(errors) => {
        if (errors.length) console.warn('OpenUI visual errors:', errors);
      }}
    />
  );
});


type AnswerDisplayProps = {
  answerText: string | null;
  isLoading: boolean;
  error: string | null;
  isCompleted?: boolean;
  onRetry?: () => void;
  isRetrying?: boolean;
  scrollProgress?: number;
  /** The workspace tracks reading progress in its sidebar instead. */
  showReadingBar?: boolean;
};

export function AnswerDisplay({
  answerText,
  isLoading,
  error,
  isCompleted = false,
  onRetry = () => { },
  isRetrying = false,
  scrollProgress = 0,
  showReadingBar = true,
}: AnswerDisplayProps) {
  const scrollableContainerRef = useRef<HTMLDivElement | null>(null);
  const [contentIsScrollable, setContentIsScrollable] = useState<boolean | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const isTabletOrSmaller = useIsTabletOrSmaller();
  const segments = useMemo(() => splitAnswerContent(answerText || ''), [answerText]);

  // Handle hydration
  useEffect(() => {
    setIsHydrated(true);
  }, []);



  useEffect(() => {
    if (!isHydrated) return;

    if (answerText && scrollableContainerRef.current) {
      const checkScrollable = () => {
        if (scrollableContainerRef.current) {
          const isScrollable = scrollableContainerRef.current.scrollHeight > scrollableContainerRef.current.clientHeight;
          setContentIsScrollable(isScrollable);
        }
      };

      // Use requestAnimationFrame to ensure DOM is ready
      const rafId = requestAnimationFrame(checkScrollable);
      return () => cancelAnimationFrame(rafId);
    } else if (!answerText) {
      setContentIsScrollable(null);
    }

    // Explicit return for TypeScript
    return;
  }, [answerText, isHydrated]);

  useEffect(() => {
    if (isLoading) {
      if (contentIsScrollable !== null) {
        setContentIsScrollable(null);
      }
    } else if (answerText) {
      if (contentIsScrollable !== null) {
        // No action needed for scrollable state changes
      }
    }
  }, [isLoading, error, answerText, isCompleted, contentIsScrollable]);

  // Determine if progress bar should be shown (only after hydration)
  const shouldShowProgress =
    showReadingBar && isHydrated && !isCompleted && scrollProgress >= 0 && scrollProgress < 90;

  return (
    <div className="h-full overflow-y-auto" style={{ scrollbarGutter: 'stable' }}>
      {error ? (
        <div className="flex h-full flex-col items-center justify-center p-6 text-center">
          <AlertCircle className="h-10 w-10 text-paper-danger mb-4" />
          <h3 className="text-lg font-mono font-semibold text-paper-danger mb-2">
            Failed to generate answer
          </h3>
          <p className="text-sm text-paper-muted mb-4">
            {typeof error === 'string' ? error : 'An unknown error occurred while generating the answer.'}
          </p>
          <div className="flex flex-col gap-2 w-full max-w-xs items-center">
            {(error?.toLowerCase().includes('configure') || error?.toLowerCase().includes('api key') || error?.toLowerCase().includes('auth')) ? (
              <Link href="/settings" className="w-full rounded-control border border-paper-line bg-paper-sheet text-paper-ink hover:border-paper-line-strong">
                <Button variant="default" className="w-full rounded-control border border-paper-line bg-paper-accent text-paper-accent-ink hover:border-paper-line-strong">
                  Configure AI Settings
                </Button>
              </Link>
            ) : (
              <Button
                variant="outline"
                onClick={onRetry}
                disabled={isRetrying || isLoading}
                className="w-full rounded-control border border-paper-line bg-paper-sheet text-paper-ink hover:border-paper-line-strong"
              >
                {isRetrying || isLoading ? (
                  <InlineLoadingSpinner size="sm" />
                ) : (
                  <RotateCw className="mr-2 h-4 w-4" />
                )}
                {isRetrying || isLoading ? 'Retrying...' : 'Retry'}
              </Button>
            )}
          </div>
        </div>
      ) : answerText || isLoading ? (
        <div className="h-full flex flex-col relative">
          {/* Progress bar - desktop fixed at bottom, mobile handled in parent */}
          {shouldShowProgress && isHydrated && !isTabletOrSmaller && (
            <div className="fixed bottom-0 left-0 right-0 z-50 bg-paper-panel border-t border-paper-line px-4 py-2">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-paper-muted">
                  Reading: {Math.round(scrollProgress)}%
                </span>
              </div>
              <div className="bg-paper-line rounded-full h-1">
                <div
                  className="bg-paper-accent-strong h-1 rounded-full transition-all duration-300 ease-out"
                  style={{ width: `${Math.min(scrollProgress, 100)}%` }}
                />
              </div>
            </div>
          )}

          <div className="answer-markdown max-w-none p-4 flex-1 font-sans text-sm leading-6 text-paper-ink select-text">
            {segments.map((segment, index) => {
              if (segment.type === 'ui') {
                return (
                  <AnswerVisualBlock
                    key={index}
                    code={segment.content}
                    isStreaming={isLoading && !segment.isComplete}
                  />
                );
              }

              if (!segment.content) return null;

              return (
                <ReactMarkdown
                  key={index}
                  components={{
                    ...defaultMarkdownComponents,
                    h1: (props) => <h1 className="mt-6 mb-4 font-mono text-xl font-bold" {...props} />,
                    h2: (props) => <h2 className="mt-5 mb-3 font-mono text-lg font-bold" {...props} />,
                    h3: (props) => <h3 className="mt-4 mb-2 font-mono text-base font-bold" {...props} />,
                    h4: (props) => <h4 className="mt-3 mb-1 font-mono text-sm font-bold" {...props} />,
                    h5: (props) => <h5 className="mt-2 font-mono text-sm font-bold" {...props} />,
                    h6: (props) => <h6 className="mt-1 font-mono text-xs font-bold" {...props} />,
                    ul: ({ className, children, ...props }) => {
                      const isTaskList = typeof className === 'string' && className.includes('contains-task-list');
                      return (
                        <ul
                          className={isTaskList ? 'my-4 list-none space-y-1 pl-4' : 'my-4 list-disc space-y-1 pl-5'}
                          {...props}
                        >
                          {children}
                        </ul>
                      );
                    },
                    ol: (props) => <ol className="my-4 list-decimal space-y-1 pl-5" {...props} />,
                    li: ({ className, children, ...props }) => {
                      const isTask = typeof className === 'string' && className.includes('task-list-item');
                      return (
                        <li
                          className={isTask ? 'flex items-start gap-2 leading-6' : 'leading-6'}
                          {...props}
                        >
                          {children}
                        </li>
                      );
                    },
                    input: ({ node: _node, ...props }) => (
                      <input
                        {...props}
                        className="mt-1 h-3.5 w-3.5 shrink-0 accent-[var(--paper-accent)]"
                      />
                    ),
                    blockquote: (props) => (
                      <blockquote
                        className="my-4 border-l-2 border-paper-line-strong pl-4 italic text-paper-muted"
                        {...props}
                      />
                    ),
                    hr: (props) => <hr className="my-6 border-paper-line" {...props} />,
                    code: CodeBlock,
                    pre: ({ children }) => <>{children}</>,
                    table: (props) => (
                      <div className="my-4 overflow-x-auto rounded-control border border-paper-line">
                        <table className="w-full text-sm text-left border-collapse" {...props} />
                      </div>
                    ),
                    thead: (props) => <thead className="bg-paper-sheet font-mono text-[10px] uppercase tracking-[0.06em] text-paper-muted" {...props} />,
                    tbody: (props) => <tbody className="divide-y divide-paper-line bg-paper-panel" {...props} />,
                    tr: (props) => <tr className="transition-colors hover:bg-paper-sheet" {...props} />,
                    th: (props) => (
                      <th className="border-b border-r border-paper-line px-4 py-3 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-paper-muted last:border-r-0" {...props} />
                    ),
                    td: (props) => (
                      <td className="border-r border-paper-line px-4 py-3 last:border-r-0" {...props} />
                    ),
                    p: ({ children, ...props }) => {
                      const hasBlockElement = Children.toArray(children).some(
                        (child) => {
                          if (isValidElement(child)) {
                            if (child.type === 'div' || child.type === 'pre') return true;
                            if (typeof child.type === 'function' && child.type === CodeBlock) return true;
                            if (child.type === 'code' && child.props && !(child.props as any).inline) return true;
                          }
                          return false;
                        }
                      );

                      if (hasBlockElement) {
                        return <div {...props}>{children}</div>;
                      }

                      return <p className="mb-4" {...props}>{children}</p>;
                    },
                    a: (props) => (
                      <a
                        {...props}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-paper-ink underline decoration-paper-line-strong underline-offset-2 hover:decoration-paper-ink"
                      />
                    ),
                  }}
                  remarkPlugins={[remarkGfm, remarkMath]}
                  rehypePlugins={[rehypeKatex]}
                >
                  {segment.content}
                </ReactMarkdown>
              );
            })}

            {/* ChatGPT-style streaming cursor */}
            {isLoading && (
              <span className="ml-0.5 inline-block h-2 w-2 animate-pulse rounded-full bg-paper-ink" style={{ verticalAlign: 'middle' }} />
            )}
          </div>

          {/* Add bottom padding when progress bar is visible at bottom (desktop only) */}
          {isHydrated && !isTabletOrSmaller && shouldShowProgress && (
            <div className="h-16" />
          )}
        </div>
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
          <span className="mb-1 flex h-10 w-10 items-center justify-center rounded-control border border-paper-line bg-paper-sheet text-paper-muted">
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
          </span>
          <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-paper-muted">
            No answer generated
          </h3>
          <p className="max-w-xs font-sans text-xs leading-5 text-paper-muted">
            {isCompleted
              ? 'No answer was generated for this question.'
              : 'Generate an answer to see the explanation here.'}
          </p>
        </div>
      )}
    </div>
  );
}