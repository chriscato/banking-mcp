import express from 'express';
import { config, validateConfig } from './config';
import { logger } from './logger';
import { tools, executeTool } from './mcp';

validateConfig();

const app = express();
app.use(express.json());

// Health check endpoint
app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// MCP tools endpoint - returns available tools
app.get('/tools', (_req, res) => {
  res.json({ tools });
});

// MCP execute tool endpoint
app.post('/invoke/:toolName', async (req, res) => {
  try {
    const { toolName } = req.params;
    const input = req.body;

    logger.debug(`Received invoke request for tool: ${toolName}`);

    const result = await executeTool(toolName, input);
    res.json(result);
  } catch (error) {
    logger.error('Tool execution failed', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// OAuth callback endpoint (for future use)
app.get('/auth/callback', (req, res) => {
  const { code, state } = req.query;

  if (!code) {
    return res.status(400).json({ error: 'Missing authorization code' });
  }

  logger.info(`Received OAuth callback with code: ${code}`);

  // TODO: Implement full OAuth flow
  res.json({
    message: 'OAuth callback received. Full implementation coming soon.',
    code,
    state,
  });
});

const port = config.mcp.port;
const host = config.mcp.host;

app.listen(port, host, () => {
  logger.info(`MCP Banking Server listening on http://${host}:${port}`);
  logger.debug(`Enable Banking API: ${config.enableBanking.baseUrl}`);
  logger.debug(`Sandbox mode: ${config.enableBanking.sandbox}`);
});
