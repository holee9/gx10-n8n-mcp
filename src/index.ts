#!/usr/bin/env node

/**
 * GX10 n8n MCP Server
 *
 * MCP server that provides access to GX10's Ollama AI capabilities
 * for n8n workflows running on Raspberry Pi.
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

import { loadConfig } from './config.js';
import { ollamaChatTool, executeOllamaChat, type ChatToolParams } from './tools/ollama-chat.js';
import { ollamaGenerateTool, executeOllamaGenerate, type GenerateToolParams } from './tools/ollama-generate.js';
import { ollamaEmbedTool, executeOllamaEmbed, type EmbedToolParams } from './tools/ollama-embed.js';
import { gx10StatusTool, executeGX10Status } from './tools/gx10-status.js';
import { gx10BrainTool, executeGX10Brain, type BrainToolParams } from './tools/gx10-brain.js';

// Load configuration
const config = loadConfig();

// Create MCP server
const server = new Server(
  {
    name: 'gx10-n8n-mcp',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Register tool list handler
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      ollamaChatTool,
      ollamaGenerateTool,
      ollamaEmbedTool,
      gx10StatusTool,
      gx10BrainTool,
    ],
  };
});

// Register tool call handler
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    let result: string;
    const toolArgs = args as Record<string, unknown>;

    switch (name) {
      case 'ollama_chat':
        result = await executeOllamaChat(toolArgs as unknown as ChatToolParams, config);
        break;

      case 'ollama_generate':
        result = await executeOllamaGenerate(toolArgs as unknown as GenerateToolParams, config);
        break;

      case 'ollama_embed':
        result = await executeOllamaEmbed(toolArgs as unknown as EmbedToolParams, config);
        break;

      case 'gx10_status':
        result = await executeGX10Status(config);
        break;

      case 'gx10_switch_brain':
        result = await executeGX10Brain(toolArgs as unknown as BrainToolParams, config);
        break;

      default:
        throw new Error(`Unknown tool: ${name}`);
    }

    return {
      content: [
        {
          type: 'text',
          text: result,
        },
      ],
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            error: true,
            message: errorMessage,
            tool: name,
          }),
        },
      ],
      isError: true,
    };
  }
});

// Start server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('GX10 n8n MCP server started');
  console.error(`Connecting to GX10 at ${config.gx10Host}:${config.ollamaPort}`);
}

main().catch((error) => {
  console.error('Failed to start MCP server:', error);
  process.exit(1);
});
