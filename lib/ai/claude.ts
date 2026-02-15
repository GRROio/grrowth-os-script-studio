/**
 * Claude API helper for Script Studio
 * Wrapper for calling Anthropic's Claude API
 */

import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export interface ClaudeMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ClaudeRequest {
  systemPrompt?: string;
  messages: ClaudeMessage[];
  temperature?: number;
  maxTokens?: number;
  model?: string;
}

export interface ClaudeResponse {
  content: string;
  usage: {
    inputTokens: number;
    outputTokens: number;
  };
}

/**
 * Call Claude API with messages
 */
export async function callClaude({
  systemPrompt,
  messages,
  temperature = 0.7,
  maxTokens = 4096,
  model = 'claude-sonnet-4-20250514',
}: ClaudeRequest): Promise<ClaudeResponse> {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error('ANTHROPIC_API_KEY environment variable is not set');
  }

  try {
    const response = await anthropic.messages.create({
      model,
      max_tokens: maxTokens,
      temperature,
      system: systemPrompt,
      messages: messages.map((msg) => ({
        role: msg.role,
        content: msg.content,
      })),
    });

    const textContent = response.content.find((block) => block.type === 'text');
    if (!textContent || textContent.type !== 'text') {
      throw new Error('No text content in Claude response');
    }

    return {
      content: textContent.text,
      usage: {
        inputTokens: response.usage.input_tokens,
        outputTokens: response.usage.output_tokens,
      },
    };
  } catch (error) {
    if (error instanceof Anthropic.APIError) {
      throw new Error(`Claude API error: ${error.message}`);
    }
    throw error;
  }
}

/**
 * Generate script using Claude with structured prompt
 */
export async function generateScriptWithClaude(
  promptPayload: unknown
): Promise<string> {
  const systemPrompt = `You are an expert UGC script writer and performance marketer.

Your task is to write video ad scripts that:
1. Use SEO data as the anchor for audience pain points, intent, and desired outcome
2. Apply social platform best practices (hooks, pacing, formats) from the provided social data
3. Structure scripts into clear beats (Hook, Problem, Solution, Proof, CTA)
4. Never hallucinate stats - only use provided brand offer and social proof
5. Match the requested tone, platform, and format exactly

Return ONLY valid JSON in this format:
{
  "beats": [
    {
      "type": "hook",
      "label": "HOOK",
      "timeRange": "0-3s",
      "content": "...",
      "visualSuggestion": "...",
      "textOverlay": "..."
    }
  ],
  "fullScript": "...",
  "scriptNotes": ["..."],
  "deliveryNotes": "..."
}`;

  const userMessage = `Generate a video ad script based on this context:\n\n${JSON.stringify(
    promptPayload,
    null,
    2
  )}`;

  const response = await callClaude({
    systemPrompt,
    messages: [{ role: 'user', content: userMessage }],
    temperature: 0.8,
    maxTokens: 2048,
  });

  return response.content;
}

/**
 * Regenerate a specific beat with adjustment
 */
export async function regenerateBeatWithClaude(
  beatContext: unknown,
  adjustmentRequest: string
): Promise<string> {
  const systemPrompt = `You are an expert UGC script editor.

Your task is to regenerate a single beat (section) of a video ad script based on:
1. The current beat content and context
2. The user's adjustment request (e.g., "make more punchy", "add urgency")
3. The overall script context (other beats, SEO data, platform)

Maintain consistency with the rest of the script while applying the requested changes.

Return ONLY valid JSON for the updated beat:
{
  "type": "hook",
  "label": "HOOK",
  "timeRange": "0-3s",
  "content": "...",
  "visualSuggestion": "...",
  "textOverlay": "..."
}`;

  const userMessage = `Regenerate this beat with the following adjustment: "${adjustmentRequest}"\n\nContext:\n${JSON.stringify(
    beatContext,
    null,
    2
  )}`;

  const response = await callClaude({
    systemPrompt,
    messages: [{ role: 'user', content: userMessage }],
    temperature: 0.8,
    maxTokens: 1024,
  });

  return response.content;
}
