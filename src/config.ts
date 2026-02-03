/**
 * Configuration management for GX10 MCP Server
 */

export interface Config {
  gx10Host: string;
  ollamaPort: number;
  brainApiPort: number;
  defaultChatModel: string;
  defaultEmbedModel: string;
}

function getEnvOrDefault(key: string, defaultValue: string): string {
  return process.env[key] || defaultValue;
}

function getEnvNumberOrDefault(key: string, defaultValue: number): number {
  const value = process.env[key];
  if (value) {
    const parsed = parseInt(value, 10);
    if (!isNaN(parsed)) {
      return parsed;
    }
  }
  return defaultValue;
}

export function loadConfig(): Config {
  return {
    gx10Host: getEnvOrDefault('GX10_HOST', 'localhost'),
    ollamaPort: getEnvNumberOrDefault('GX10_OLLAMA_PORT', 11434),
    brainApiPort: getEnvNumberOrDefault('GX10_BRAIN_API_PORT', 8080),
    defaultChatModel: getEnvOrDefault('DEFAULT_CHAT_MODEL', 'qwen2.5-coder:32b'),
    defaultEmbedModel: getEnvOrDefault('DEFAULT_EMBED_MODEL', 'nomic-embed-text'),
  };
}

export function getOllamaBaseUrl(config: Config): string {
  return `http://${config.gx10Host}:${config.ollamaPort}`;
}

export function getBrainApiBaseUrl(config: Config): string {
  return `http://${config.gx10Host}:${config.brainApiPort}`;
}
