// Client-side AI configuration storage using localStorage
// Stores provider, API key, and model selection locally

import type { AIProvider } from './ai-client';

export type AnswerDepth = 'brief' | 'standard' | 'comprehensive';

/** Fired when settings change so open panels can re-read localStorage. */
export const AI_CONFIG_CHANGED_EVENT = 'ai-config-changed';

export function notifyAIConfigChanged(): void {
    if (typeof window === 'undefined') return;
    window.dispatchEvent(new Event(AI_CONFIG_CHANGED_EVENT));
}

const STORAGE_KEYS = {
    PROVIDER: 'ai_provider',
    API_KEY_PREFIX: 'ai_key_',
    MODEL_PREFIX: 'ai_model_',
    BASE_URL: 'ai_base_url',
    CUSTOM_API_KEY: 'ai_key_custom',
    CUSTOM_MODEL: 'ai_model_custom',
    ANSWER_DEPTH: 'ai_answer_depth',
    INCLUDE_CODE: 'ai_include_code',
} as const;

// Simple obfuscation for API keys (not encryption, but prevents casual viewing)
// For production, consider using Web Crypto API or a more robust solution
function obfuscate(text: string): string {
    return btoa(text.split('').reverse().join(''));
}

function deobfuscate(text: string): string {
    try {
        return atob(text).split('').reverse().join('');
    } catch {
        return '';
    }
}

// User-provided OpenAI-compatible endpoint management
export function getBaseUrl(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(STORAGE_KEYS.BASE_URL);
}

export function setBaseUrl(baseUrl: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.BASE_URL, baseUrl.trim().replace(/\/$/, ''));
}

export function clearBaseUrl(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(STORAGE_KEYS.BASE_URL);
}

export function getCustomApiKey(): string | null {
    if (typeof window === 'undefined') return null;
    const stored = localStorage.getItem(STORAGE_KEYS.CUSTOM_API_KEY);
    return stored ? deobfuscate(stored) : null;
}

export function setCustomApiKey(key: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.CUSTOM_API_KEY, obfuscate(key));
}

export function hasCustomApiKey(): boolean {
    return !!getCustomApiKey();
}

export function clearCustomApiKey(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(STORAGE_KEYS.CUSTOM_API_KEY);
}

export function getCustomModel(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(STORAGE_KEYS.CUSTOM_MODEL);
}

export function setCustomModel(modelId: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.CUSTOM_MODEL, modelId.trim());
}

export function clearCustomModel(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(STORAGE_KEYS.CUSTOM_MODEL);
}

// Provider management (legacy settings UI)
export function getSelectedProvider(): AIProvider | null {
    if (typeof window === 'undefined') return null;
    const provider = localStorage.getItem(STORAGE_KEYS.PROVIDER);
    if (provider === 'openai' || provider === 'google') {
        return provider;
    }
    return null;
}

export function setSelectedProvider(provider: AIProvider): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.PROVIDER, provider);
}

// API Key management
export function getAPIKey(provider: AIProvider): string | null {
    if (typeof window === 'undefined') return null;
    const stored = localStorage.getItem(STORAGE_KEYS.API_KEY_PREFIX + provider);
    if (!stored) return null;
    return deobfuscate(stored);
}

export function setAPIKey(provider: AIProvider, key: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.API_KEY_PREFIX + provider, obfuscate(key));
}

export function clearAPIKey(provider: AIProvider): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(STORAGE_KEYS.API_KEY_PREFIX + provider);
}

export function hasAPIKey(provider: AIProvider): boolean {
    return !!getAPIKey(provider);
}

// Model selection management
export function getSelectedModel(provider: AIProvider): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(STORAGE_KEYS.MODEL_PREFIX + provider);
}

export function setSelectedModel(provider: AIProvider, modelId: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.MODEL_PREFIX + provider, modelId);
}

// Answer Depth management
export function getAnswerDepth(): AnswerDepth {
    if (typeof window === 'undefined') return 'standard';
    return (localStorage.getItem(STORAGE_KEYS.ANSWER_DEPTH) as AnswerDepth) || 'standard';
}

export function setAnswerDepth(depth: AnswerDepth): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.ANSWER_DEPTH, depth);
}

// Include Code management
export function getIncludeCode(): boolean {
    if (typeof window === 'undefined') return true;
    const stored = localStorage.getItem(STORAGE_KEYS.INCLUDE_CODE);
    return stored === null ? true : stored === 'true';
}

export function setIncludeCode(include: boolean): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.INCLUDE_CODE, String(include));
}

// Get full AI config for API calls
export interface AIConfig {
    provider: AIProvider;
    apiKey: string;
    modelId: string;
    baseUrl?: string;
}

export function getAIConfig(): AIConfig | null {
    const baseUrl = getBaseUrl();
    const customApiKey = getCustomApiKey();
    const customModel = getCustomModel();

    if (baseUrl && customApiKey && customModel) {
        return {
            provider: 'openai',
            apiKey: customApiKey,
            modelId: customModel,
            baseUrl,
        };
    }

    const provider = getSelectedProvider();
    if (!provider) return null;

    const apiKey = getAPIKey(provider);
    if (!apiKey) return null;

    const modelId = getSelectedModel(provider);
    if (!modelId) return null;

    return { provider, apiKey, modelId };
}

// Check if AI is fully configured
export function isAIConfigured(): boolean {
    return getAIConfig() !== null;
}

/** Explains exactly what is missing, instead of always blaming the API key. */
export function getAIConfigSetupMessage(): string | null {
    if (isAIConfigured()) return null;

    const baseUrl = getBaseUrl();
    if (baseUrl && !getCustomModel()) {
        return 'Add a Model ID in Settings to generate answers for this question.';
    }
    if (baseUrl && getCustomModel() && !hasCustomApiKey()) {
        return 'Add your API key in Settings to generate answers for this question.';
    }
    return 'Add your API endpoint, Model ID, and API key in Settings to generate answers.';
}

export function getOpenAIKeyForVoice(): string | null {
    return getAPIKey('openai');
}

export function isVoiceConfigured(): boolean {
    return !!getOpenAIKeyForVoice();
}

// Clear all AI config
export function clearAllAIConfig(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(STORAGE_KEYS.PROVIDER);
    localStorage.removeItem(STORAGE_KEYS.API_KEY_PREFIX + 'openai');
    localStorage.removeItem(STORAGE_KEYS.API_KEY_PREFIX + 'google');
    localStorage.removeItem(STORAGE_KEYS.MODEL_PREFIX + 'openai');
    localStorage.removeItem(STORAGE_KEYS.MODEL_PREFIX + 'google');
    localStorage.removeItem(STORAGE_KEYS.BASE_URL);
    localStorage.removeItem(STORAGE_KEYS.CUSTOM_API_KEY);
    localStorage.removeItem(STORAGE_KEYS.CUSTOM_MODEL);
}
