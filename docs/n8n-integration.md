# n8n Integration Guide

This guide explains how to use the GX10 MCP server with n8n workflows.

## Overview

The GX10 MCP server exposes Ollama's AI capabilities through MCP (Model Context Protocol), allowing n8n workflows to:

- Generate text and code using powerful local models
- Create embeddings for RAG applications
- Perform multi-turn conversations
- Check system status

## Setup

### 1. Configure MCP in n8n

Add the GX10 MCP server to your n8n MCP configuration:

**Option A: Environment Variable**

```bash
export N8N_MCP_SERVERS='{"gx10":{"command":"node","args":["/path/to/gx10-n8n-mcp/dist/index.js"]}}'
```

**Option B: Configuration File**

Create `~/.n8n/mcp.json`:

```json
{
  "servers": {
    "gx10": {
      "command": "node",
      "args": ["/home/pi/gx10-n8n-mcp/dist/index.js"],
      "env": {
        "GX10_HOST": "100.x.x.x",
        "GX10_OLLAMA_PORT": "11434",
        "DEFAULT_CHAT_MODEL": "qwen2.5-coder:32b"
      }
    }
  }
}
```

### 2. Restart n8n

```bash
# If running as service
sudo systemctl restart n8n

# Or manually
n8n start
```

## Workflow Examples

### Example 1: Simple Text Generation

Use the `ollama_generate` tool for quick text generation:

```json
{
  "tool": "ollama_generate",
  "arguments": {
    "prompt": "Write a haiku about coding",
    "temperature": 0.8
  }
}
```

### Example 2: Code Generation with System Prompt

```json
{
  "tool": "ollama_generate",
  "arguments": {
    "model": "qwen2.5-coder:32b",
    "system": "You are an expert Python developer. Write clean, well-documented code.",
    "prompt": "Create a function that validates email addresses using regex",
    "temperature": 0.3
  }
}
```

### Example 3: Multi-turn Chat

Use `ollama_chat` for conversations that maintain context:

```json
{
  "tool": "ollama_chat",
  "arguments": {
    "messages": [
      {
        "role": "system",
        "content": "You are a helpful coding assistant."
      },
      {
        "role": "user",
        "content": "How do I read a JSON file in Python?"
      },
      {
        "role": "assistant",
        "content": "You can use the json module..."
      },
      {
        "role": "user",
        "content": "How do I handle errors in that code?"
      }
    ]
  }
}
```

### Example 4: RAG with Embeddings

Generate embeddings for semantic search:

```json
{
  "tool": "ollama_embed",
  "arguments": {
    "model": "nomic-embed-text",
    "input": [
      "Document about Python programming",
      "Tutorial on JavaScript async/await",
      "Guide to Docker containers"
    ]
  }
}
```

### Example 5: System Status Check

Monitor GX10 availability:

```json
{
  "tool": "gx10_status",
  "arguments": {}
}
```

## n8n Node Configuration

### Using Execute Command Node

You can call the MCP server directly:

```bash
cd /home/pi/gx10-n8n-mcp && echo '{"method":"tools/call","params":{"name":"ollama_generate","arguments":{"prompt":"Hello"}}}' | node dist/index.js
```

### Using HTTP Request Node

If running MCP as an HTTP server (requires additional setup):

```
POST http://localhost:3000/mcp
Content-Type: application/json

{
  "method": "tools/call",
  "params": {
    "name": "ollama_chat",
    "arguments": {
      "messages": [{"role": "user", "content": "Hello!"}]
    }
  }
}
```

## Best Practices

### 1. Model Selection

- **qwen2.5-coder:32b**: Best for complex code generation (slower)
- **qwen2.5-coder:7b**: Good balance of quality and speed
- **nomic-embed-text**: Optimized for embeddings

### 2. Temperature Settings

- **0.0-0.3**: Factual/code generation (deterministic)
- **0.5-0.7**: Balanced creativity
- **0.8-1.0**: Creative writing

### 3. Error Handling

Always check the response for errors:

```javascript
if (response.error) {
  console.error('MCP Error:', response.message);
  // Handle error appropriately
}
```

### 4. Timeouts

Large model requests can take time:

- Chat/Generate: Up to 3 minutes
- Embeddings: Up to 1 minute
- Status: Up to 10 seconds

Configure n8n node timeouts accordingly.

## Troubleshooting

### MCP Server Not Starting

1. Check Node.js is installed: `node --version`
2. Verify build completed: `ls dist/index.js`
3. Check environment variables: `printenv | grep GX10`

### Connection Refused

1. Verify GX10 is reachable: `ping $GX10_HOST`
2. Check Ollama is running on GX10: `curl http://$GX10_HOST:11434/api/tags`
3. Verify Tailscale connection: `tailscale status`

### Slow Responses

1. Large models (32B) need more time
2. First request loads model into memory
3. Consider using smaller models for time-sensitive tasks

### Out of Memory on GX10

1. Only one large model can be loaded at a time
2. Use `gx10_switch_brain` to manage model loading
3. Check GX10 GPU memory: `nvidia-smi`
