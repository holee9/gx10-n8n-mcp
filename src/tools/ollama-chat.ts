/**
 * Ollama Chat Tool - Chat completion with GX10 Ollama
 */

import { Config, getOllamaBaseUrl } from '../config.js';
import { httpPost } from '../utils/http.js';
import type {
  OllamaChatRequest,
  OllamaChatResponse,
  OllamaMessage,
} from '../types/index.js';

export const ollamaChatTool = {
  name: 'ollama_chat',
  description: 'Chat completion using GX10 Ollama models. Supports multi-turn conversations.',
  inputSchema: {
    type: 'object' as const,
    properties: {
      model: {
        type: 'string',
        description: 'Model name (e.g., qwen2.5-coder:32b, qwen2.5-coder:7b, deepseek-coder-v2:16b)',
        default: 'qwen2.5-coder:32b',
      },
      messages: {
        type: 'array',
        description: 'Array of chat messages with role and content',
        items: {
          type: 'object',
          properties: {
            role: {
              type: 'string',
              enum: ['system', 'user', 'assistant'],
              description: 'Role of the message sender',
            },
            content: {
              type: 'string',
              description: 'Content of the message',
            },
          },
          required: ['role', 'content'],
        },
      },
      temperature: {
        type: 'number',
        description: 'Temperature for generation (0.0 to 2.0)',
        minimum: 0,
        maximum: 2,
        default: 0.7,
      },
    },
    required: ['messages'],
  },
};

export interface ChatToolParams {
  model?: string;
  messages: OllamaMessage[];
  temperature?: number;
}

export async function executeOllamaChat(
  params: ChatToolParams,
  config: Config
): Promise<string> {
  const model = params.model || config.defaultChatModel;
  const baseUrl = getOllamaBaseUrl(config);
  const url = `${baseUrl}/api/chat`;

  const request: OllamaChatRequest = {
    model,
    messages: params.messages,
    stream: false,
    options: {
      temperature: params.temperature ?? 0.7,
    },
  };

  const response = await httpPost<OllamaChatRequest, OllamaChatResponse>(
    url,
    request,
    180000 // 3 minute timeout for large models
  );

  if (!response.ok || !response.data) {
    throw new Error(`Ollama chat failed: ${response.error || 'Unknown error'}`);
  }

  return JSON.stringify({
    model: response.data.model,
    message: response.data.message,
    usage: {
      prompt_tokens: response.data.prompt_eval_count,
      completion_tokens: response.data.eval_count,
      total_duration_ms: response.data.total_duration
        ? Math.round(response.data.total_duration / 1_000_000)
        : undefined,
    },
  });
}
