# GX10 n8n MCP

MCP (Model Context Protocol) server for accessing GX10's Ollama AI capabilities from n8n workflows running on Raspberry Pi.

## Architecture

```
┌─────────────────────┐         ┌─────────────────────────────┐
│   Raspberry Pi      │         │         GX10                │
│                     │         │                             │
│  ┌───────────────┐  │ Tailscale│  ┌─────────────────────┐   │
│  │     n8n       │  │   VPN   │  │   Ollama API        │   │
│  │  (Port 5678)  │◄─┼─────────┼─►│   (Port 11434)      │   │
│  └───────┬───────┘  │         │  │  • qwen2.5-coder    │   │
│          │          │         │  │  • deepseek-coder   │   │
│  ┌───────▼───────┐  │         │  │  • nomic-embed      │   │
│  │  MCP Server   │  │         │  └─────────────────────┘   │
│  │  (This repo)  │  │         │                             │
│  └───────────────┘  │         │  ┌─────────────────────┐   │
└─────────────────────┘         │  │   Brain Switch API  │   │
                                │  │   (Optional)        │   │
                                │  └─────────────────────┘   │
                                └─────────────────────────────┘
```

## Features

- **ollama_chat**: Multi-turn chat completions with Ollama models
- **ollama_generate**: Single-prompt text generation
- **ollama_embed**: Text embeddings for RAG and semantic search
- **gx10_status**: Check GX10 connectivity and available models
- **gx10_switch_brain**: Switch between Code and Vision brains

## Quick Start

### Prerequisites

- Node.js 18+ (LTS)
- Tailscale connected to GX10
- GX10 with Ollama running

### Installation

```bash
# Clone the repository
git clone https://github.com/holee9/gx10-n8n-mcp.git
cd gx10-n8n-mcp

# Install dependencies
npm install

# Build
npm run build

# Configure environment
cp .env.example .env
# Edit .env with your GX10 Tailscale IP
```

### Configuration

Create a `.env` file:

```bash
GX10_HOST=100.x.x.x           # Your GX10 Tailscale IP
GX10_OLLAMA_PORT=11434
DEFAULT_CHAT_MODEL=qwen2.5-coder:32b
DEFAULT_EMBED_MODEL=nomic-embed-text
```

### Running

```bash
# Start the MCP server
npm start

# Or for development with auto-rebuild
npm run dev
```

## MCP Tools

### ollama_chat

Chat completion with multi-turn conversation support.

```json
{
  "model": "qwen2.5-coder:32b",
  "messages": [
    {"role": "system", "content": "You are a helpful assistant."},
    {"role": "user", "content": "Hello!"}
  ],
  "temperature": 0.7
}
```

### ollama_generate

Single-prompt text generation.

```json
{
  "model": "qwen2.5-coder:32b",
  "prompt": "Write a Python function to calculate fibonacci numbers",
  "system": "You are an expert Python developer.",
  "temperature": 0.3
}
```

### ollama_embed

Generate text embeddings for RAG applications.

```json
{
  "model": "nomic-embed-text",
  "input": "Text to embed"
}
```

Or batch embedding:

```json
{
  "model": "nomic-embed-text",
  "input": ["Text 1", "Text 2", "Text 3"]
}
```

### gx10_status

Check GX10 system status.

```json
{}
```

Returns:

```json
{
  "status": {
    "connected": true,
    "ollama": {
      "available": true,
      "models": ["qwen2.5-coder:32b", "nomic-embed-text"]
    }
  },
  "host": "100.x.x.x",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### gx10_switch_brain

Switch between Code and Vision configurations.

```json
{
  "target": "code"
}
```

## n8n Integration

See [docs/n8n-integration.md](docs/n8n-integration.md) for detailed n8n setup instructions.

## Raspberry Pi Setup

See [docs/setup-raspberry-pi.md](docs/setup-raspberry-pi.md) for Raspberry Pi installation guide.

## Development

```bash
# Install dependencies
npm install

# Build TypeScript
npm run build

# Watch mode
npm run dev

# Clean build artifacts
npm run clean
```

## License

MIT
