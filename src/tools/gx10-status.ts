/**
 * GX10 Status Tool - Check GX10 system and model status
 */

import { Config, getOllamaBaseUrl } from '../config.js';
import { httpGet } from '../utils/http.js';
import type { OllamaTagsResponse, GX10Status } from '../types/index.js';

export const gx10StatusTool = {
  name: 'gx10_status',
  description: 'Check GX10 system status, available models, and connectivity.',
  inputSchema: {
    type: 'object' as const,
    properties: {},
    required: [],
  },
};

export async function executeGX10Status(config: Config): Promise<string> {
  const baseUrl = getOllamaBaseUrl(config);
  const status: GX10Status = {
    connected: false,
    ollama: {
      available: false,
      models: [],
    },
  };

  // Check Ollama connectivity and get models
  try {
    const tagsUrl = `${baseUrl}/api/tags`;
    const response = await httpGet<OllamaTagsResponse>(tagsUrl, 10000);

    if (response.ok && response.data) {
      status.connected = true;
      status.ollama.available = true;
      status.ollama.models = response.data.models.map((m) => m.name);
    }
  } catch {
    // Ollama not available
  }

  // Check Brain API (optional)
  // This would check if the brain switch API is available
  // For now, we'll mark it as unknown since it's an optional feature
  status.brain = {
    current: 'unknown',
    available: false,
  };

  return JSON.stringify({
    status,
    host: config.gx10Host,
    ollama_port: config.ollamaPort,
    timestamp: new Date().toISOString(),
  });
}
