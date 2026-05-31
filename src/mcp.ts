import { MCPTool } from './types';
import { enableBankingClient } from './enableBanking';
import { logger } from './logger';

export const tools: MCPTool[] = [
  {
    name: 'list_accounts',
    description: 'Get all connected bank accounts with current balances',
    inputSchema: {
      type: 'object',
      properties: {},
      required: [],
    },
  },
  {
    name: 'get_transactions',
    description: 'Fetch transactions from an account with optional date range filtering',
    inputSchema: {
      type: 'object',
      properties: {
        accountId: {
          type: 'string',
          description: 'The account ID to fetch transactions from',
        },
        fromDate: {
          type: 'string',
          description: 'Start date in ISO format (YYYY-MM-DD)',
        },
        toDate: {
          type: 'string',
          description: 'End date in ISO format (YYYY-MM-DD)',
        },
      },
      required: ['accountId'],
    },
  },
  {
    name: 'get_account_balance',
    description: 'Get the current balance for a specific account',
    inputSchema: {
      type: 'object',
      properties: {
        accountId: {
          type: 'string',
          description: 'The account ID',
        },
      },
      required: ['accountId'],
    },
  },
];

export async function executeTool(
  toolName: string,
  input: Record<string, unknown>
): Promise<unknown> {
  logger.debug(`Executing tool: ${toolName}`, input);

  switch (toolName) {
    case 'list_accounts': {
      const accounts = await enableBankingClient.getAccounts();
      return {
        success: true,
        accounts: accounts.map((acc) => ({
          id: acc.id,
          name: acc.name,
          type: acc.type,
          balance: acc.balance,
          currency: acc.currency,
          lastUpdated: acc.lastUpdated.toISOString(),
        })),
      };
    }

    case 'get_transactions': {
      const { accountId, fromDate, toDate } = input as {
        accountId: string;
        fromDate?: string;
        toDate?: string;
      };

      const transactions = await enableBankingClient.getTransactions(
        accountId,
        fromDate ? new Date(fromDate) : undefined,
        toDate ? new Date(toDate) : undefined
      );

      return {
        success: true,
        count: transactions.length,
        transactions: transactions.map((txn) => ({
          id: txn.id,
          date: txn.date.toISOString(),
          description: txn.description,
          amount: txn.amount,
          merchant: txn.merchant,
          status: txn.status,
        })),
      };
    }

    case 'get_account_balance': {
      const { accountId } = input as { accountId: string };
      const balance = await enableBankingClient.getBalance(accountId);
      return {
        success: true,
        accountId,
        balance,
      };
    }

    default:
      throw new Error(`Unknown tool: ${toolName}`);
  }
}
