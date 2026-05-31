export interface Account {
  id: string;
  name: string;
  type: 'checking' | 'savings' | 'credit' | 'investment';
  balance: number;
  currency: string;
  iban?: string;
  bic?: string;
  lastUpdated: Date;
}

export interface Transaction {
  id: string;
  accountId: string;
  date: Date;
  description: string;
  amount: number;
  category?: string;
  merchant?: string;
  status: 'booked' | 'pending';
  reference?: string;
}

export interface EnableBankingSession {
  userId: string;
  accessToken: string;
  refreshToken?: string;
  expiresAt: Date;
  providerConsentId?: string;
}

export interface MCPResource {
  uri: string;
  mimeType: string;
  text?: string;
}

export interface MCPTool {
  name: string;
  description: string;
  inputSchema: {
    type: string;
    properties: Record<string, unknown>;
    required?: string[];
  };
}
