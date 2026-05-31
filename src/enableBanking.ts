import axios, { AxiosInstance } from 'axios';
import { config } from './config';
import { logger } from './logger';
import { EnableBankingSession, Account, Transaction } from './types';

export class EnableBankingClient {
  private axiosInstance: AxiosInstance;
  private session: EnableBankingSession | null = null;

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: config.enableBanking.baseUrl,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  /**
   * Initiate OAuth flow with user's bank
   * Returns authorization URL to redirect user to
   */
  getAuthorizationUrl(redirectUri: string, state: string): string {
    const params = new URLSearchParams({
      client_id: config.enableBanking.clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      state,
      scope: 'accounts transactions',
    });

    return `${config.enableBanking.baseUrl}/oauth/authorize?${params.toString()}`;
  }

  /**
   * Exchange authorization code for access token
   */
  async exchangeCodeForToken(
    code: string,
    redirectUri: string
  ): Promise<EnableBankingSession> {
    try {
      const response = await this.axiosInstance.post('/oauth/token', {
        grant_type: 'authorization_code',
        code,
        redirect_uri: redirectUri,
        client_id: config.enableBanking.clientId,
        client_secret: config.enableBanking.clientSecret,
      });

      const { access_token, refresh_token, expires_in } = response.data;

      this.session = {
        userId: 'user_' + Date.now(), // Placeholder
        accessToken: access_token,
        refreshToken: refresh_token,
        expiresAt: new Date(Date.now() + expires_in * 1000),
      };

      logger.info('Successfully exchanged auth code for token');
      return this.session;
    } catch (error) {
      logger.error('Failed to exchange auth code', error);
      throw error;
    }
  }

  /**
   * Get list of connected accounts
   */
  async getAccounts(): Promise<Account[]> {
    if (!this.session?.accessToken) {
      throw new Error('No active session. Please authenticate first.');
    }

    try {
      const response = await this.axiosInstance.get('/accounts', {
        headers: {
          Authorization: `Bearer ${this.session.accessToken}`,
        },
      });

      return response.data.accounts.map((acc: any) => ({
        id: acc.resourceId,
        name: acc.name,
        type: acc.type || 'checking',
        balance: acc.balances?.[0]?.balanceAmount?.amount || 0,
        currency: acc.balances?.[0]?.balanceAmount?.currency || 'GBP',
        iban: acc.iban,
        bic: acc.bic,
        lastUpdated: new Date(),
      }));
    } catch (error) {
      logger.error('Failed to fetch accounts', error);
      throw error;
    }
  }

  /**
   * Get transactions for a specific account
   */
  async getTransactions(
    accountId: string,
    fromDate?: Date,
    toDate?: Date
  ): Promise<Transaction[]> {
    if (!this.session?.accessToken) {
      throw new Error('No active session. Please authenticate first.');
    }

    try {
      const params = new URLSearchParams();
      if (fromDate) {
        params.append('dateFrom', fromDate.toISOString().split('T')[0]);
      }
      if (toDate) {
        params.append('dateTo', toDate.toISOString().split('T')[0]);
      }

      const response = await this.axiosInstance.get(
        `/accounts/${accountId}/transactions?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${this.session.accessToken}`,
          },
        }
      );

      return response.data.transactions.map((txn: any) => ({
        id: txn.transactionId,
        accountId,
        date: new Date(txn.bookingDate || txn.valueDate),
        description: txn.remittanceInformation?.unstructured || txn.debtorName || txn.creditorName || '',
        amount: parseFloat(txn.transactionAmount?.amount || 0),
        category: txn.transactionAmount?.currency,
        merchant: txn.creditorName || txn.debtorName,
        status: txn.transactionAmount ? 'booked' : 'pending',
        reference: txn.endToEndIdentification,
      }));
    } catch (error) {
      logger.error('Failed to fetch transactions', error);
      throw error;
    }
  }

  /**
   * Get account balance
   */
  async getBalance(accountId: string): Promise<number> {
    const accounts = await this.getAccounts();
    const account = accounts.find((a) => a.id === accountId);
    return account?.balance || 0;
  }

  setSession(session: EnableBankingSession): void {
    this.session = session;
  }

  getSession(): EnableBankingSession | null {
    return this.session;
  }
}

export const enableBankingClient = new EnableBankingClient();
