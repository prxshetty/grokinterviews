'use client';

import { useEffect, useState, type KeyboardEvent } from 'react';
import { type Theme, useSpacemanTheme } from '@space-man/react-theme-animation';
import { Check, Eye, EyeOff, Loader2, Settings } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { aiBaseUrlSchema } from '@/utils/ai-client';
import {
  getAnswerDepth,
  getBaseUrl,
  getCustomApiKey,
  getCustomModel,
  getIncludeCode,
  hasCustomApiKey,
  notifyAIConfigChanged,
  setAnswerDepth,
  setBaseUrl,
  setCustomApiKey,
  setCustomModel,
  setIncludeCode,
} from '@/utils/ai-config-storage';
import type { AnswerDepth } from '@/utils/ai-config-storage';
import { useTopicsShell } from './TopicsShell';

const THEME_OPTIONS: { value: Theme; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
];

const DEPTH_OPTIONS: { value: AnswerDepth; label: string; hint: string }[] = [
  { value: 'brief', label: 'Short', hint: 'Concise answer' },
  { value: 'standard', label: 'Balanced', hint: 'Key details and examples' },
  { value: 'comprehensive', label: 'Full', hint: 'In-depth answer with visuals' },
];

const labelClass =
  'font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-paper-muted';

const chipBase =
  'rounded-control border px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] transition-colors';

const chipActive = 'border-transparent bg-paper-accent text-paper-accent-ink';
const chipIdle =
  'border-paper-line bg-paper-panel text-paper-muted hover:border-paper-line-strong hover:text-paper-ink';

const fieldClass =
  'h-8 w-full rounded-control border border-paper-line bg-paper-sheet px-2 font-mono text-xs text-paper-ink outline-none transition-colors placeholder:text-paper-muted focus:border-paper-line-strong';

const sectionClass = 'space-y-1.5 pt-3 first:pt-0';

function stopMenuKeydown(event: KeyboardEvent<HTMLInputElement>) {
  if (event.key !== 'Escape') event.stopPropagation();
}

