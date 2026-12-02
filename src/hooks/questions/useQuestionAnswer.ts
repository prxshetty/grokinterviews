import { useState, useEffect, useRef, useCallback } from 'react';
import { toast } from '@/hooks/use-toast';
import { getAIConfig, getAnswerDepth, getIncludeCode } from '@/utils/ai-config-storage';

interface UseQuestionAnswerProps {
  questionId: number;
  questionText: string;
  topicId: number | undefined;
  categoryId: number | undefined;
  domain: string | undefined;
  isOpen: boolean | undefined;
  isViewed: boolean;
  hasPredefinedAnswer: boolean;
  predefinedAnswer: string | undefined | null;
  canGenerate?: boolean;
  /** When false, answers are only generated on explicit request. */
  autoGenerate?: boolean;
}

interface UseQuestionAnswerReturn {
  isGenerating: boolean;
  generatedAnswer: string | null;
  error: string | null;
  retryGeneration: () => void;
  generateAnswer: (force?: boolean) => void;
}

export function useQuestionAnswer({
  questionId,
  questionText,
  topicId,
  categoryId,
  domain,
  isOpen,
  isViewed,
  hasPredefinedAnswer,
  predefinedAnswer,
  canGenerate = true,
  autoGenerate = true
}: UseQuestionAnswerProps): UseQuestionAnswerReturn {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedAnswer, setGeneratedAnswer] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const generationAttemptedRef = useRef<boolean>(false);
  const lastQuestionIdRef = useRef<number>(questionId);

  // Use the domain and predefinedAnswer parameters to avoid unused variable warnings
  useEffect(() => {
    if (hasPredefinedAnswer && predefinedAnswer) {
      setGeneratedAnswer(predefinedAnswer);
    }
  }, [hasPredefinedAnswer, predefinedAnswer]);

  // Use the domain parameter to track retry attempts
  useEffect(() => {
    if (error && domain) {
      console.log(`Retry attempt ${retryCount} for domain: ${domain}`);
    }
  }, [error, domain, retryCount]);

  const generateAnswer = useCallback(async (force = false) => {
    // Prevent duplicate calls
    if (isGenerating || generationAttemptedRef.current) return;
    if (generatedAnswer && !force) return;
    generationAttemptedRef.current = true;

    const aiConfig = getAIConfig();
    if (!aiConfig) {
      setError('Please configure your AI provider and API key in Settings');
      toast.error('AI not configured. Go to Settings to add your API key.');
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const preferences = {
        preferred_answer_depth: getAnswerDepth(),
        include_code_snippets: getIncludeCode(),
      };

      const response = await fetch('/api/generate-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionText,
          questionId,
          topicId,
          categoryId,
          apiKey: aiConfig.apiKey,
          provider: aiConfig.provider,
          baseUrl: aiConfig.baseUrl,
          modelId: aiConfig.modelId,
          preferences,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: response.statusText }));
        console.error(`API error for question ${questionId}:`, errorData);

        if (errorData.requires_ai_config) {
          setError('Please configure your AI provider and API key in Settings');
          toast.error('AI not configured. Go to Settings.');
        } else if (errorData.type === 'auth_error') {
          setError('Invalid API key. Please check your API key in Settings.');
          toast.error('Invalid API key. Please update it in Settings.');
        } else {
          throw new Error(errorData.error || response.statusText);
        }
        return;
      }

      if (!response.body) {
        throw new Error('Response body is unavailable for streaming');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let answerText = '';
      setGeneratedAnswer('');

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });

        if (chunk.includes('__ERROR__')) {
          const errorMatch = chunk.match(/__ERROR__(.+?)__ERROR__/);
          if (errorMatch && errorMatch[1]) {
            try {
              const errorData = JSON.parse(errorMatch[1]);
              setError(errorData.error || 'An error occurred while generating the answer.');

              if (errorData.type === 'auth_error') {
                toast.error('Invalid API key. Please update it in Settings.');
              } else if (errorData.type === 'rate_limit') {
                toast.error('Rate limit exceeded. Please wait a moment and try again.');
              } else if (errorData.type === 'model_error') {
                toast.error('Model not available. Please select a different model.');
              } else {
                toast.error(errorData.error || 'An error occurred while generating the answer.');
              }

              setGeneratedAnswer(null);
              generationAttemptedRef.current = false;
              return;
            } catch {
              setError('An error occurred while generating the answer.');
              toast.error('An error occurred while generating the answer.');
              setGeneratedAnswer(null);
              generationAttemptedRef.current = false;
              return;
            }
          }
        }

        answerText += chunk;
        setGeneratedAnswer(answerText);
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate answer due to an unexpected error.';
      console.error(`Generation error for question ${questionId}:`, errorMessage);
      setError(errorMessage);
      toast.error(errorMessage);
      generationAttemptedRef.current = false;
    } finally {
      setIsGenerating(false);
    }
  }, [questionText, questionId, topicId, categoryId, isGenerating, generatedAnswer]);

  const retryGeneration = () => {
    generationAttemptedRef.current = false;
    setError(null);
    setGeneratedAnswer(null);
    setRetryCount(prev => {
      const newCount = prev + 1;
      console.log(`Retry count: ${newCount}`);
      return newCount;
    });
    generateAnswer(true);
  };

  // Auto-generate answer when conditions are met
  useEffect(() => {
    if (autoGenerate && canGenerate && isOpen && isViewed && !hasPredefinedAnswer && !generatedAnswer && !isGenerating && !error) {
      generateAnswer();
    }
  }, [autoGenerate, canGenerate, isOpen, isViewed, hasPredefinedAnswer, generatedAnswer, isGenerating, error, generateAnswer]);

  // Reset generation state only on a real question change. StrictMode replays
  // mount effects, so comparing the id avoids clearing a fresh config error.
  useEffect(() => {
    if (lastQuestionIdRef.current === questionId) return;
    lastQuestionIdRef.current = questionId;
    setGeneratedAnswer(null);
    setError(null);
    setIsGenerating(false);
    generationAttemptedRef.current = false;
  }, [questionId]);

  return {
    isGenerating,
    generatedAnswer,
    error,
    retryGeneration,
    generateAnswer
  };
}
