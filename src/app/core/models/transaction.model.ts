export type TransactionType = 'CREDIT' | 'PAYMENT';

export interface Transaction {
  id: string;
  customerId: string;
  type: TransactionType;
  amount: number;
  date: string;
  note?: string;
  createdAt: string;
}
