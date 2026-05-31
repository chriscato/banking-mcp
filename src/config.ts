import dotenv from 'dotenv';

dotenv.config();

export const config = {
  enableBanking: {
    clientId: process.env.ENABLE_BANKING_CLIENT_ID || '',
    clientSecret: process.env.ENABLE_BANKING_CLIENT_SECRET || '',
    sandbox: process.env.ENABLE_BANKING_SANDBOX === 'true',
    baseUrl: process.env.ENABLE_BANKING_SANDBOX === 'true'
      ? 'https://sandbox.enablebanking.com'
      : 'https://api.enablebanking.com',
  },
  mcp: {
    port: parseInt(process.env.MCP_PORT || '3000', 10),
    host: process.env.MCP_HOST || 'localhost',
  },
  database: {
    path: process.env.DB_PATH || './data/banking.db',
  },
  logging: {
    level: process.env.LOG_LEVEL || 'info',
  },
};

export function validateConfig(): void {
  const required = ['ENABLE_BANKING_CLIENT_ID', 'ENABLE_BANKING_CLIENT_SECRET'];
  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}\n` +
      'Copy .env.example to .env and fill in your Enable Banking credentials'
    );
  }
}
