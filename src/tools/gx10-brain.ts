/**
 * GX10 Brain Switch Tool - Switch between Code and Vision brains
 */

import { Config, getBrainApiBaseUrl } from '../config.js';
import { httpPost, httpGet } from '../utils/http.js';
import type { BrainTarget, BrainSwitchResponse } from '../types/index.js';

export const gx10BrainTool = {
  name: 'gx10_switch_brain',
  description: 'Switch GX10 between Code brain (qwen2.5-coder) and Vision brain (llava). Requires Brain Switch API to be running on GX10.',
  inputSchema: {
    type: 'object' as const,
    properties: {
      target: {
        type: 'string',
        enum: ['code', 'vision'],
        description: 'Target brain to switch to: "code" for coding tasks, "vision" for image analysis',
      },
    },
    required: ['target'],
  },
};

export interface BrainToolParams {
  target: BrainTarget;
}

interface BrainApiStatus {
  current: string;
  available: string[];
}

export async function executeGX10Brain(
  params: BrainToolParams,
  config: Config
): Promise<string> {
  const baseUrl = getBrainApiBaseUrl(config);

  // First, check current brain status
  const statusUrl = `${baseUrl}/gx10/api/brain/status`;
  const statusResponse = await httpGet<BrainApiStatus>(statusUrl, 5000);

  if (!statusResponse.ok) {
    // Brain API might not be available, provide guidance
    return JSON.stringify({
      success: false,
      error: 'Brain Switch API not available',
      message: `Could not connect to Brain Switch API at ${baseUrl}. The API may not be running on GX10.`,
      suggestion: 'You can manually switch brains by stopping/starting Ollama models on GX10.',
    });
  }

  // Attempt to switch brain
  const switchUrl = `${baseUrl}/gx10/api/brain/switch`;
  const response = await httpPost<{ target: BrainTarget }, BrainSwitchResponse>(
    switchUrl,
    { target: params.target },
    30000 // 30 second timeout for model loading
  );

  if (!response.ok || !response.data) {
    return JSON.stringify({
      success: false,
      error: response.error || 'Failed to switch brain',
      current: statusResponse.data?.current || 'unknown',
    });
  }

  return JSON.stringify({
    success: true,
    previous: statusResponse.data?.current,
    current: response.data.current,
    message: `Successfully switched to ${params.target} brain`,
  });
}
