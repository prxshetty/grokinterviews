// API endpoint to test AI connection with user's API key
import { NextResponse } from 'next/server';
import {
  aiBaseUrlSchema,
  createAIClient,
  createAIClientWithBaseUrl,
  type AIProvider,
} from '@/utils/ai-client';

export async function POST(request: Request) {
    let provider: string | undefined;

    try {
        const body = await request.json();
        provider = body.provider;
        const { apiKey, baseUrl, model } = body;

        if (!apiKey) {
            return NextResponse.json({ error: 'API key required' }, { status: 400 });
        }

        let validatedBaseUrl: string | undefined;
        if (baseUrl) {
            const parsed = aiBaseUrlSchema.safeParse(baseUrl);
            if (!parsed.success) {
                return NextResponse.json(
                    { error: parsed.error.issues[0]?.message ?? 'Invalid base URL' },
                    { status: 400 }
                );
            }
            validatedBaseUrl = parsed.data;
        }

        if (!validatedBaseUrl && provider !== 'openai' && provider !== 'google') {
            return NextResponse.json({ error: 'Invalid provider' }, { status: 400 });
        }

        const client = validatedBaseUrl
            ? createAIClientWithBaseUrl(validatedBaseUrl, apiKey)
            : createAIClient(provider as AIProvider, apiKey);

        const modelToTest =
            model ||
            (provider === 'google' && !validatedBaseUrl
                ? 'gemini-2.5-flash-lite'
                : 'gpt-5-nano-2025-08-07');

        // Make a minimal API call to test the connection
        const response = await client.chat.completions.create({
            model: modelToTest,
            messages: [{ role: 'user', content: 'Say "OK"' }],
            max_completion_tokens: 5,
        });

        if (response.choices && response.choices.length > 0) {
            return NextResponse.json({ success: true });
        }

        return NextResponse.json({ error: 'Unexpected response' }, { status: 500 });
    } catch (error: unknown) {
        console.error('Connection test error:', error);

        const errorMessage = error instanceof Error ? error.message : 'Unknown error';

        // Check for common auth errors
        if (
            errorMessage.includes('401') ||
            errorMessage.includes('Unauthorized') ||
            errorMessage.includes('invalid_api_key') ||
            (errorMessage.includes('400') && provider === 'google')
        ) {
            return NextResponse.json({ error: 'Invalid API key' }, { status: 401 });
        }

        return NextResponse.json({ error: 'Connection failed', details: errorMessage }, { status: 500 });
    }
}