export default function SettingsMenu() {
  const { theme, switchThemeFromElement } = useSpacemanTheme();
  const { settingsOpen, setSettingsOpen } = useTopicsShell();
  const [mounted, setMounted] = useState(false);
  const [baseUrlInput, setBaseUrlInput] = useState('');
  const [modelInput, setModelInput] = useState('');
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [isKeyStored, setIsKeyStored] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [answerDepth, setAnswerDepthState] = useState<AnswerDepth>('standard');
  const [includeCode, setIncludeCodeState] = useState(true);

  useEffect(() => {
    setMounted(true);
    setBaseUrlInput(getBaseUrl() ?? '');
    setModelInput(getCustomModel() ?? '');
    setIsKeyStored(hasCustomApiKey());
    setApiKeyInput(hasCustomApiKey() ? getCustomApiKey() ?? '' : '');
    setAnswerDepthState(getAnswerDepth());
    setIncludeCodeState(getIncludeCode());
  }, []);

  const activeTheme = mounted ? theme : undefined;

  const handleSave = async () => {
    const baseUrl = baseUrlInput.trim();
    const model = modelInput.trim();
    const key = apiKeyInput.trim();

    if (!baseUrl && !model && !key) return;

    let parsedBaseUrl: string | null = null;
    if (baseUrl) {
      const parsed = aiBaseUrlSchema.safeParse(baseUrl);
      if (!parsed.success) {
        toast.error('Invalid base URL', {
          description: parsed.error.issues[0]?.message,
        });
        return;
      }
      parsedBaseUrl = parsed.data;
    }

    if (key && !parsedBaseUrl) {
      toast.error('Base URL required', {
        description: 'Add an endpoint to verify the API key.',
      });
      return;
    }
    if (key && !model) {
      toast.error('Model required', {
        description: 'Add the model ID you want to use.',
      });
      return;
    }

    setIsSaving(true);
    try {
      if (key) {
        const response = await fetch('/api/test-ai-connection', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ apiKey: key, baseUrl: parsedBaseUrl, model }),
        });
        if (!response.ok) {
          const data = await response.json();
          toast.error('Connection failed', {
            description:
              data.error ||
              'Could not verify your API key. Please check it and try again.',
          });
          return;
        }
      }

      if (parsedBaseUrl) {
        setBaseUrl(parsedBaseUrl);
        setBaseUrlInput(parsedBaseUrl);
      }
      if (model) setCustomModel(model);
      if (key) {
        setCustomApiKey(key);
        setIsKeyStored(true);
        setApiKeyInput('');
      }
      notifyAIConfigChanged();
      toast.success('Settings saved');
    } catch {
      toast.error('Error', {
        description: 'An unexpected error occurred while saving your settings.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleClearApiKey = () => {
    setCustomApiKey('');
    setIsKeyStored(false);
    setApiKeyInput('');
    notifyAIConfigChanged();
    toast.success('API key cleared');
  };

  const handleDepthChange = (depth: AnswerDepth) => {
    setAnswerDepthState(depth);
    setAnswerDepth(depth);
  };

  const handleIncludeCodeChange = () => {
    const next = !includeCode;
    setIncludeCodeState(next);
    setIncludeCode(next);
  };

  return (
    <DropdownMenu modal={false} open={settingsOpen} onOpenChange={setSettingsOpen}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Workspace settings"
          className="flex h-9 w-9 items-center justify-center rounded-control border border-paper-line bg-paper-panel text-paper-muted transition-colors hover:text-paper-ink active:scale-[0.97] data-[state=open]:border-paper-line-strong data-[state=open]:text-paper-ink"
        >
          <Settings className="h-4 w-4" aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={6}
        aria-label="Workspace settings"
        className="w-[min(92vw,340px)] rounded-paper border-paper-line bg-paper-panel p-3 text-paper-ink shadow-paper-pop"
      >
        <div className={sectionClass}>
          <div className="flex items-center justify-between">
            <p className={labelClass}>API</p>
            {isKeyStored && (
              <span className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.08em] text-paper-muted">
                <Check className="h-3 w-3" aria-hidden="true" />
                Stored
              </span>
            )}
          </div>
          <input
            type="url"
            value={baseUrlInput}
            onChange={(event) => setBaseUrlInput(event.target.value)}
            onKeyDown={stopMenuKeydown}
            placeholder="Base URL"
            aria-label="API base URL"
            spellCheck={false}
            className={fieldClass}
          />
          <input
            type="text"
            value={modelInput}
            onChange={(event) => setModelInput(event.target.value)}
            onKeyDown={stopMenuKeydown}
            placeholder="Model"
            aria-label="Model ID"
            spellCheck={false}
            className={fieldClass}
          />
          <div className="relative">
            <input
              type={showApiKey ? 'text' : 'password'}
              value={apiKeyInput}
              onChange={(event) => setApiKeyInput(event.target.value)}
              onKeyDown={stopMenuKeydown}
              placeholder={isKeyStored ? 'New key' : 'API key'}
              aria-label="API key"
              autoComplete="off"
              className={cn(fieldClass, 'pr-8')}
            />
            <button
              type="button"
              onClick={() => setShowApiKey((value) => !value)}
              aria-label={showApiKey ? 'Hide API key' : 'Show API key'}
              className="absolute right-1.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded text-paper-muted transition-colors hover:text-paper-ink"
            >
              {showApiKey ? (
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={handleSave}
              disabled={
                isSaving ||
                (!baseUrlInput.trim() && !modelInput.trim() && !apiKeyInput.trim())
              }
              className="flex h-8 flex-1 items-center justify-center gap-1 rounded-control bg-paper-accent px-2 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-paper-accent-ink transition-opacity disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving ? (
                <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
              ) : (
                'Save'
              )}
            </button>
            {isKeyStored && (
              <button
                type="button"
                onClick={handleClearApiKey}
                className="h-8 rounded-control border border-paper-line px-2 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-paper-danger transition-colors hover:border-paper-line-strong"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className={sectionClass}>
          <p className={labelClass}>Preferences</p>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] text-paper-muted">Theme</span>
              <div className="flex gap-1">
                {THEME_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={(event) =>
                      switchThemeFromElement(option.value, event.currentTarget)
                    }
                    aria-pressed={activeTheme === option.value}
                    className={cn(
                      chipBase,
                      'px-1.5 text-[9px]',
                      activeTheme === option.value ? chipActive : chipIdle
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] text-paper-muted">Depth</span>
              <div className="flex gap-1">
                {DEPTH_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleDepthChange(option.value)}
                    aria-pressed={answerDepth === option.value}
                    aria-label={`${option.label}: ${option.hint}`}
                    title={option.hint}
                    className={cn(
                      chipBase,
                      'px-1.5 text-[9px]',
                      answerDepth === option.value ? chipActive : chipIdle
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] text-paper-muted">Code</span>
              <button
                type="button"
                role="switch"
                aria-checked={includeCode}
                aria-label="Include code snippets"
                onClick={handleIncludeCodeChange}
                className={cn(
                  'relative h-5 w-9 flex-shrink-0 rounded-full border transition-colors',
                  includeCode
                    ? 'border-transparent bg-paper-accent'
                    : 'border-paper-line bg-paper-sheet'
                )}
              >
                <span
                  className={cn(
                    'absolute top-0.5 h-3.5 w-3.5 rounded-full transition-transform',
                    includeCode
                      ? 'left-0.5 translate-x-4 bg-paper-accent-ink'
                      : 'left-0.5 bg-paper-muted'
                  )}
                />
              </button>
            </div>
          </div>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
