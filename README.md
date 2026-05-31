# Banking MCP Server

A secure, read-only MCP (Model Context Protocol) server for accessing UK Open Banking data through Claude. Integrates with Enable Banking to support Barclays, Natwest, and other UK banks via PSD2.

## Features

✅ **Read-only access** - No write permissions, safe for AI agents
✅ **OAuth 2.0** - User credentials never stored locally  
✅ **PSD2 Compliant** - Works with UK Open Banking standard
✅ **Multiple banks** - Enable Banking supports 50+ UK banks
✅ **Transaction history** - Fetch and analyze spending patterns
✅ **Account management** - List accounts and check balances

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Get Enable Banking Credentials

1. Sign up at https://enablebanking.com/developers
2. Create a new application
3. Get your Client ID and Client Secret

### 3. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and add:
```
ENABLE_BANKING_CLIENT_ID=your_client_id
ENABLE_BANKING_CLIENT_SECRET=your_client_secret
ENABLE_BANKING_SANDBOX=true
```

### 4. Build & Run

```bash
npm run build
npm start
```

Server will start on `http://localhost:3000`

## Available Tools

### list_accounts
Get all connected bank accounts with balances.

```json
{
  "response": {
    "accounts": [
      {
        "id": "acc_123",
        "name": "Current Account",
        "type": "checking",
        "balance": 5000.00,
        "currency": "GBP"
      }
    ]
  }
}
```

### get_transactions
Fetch transactions with optional date filtering.

```json
{
  "accountId": "acc_123",
  "fromDate": "2024-01-01",
  "toDate": "2024-01-31"
}
```

### get_account_balance
Get current balance for a specific account.

```json
{
  "accountId": "acc_123"
}
```

## Security Notes

- **Credentials**: Never committed to git (use .env)
- **Tokens**: Access tokens expire and are refreshed automatically
- **Permissions**: Only requests `accounts` and `transactions` scopes
- **Read-only**: No payment or write capabilities
- **OAuth**: User authentication happens at bank's secure portal

## Architecture

```
index.ts (Express server)
  ├── config.ts (Environment config)
  ├── logger.ts (Logging)
  ├── types.ts (TypeScript interfaces)
  ├── enableBanking.ts (API client)
  └── mcp.ts (Tool definitions & execution)
```

## Development

Watch mode:
```bash
npm run dev
```

Run tests:
```bash
npm test
```

Lint code:
```bash
npm run lint
```

## Next Steps

- [ ] Complete OAuth flow implementation
- [ ] Add transaction categorization
- [ ] Add spending analytics tools
- [ ] Implement session persistence
- [ ] Add unit tests
- [ ] Package as npm module for Cowork

## License

MIT
