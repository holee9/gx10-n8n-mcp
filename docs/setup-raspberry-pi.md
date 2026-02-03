# Raspberry Pi Setup Guide

This guide covers setting up the GX10 MCP server on a Raspberry Pi for n8n integration.

## Prerequisites

- Raspberry Pi 4 or newer (recommended)
- Raspberry Pi OS (64-bit recommended)
- Tailscale installed and connected
- GX10 accessible via Tailscale

## Step 1: Install Node.js

```bash
# Install Node.js 18 LTS using NodeSource
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify installation
node --version  # Should be v18.x.x
npm --version
```

## Step 2: Install n8n (if not already installed)

```bash
# Install n8n globally
sudo npm install -g n8n

# Or using npx (no installation needed)
npx n8n
```

## Step 3: Verify Tailscale Connection

```bash
# Check Tailscale status
tailscale status

# Test connectivity to GX10
ping 100.x.x.x  # Replace with your GX10 Tailscale IP

# Test Ollama API
curl http://100.x.x.x:11434/api/tags
```

## Step 4: Install GX10 MCP Server

```bash
# Clone the repository
cd ~
git clone https://github.com/holee9/gx10-n8n-mcp.git
cd gx10-n8n-mcp

# Install dependencies
npm install

# Build
npm run build
```

## Step 5: Configure Environment

```bash
# Create .env file
cp .env.example .env

# Edit with your settings
nano .env
```

Update the `.env` file:

```bash
GX10_HOST=100.x.x.x           # Your GX10 Tailscale IP
GX10_OLLAMA_PORT=11434
DEFAULT_CHAT_MODEL=qwen2.5-coder:32b
DEFAULT_EMBED_MODEL=nomic-embed-text
```

## Step 6: Test MCP Server

```bash
# Run the server
npm start

# In another terminal, test with MCP inspector (if available)
# Or verify by checking process is running
ps aux | grep gx10-n8n-mcp
```

## Step 7: Configure n8n MCP

Add the MCP server to your n8n configuration. Create or edit `~/.n8n/mcp.json`:

```json
{
  "servers": {
    "gx10": {
      "command": "node",
      "args": ["/home/pi/gx10-n8n-mcp/dist/index.js"],
      "env": {
        "GX10_HOST": "100.x.x.x",
        "GX10_OLLAMA_PORT": "11434"
      }
    }
  }
}
```

## Running as a Service (Optional)

Create a systemd service for automatic startup:

```bash
sudo nano /etc/systemd/system/gx10-mcp.service
```

```ini
[Unit]
Description=GX10 n8n MCP Server
After=network.target tailscaled.service

[Service]
Type=simple
User=pi
WorkingDirectory=/home/pi/gx10-n8n-mcp
ExecStart=/usr/bin/node /home/pi/gx10-n8n-mcp/dist/index.js
Restart=on-failure
RestartSec=10
Environment=GX10_HOST=100.x.x.x
Environment=GX10_OLLAMA_PORT=11434

[Install]
WantedBy=multi-user.target
```

Enable and start the service:

```bash
sudo systemctl daemon-reload
sudo systemctl enable gx10-mcp
sudo systemctl start gx10-mcp

# Check status
sudo systemctl status gx10-mcp
```

## Troubleshooting

### Cannot connect to GX10

1. Verify Tailscale is running: `tailscale status`
2. Check GX10 is online in Tailscale admin console
3. Test ping: `ping 100.x.x.x`
4. Test Ollama API: `curl http://100.x.x.x:11434/api/tags`

### Node.js version issues

```bash
# Check version
node --version

# If outdated, update NodeSource repository
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### Memory issues on Raspberry Pi

If running low on memory:

```bash
# Increase swap
sudo dphys-swapfile swapoff
sudo nano /etc/dphys-swapfile  # Set CONF_SWAPSIZE=2048
sudo dphys-swapfile setup
sudo dphys-swapfile swapon
```

### Permission issues

```bash
# Fix npm global permissions
mkdir ~/.npm-global
npm config set prefix '~/.npm-global'
echo 'export PATH=~/.npm-global/bin:$PATH' >> ~/.bashrc
source ~/.bashrc
```
