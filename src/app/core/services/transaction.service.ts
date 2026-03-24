import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Transaction, TransactionType } from '../models/transaction.model';
import { StorageService } from './storage.service';

const TRANSACTIONS_KEY = 'udhar.transactions.v1';

export interface CreateTransactionInput {
  customerId: string;
  type: TransactionType;
  amount: number;
  date?: string;
  note?: string;
}

@Injectable({
  providedIn: 'root',
})
export class TransactionService {
  private readonly transactionsSubject = new BehaviorSubject<Transaction[]>([]);
  readonly transactions$ = this.transactionsSubject.asObservable();

  constructor(private readonly storage: StorageService) {
    void this.load();
  }

  get snapshot(): Transaction[] {
    return this.transactionsSubject.value;
  }

  async load(): Promise<void> {
    const list = await this.storage.get<Transaction[]>(TRANSACTIONS_KEY, []);
    this.transactionsSubject.next(list);
  }

  async addTransaction(payload: CreateTransactionInput): Promise<Transaction> {
    const item: Transaction = {
      id: crypto.randomUUID(),
      customerId: payload.customerId,
      type: payload.type,
      amount: Number(payload.amount),
      date: payload.date || new Date().toISOString(),
      note: payload.note?.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    const next = [item, ...this.snapshot];
    await this.persist(next);
    return item;
  }

  async deleteTransaction(transactionId: string): Promise<void> {
    const next = this.snapshot.filter((item) => item.id !== transactionId);
    await this.persist(next);
  }

  async deleteByCustomer(customerId: string): Promise<void> {
    const next = this.snapshot.filter((item) => item.customerId !== customerId);
    await this.persist(next);
  }

  getByCustomer(customerId: string): Transaction[] {
    return this.snapshot
      .filter((item) => item.customerId === customerId)
      .sort((a, b) => +new Date(b.date) - +new Date(a.date));
  }

  getCustomerBalance(customerId: string): number {
    return this.snapshot
      .filter((item) => item.customerId === customerId)
      .reduce((total, item) => {
        if (item.type === 'CREDIT') {
          return total + item.amount;
        }
        return total - item.amount;
      }, 0);
  }

  getTotalUdhar(): number {
    return this.snapshot.reduce((total, item) => {
      if (item.type === 'CREDIT') {
        return total + item.amount;
      }
      return total - item.amount;
    }, 0);
  }

  private async persist(next: Transaction[]): Promise<void> {
    this.transactionsSubject.next(next);
    await this.storage.set(TRANSACTIONS_KEY, next);
  }
}
