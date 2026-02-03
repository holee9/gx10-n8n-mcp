/**
 * Type definitions for GX10 n8n MCP
 */

// Ollama API Types
export interface OllamaMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface OllamaChatRequest {
  model: string;
  messages: OllamaMessage[];
  stream?: boolean;
  options?: OllamaOptions;
}

export interface OllamaChatResponse {
  model: string;
  created_at: string;
  message: OllamaMessage;
  done: boolean;
  total_duration?: number;
  load_duration?: number;
  prompt_eval_count?: number;
  prompt_eval_duration?: number;
  eval_count?: number;
  eval_duration?: number;
}

export interface OllamaGenerateRequest {
  model: string;
  prompt: string;
  system?: string;
  stream?: boolean;
  options?: OllamaOptions;
}

export interface OllamaGenerateResponse {
  model: string;
  created_at: string;
  response: string;
  done: boolean;
  context?: number[];
  total_duration?: number;
  load_duration?: number;
  prompt_eval_count?: number;
  prompt_eval_duration?: number;
  eval_count?: number;
  eval_duration?: number;
}

export interface OllamaEmbedRequest {
  model: string;
  input: string | string[];
}

export interface OllamaEmbedResponse {
  model: string;
  embeddings: number[][];
  total_duration?: number;
  load_duration?: number;
  prompt_eval_count?: number;
}

export interface OllamaOptions {
  temperature?: number;
  top_p?: number;
  top_k?: number;
  num_predict?: number;
  stop?: string[];
}

// GX10 Status Types
export interface OllamaModel {
  name: string;
  model: string;
  size: number;
  digest: string;
  modified_at: string;
}

export interface OllamaTagsResponse {
  models: OllamaModel[];
}

export interface GX10Status {
  connected: boolean;
  ollama: {
    available: boolean;
    models: string[];
  };
  brain?: {
    current: 'code' | 'vision' | 'unknown';
    available: boolean;
  };
}

// Brain Switch Types
export type BrainTarget = 'code' | 'vision';

export interface BrainSwitchResponse {
  success: boolean;
  current: BrainTarget;
  message?: string;
}

// MCP Tool Parameter Types
export interface ChatParams {
  model: string;
  messages: OllamaMessage[];
  temperature?: number;
}

export interface GenerateParams {
  model: string;
  prompt: string;
  system?: string;
  temperature?: number;
}

export interface EmbedParams {
  model: string;
  input: string | string[];
}

export interface SwitchBrainParams {
  target: BrainTarget;
}
