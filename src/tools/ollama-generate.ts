/**
 * Ollama Generate Tool - Text generation with GX10 Ollama
 */

import { Config, getOllamaBaseUrl } from '../config.js';
import { httpPost } from '../utils/http.js';
import type {
  OllamaGenerateRequest,
  OllamaGenerateResponse,
} from '../types/index.js';

export const ollamaGenerateTool = {
  name: 'ollama_generate',
  description: 'Generate text using GX10 Ollama models. Single prompt, single response.',
  inputSchema: {
    type: 'object' as const,
    properties: {
      model: {
        type: 'string',
        description: 'Model name (e.g., qwen2.5-coder:32b, qwen2.5-coder:7b)',
        default: 'qwen2.5-coder:32b',
      },
      prompt: {
        type: 'string',
        description: 'The prompt to generate from',
      },
      system: {
        type: 'string',
        description: 'Optional system prompt to set context',
      },
      temperature: {
        type: 'number',
        description: 'Temperature for generation (0.0 to 2.0)',
        minimum: 0,
        maximum: 2,
        default: 0.7,
      },
    },
    required: ['prompt'],
  },
};

export interface GenerateToolParams {
  model?: string;
  prompt: string;
  system?: string;
  temperature?: number;
}

export async function executeOllamaGenerate(
  params: GenerateToolParams,
  config: Config
): Promise<string> {
  const model = params.model || config.defaultChatModel;
  const baseUrl = getOllamaBaseUrl(config);
  const url = `${baseUrl}/api/generate`;

  const request: OllamaGenerateRequest = {
    model,
    prompt: params.prompt,
    system: params.system,
    stream: false,
    options: {
      temperature: params.temperature ?? 0.7,
    },
  };

  const response = await httpPost<OllamaGenerateRequest, OllamaGenerateResponse>(
    url,
    request,
    180000 // 3 minute timeout for large models
  );

  if (!response.ok || !response.data) {
    throw new Error(`Ollama generate failed: ${response.error || 'Unknown error'}`);
  }

  return JSON.stringify({
    model: response.data.model,
    response: response.data.response,
    usage: {
      prompt_tokens: response.data.prompt_eval_count,
      completion_tokens: response.data.eval_count,
      total_duration_ms: response.data.total_duration
        ? Math.round(response.data.total_duration / 1_000_000)
        : undefined,
    },
  });
}
