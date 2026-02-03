/**
 * Ollama Embed Tool - Text embedding generation with GX10 Ollama
 */

import { Config, getOllamaBaseUrl } from '../config.js';
import { httpPost } from '../utils/http.js';
import type {
  OllamaEmbedRequest,
  OllamaEmbedResponse,
} from '../types/index.js';

export const ollamaEmbedTool = {
  name: 'ollama_embed',
  description: 'Generate text embeddings using GX10 Ollama. Useful for RAG, semantic search, and similarity comparison.',
  inputSchema: {
    type: 'object' as const,
    properties: {
      model: {
        type: 'string',
        description: 'Embedding model name (e.g., nomic-embed-text)',
        default: 'nomic-embed-text',
      },
      input: {
        oneOf: [
          { type: 'string', description: 'Single text to embed' },
          {
            type: 'array',
            items: { type: 'string' },
            description: 'Array of texts to embed',
          },
        ],
        description: 'Text or array of texts to convert to embeddings',
      },
    },
    required: ['input'],
  },
};

export interface EmbedToolParams {
  model?: string;
  input: string | string[];
}

export async function executeOllamaEmbed(
  params: EmbedToolParams,
  config: Config
): Promise<string> {
  const model = params.model || config.defaultEmbedModel;
  const baseUrl = getOllamaBaseUrl(config);
  const url = `${baseUrl}/api/embed`;

  const request: OllamaEmbedRequest = {
    model,
    input: params.input,
  };

  const response = await httpPost<OllamaEmbedRequest, OllamaEmbedResponse>(
    url,
    request,
    60000 // 1 minute timeout for embeddings
  );

  if (!response.ok || !response.data) {
    throw new Error(`Ollama embed failed: ${response.error || 'Unknown error'}`);
  }

  const inputCount = Array.isArray(params.input) ? params.input.length : 1;
  const dimensions = response.data.embeddings[0]?.length || 0;

  return JSON.stringify({
    model: response.data.model,
    embeddings: response.data.embeddings,
    metadata: {
      input_count: inputCount,
      dimensions,
      total_duration_ms: response.data.total_duration
        ? Math.round(response.data.total_duration / 1_000_000)
        : undefined,
    },
  });
}
