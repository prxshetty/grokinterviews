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
import {
  type AIProvider,
  getDefaultModel,
  getModelsForProvider,
} from '@/utils/ai-client';
import {
  type AnswerDepth,
  clearAPIKey,
  getAPIKey,
  getAnswerDepth,
  getIncludeCode,
  getSelectedModel,
  getSelectedProvider,
  hasAPIKey,
  setAnswerDepth,
  setAPIKey,
  setIncludeCode,
  setSelectedModel,
  setSelectedProvider,
} from '@/utils/ai-config-storage';
import { useTopicsShell } from './TopicsShell';

const THEME_OPTIONS: { value: Theme; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
];

const PROVIDER_OPTIONS: { value: AIProvider; label: string }[] = [
  { value: 'openai', label: 'OpenAI' },
  { value: 'google', label: 'Google' },
];

const DEPTH_OPTIONS: { value: AnswerDepth; label: string }[] = [
  { value: 'brief', label: 'Brief' },
  { value: 'standard', label: 'Standard' },
  { value: 'comprehensive', label: 'Comprehensive' },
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
  const [provider, setProvider] = useState<AIProvider>('openai');
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [isKeyStored, setIsKeyStored] = useState(false);
  const [isSavingKey, setIsSavingKey] = useState(false);
  const [modelInput, setModelInput] = useState('');
  const [answerDepth, setAnswerDepthState] = useState<AnswerDepth>('standard');
  const [includeCode, setIncludeCodeState] = useState(true);

  useEffect(() => {
    setMounted(true);
    const storedProvider = getSelectedProvider() ?? 'openai';
    const hasStoredKey = hasAPIKey(storedProvider);
    setProvider(storedProvider);
    setIsKeyStored(hasStoredKey);
    setApiKeyInput(hasStoredKey ? getAPIKey(storedProvider) ?? '' : '');
    setModelInput(
      getSelectedModel(storedProvider) ?? getDefaultModel(storedProvider).id
    );
    setAnswerDepthState(getAnswerDepth());
    setIncludeCodeState(getIncludeCode());
  }, []);

  const models = getModelsForProvider(provider);
  const activeTheme = mounted ? theme : undefined;

  const handleProviderChange = (nextProvider: AIProvider) => {
    const hasStoredKey = hasAPIKey(nextProvider);
    setProvider(nextProvider);
    setSelectedProvider(nextProvider);
    setIsKeyStored(hasStoredKey);
    setApiKeyInput(hasStoredKey ? getAPIKey(nextProvider) ?? '' : '');
    const nextModel =
      getSelectedModel(nextProvider) ?? getDefaultModel(nextProvider).id;
    setModelInput(nextModel);
    setSelectedModel(nextProvider, nextModel);
  };

  const handleSelectModel = (modelId: string) => {
    setModelInput(modelId);
    setSelectedModel(provider, modelId);
  };

  const handleSaveModel = () => {
    const modelId = modelInput.trim();
    if (!modelId) return;
    setSelectedModel(provider, modelId);
    toast.success('Model saved', { description: modelId });
  };

  const handleSaveApiKey = async () => {
    const keyToTest = apiKeyInput.trim();
    if (!keyToTest) return;

    setIsSavingKey(true);
    try {
      const response = await fetch('/api/test-ai-connection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider, apiKey: keyToTest }),
      });

      if (response.ok) {
        setAPIKey(provider, keyToTest);
        setIsKeyStored(true);
        setApiKeyInput('');
        toast.success('API key saved');
      } else {
        const data = await response.json();
        toast.error('Connection failed', {
          description:
            data.error ||
            'Could not verify your API key. Please check it and try again.',
        });
      }
    } catch {
      toast.error('Error', {
        description: 'An unexpected error occurred while testing the connection.',
      });
    } finally {
      setIsSavingKey(false);
    }
  };

  const handleClearApiKey = () => {
    clearAPIKey(provider);
    setIsKeyStored(false);
    setApiKeyInput('');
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
          <p className={labelClass}>Theme</p>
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
                  'flex-1',
                  activeTheme === option.value ? chipActive : chipIdle
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className={sectionClass}>
          <p className={labelClass}>Provider</p>
          <div className="flex gap-1">
            {PROVIDER_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => handleProviderChange(option.value)}
                aria-pressed={provider === option.value}
                className={cn(
                  chipBase,
                  'flex-1',
                  provider === option.value ? chipActive : chipIdle
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className={sectionClass}>
          <div className="flex items-center justify-between">
            <p className={labelClass}>API key</p>
            {isKeyStored && (
              <span className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.08em] text-paper-muted">
                <Check className="h-3 w-3" aria-hidden="true" />
                Stored
              </span>
            )}
          </div>
          <div className="relative">
            <input
              type={showApiKey ? 'text' : 'password'}
              value={apiKeyInput}
              onChange={(event) => setApiKeyInput(event.target.value)}
              onKeyDown={stopMenuKeydown}
              placeholder={isKeyStored ? 'Key stored - enter new key' : 'Enter API key'}
              aria-label={`${provider === 'openai' ? 'OpenAI' : 'Google'} API key`}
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
              onClick={handleSaveApiKey}
              disabled={!apiKeyInput.trim() || isSavingKey}
              className="flex h-7 flex-1 items-center justify-center gap-1 rounded-control bg-paper-accent px-2 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-paper-accent-ink transition-opacity disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSavingKey ? (
                <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
              ) : (
                'Save'
              )}
            </button>
            {isKeyStored && (
              <button
                type="button"
                onClick={handleClearApiKey}
                className="h-7 rounded-control border border-paper-line px-2 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-paper-danger transition-colors hover:border-paper-line-strong"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className={sectionClass}>
          <p className={labelClass}>Model</p>
          <div className="flex gap-1">
            <input
              type="text"
              value={modelInput}
              onChange={(event) => setModelInput(event.target.value)}
              onKeyDown={stopMenuKeydown}
              placeholder="Model id"
              aria-label="Model id"
              spellCheck={false}
              className={fieldClass}
            />
            <button
              type="button"
              onClick={handleSaveModel}
              disabled={!modelInput.trim()}
              className="h-8 rounded-control bg-paper-accent px-2 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-paper-accent-ink transition-opacity disabled:cursor-not-allowed disabled:opacity-50"
            >
              Save
            </button>
          </div>
          <div className="flex flex-wrap gap-1">
            {models.map((model) => (
              <button
                key={model.id}
                type="button"
                onClick={() => handleSelectModel(model.id)}
                aria-pressed={modelInput === model.id}
                className={cn(
                  chipBase,
                  'text-[9px]',
                  modelInput === model.id ? chipActive : chipIdle
                )}
              >
                {model.name}
              </button>
            ))}
          </div>
        </div>

        <div className={sectionClass}>
          <p className={labelClass}>Preferences</p>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] text-paper-muted">
                Answer depth
              </span>
              <div className="flex gap-1">
                {DEPTH_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleDepthChange(option.value)}
                    aria-pressed={answerDepth === option.value}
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
              <span className="font-mono text-[10px] text-paper-muted">
                Include code snippets
              </span>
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
