import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Customer } from '../models/customer.model';
import { StorageService } from './storage.service';
import { TransactionService } from './transaction.service';

const CUSTOMERS_KEY = 'udhar.customers.v1';

export interface CreateCustomerInput {
  name: string;
  mobile?: string;
  photoDataUrl?: string;
}

@Injectable({
  providedIn: 'root',
})
export class CustomerService {
  private readonly customersSubject = new BehaviorSubject<Customer[]>([]);
  readonly customers$ = this.customersSubject.asObservable();

  constructor(
    private readonly storage: StorageService,
    private readonly transactionService: TransactionService,
  ) {
    void this.load();
  }

  get snapshot(): Customer[] {
    return this.customersSubject.value;
  }

  async load(): Promise<void> {
    const list = await this.storage.get<Customer[]>(CUSTOMERS_KEY, []);
    this.customersSubject.next(list);
  }

  getById(customerId: string): Customer | undefined {
    return this.snapshot.find((item) => item.id === customerId);
  }

  async addCustomer(payload: CreateCustomerInput): Promise<Customer> {
    const now = new Date().toISOString();
    const customer: Customer = {
      id: crypto.randomUUID(),
      name: payload.name.trim(),
      mobile: payload.mobile?.trim() || undefined,
      photoDataUrl: payload.photoDataUrl,
      createdAt: now,
      updatedAt: now,
    };

    const next = [customer, ...this.snapshot];
    await this.persist(next);
    return customer;
  }

  async updateCustomer(customerId: string, payload: CreateCustomerInput): Promise<void> {
    const next = this.snapshot.map((item) => {
      if (item.id !== customerId) {
        return item;
      }

      return {
        ...item,
        name: payload.name.trim(),
        mobile: payload.mobile?.trim() || undefined,
        photoDataUrl: payload.photoDataUrl,
        updatedAt: new Date().toISOString(),
      };
    });

    await this.persist(next);
  }

  async deleteCustomer(customerId: string): Promise<void> {
    const next = this.snapshot.filter((item) => item.id !== customerId);
    await this.persist(next);
    await this.transactionService.deleteByCustomer(customerId);
  }

  private async persist(next: Customer[]): Promise<void> {
    this.customersSubject.next(next);
    await this.storage.set(CUSTOMERS_KEY, next);
  }
}
