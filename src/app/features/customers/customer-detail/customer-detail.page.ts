import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonicModule, AlertController } from '@ionic/angular';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CustomerService } from '../../../core/services/customer.service';
import { TransactionService, CreateTransactionInput } from '../../../core/services/transaction.service';
import { WhatsappService } from '../../../core/services/whatsapp.service';
import { Customer } from '../../../core/models/customer.model';
import { Transaction } from '../../../core/models/transaction.model';
import { I18nService } from '../../../core/services/i18n.service';
import { ThemeService } from '../../../core/services/theme.service';
import { InrCurrencyPipe } from '../../../shared/pipes/inr-currency.pipe';
import { TPipe } from '../../../shared/pipes/t.pipe';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LanguagePickerComponent } from '../../../shared/components/language-picker/language-picker.component';

interface LedgerEntry {
  transaction: Transaction;
  balanceAfter: number;
  actionLabel: string;
  detailLabel: string;
}

type LedgerFilterType = 'ALL' | 'CREDIT' | 'PAYMENT';

@Component({
  selector: 'app-customer-detail',
  templateUrl: './customer-detail.page.html',
  styleUrls: ['./customer-detail.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonicModule,
    ReactiveFormsModule,
    RouterModule,
    DatePipe,
    InrCurrencyPipe,
    TPipe,
    EmptyStateComponent,
    LanguagePickerComponent,
  ],
})
export class CustomerDetailPage implements OnInit {
  customer: Customer | undefined;
  transactions: Transaction[] = [];
  ledgerEntries: LedgerEntry[] = [];
  filteredLedgerEntries: LedgerEntry[] = [];
  totalCustomers = 0;
  totalUdhar = 0;
  balance = 0;
  totalCredit = 0;
  totalPayment = 0;
  historySearchText = '';
  activeFilter: LedgerFilterType = 'ALL';
  isTransactionModalOpen = false;
  isHeaderCompact = false;
  transactionForm: FormGroup;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly customerService: CustomerService,
    private readonly transactionService: TransactionService,
    private readonly whatsappService: WhatsappService,
    private readonly alertController: AlertController,
    private readonly fb: FormBuilder,
    public readonly i18n: I18nService,
    public readonly theme: ThemeService,
  ) {
    this.transactionForm = this.fb.group({
      type: ['CREDIT', Validators.required],
      amount: ['', [Validators.required, Validators.min(1)]],
      date: [new Date().toISOString().split('T')[0], Validators.required],
      note: [''],
    });
  }

  ngOnInit(): void {
    const customerId = this.route.snapshot.paramMap.get('id');
    if (!customerId) {
      return;
    }

    this.customer = this.customerService.getById(customerId);
    this.totalCustomers = this.customerService.snapshot.length;
    this.totalUdhar = this.transactionService.getTotalUdhar();

    this.transactionService.transactions$.subscribe(() => {
      this.totalUdhar = this.transactionService.getTotalUdhar();
      this.loadLedger(customerId);
    });

    this.customerService.customers$.subscribe((customers) => {
      this.totalCustomers = customers.length;
      this.customer = this.customerService.getById(customerId);
    });

    this.i18n.language$.subscribe(() => {
      this.loadLedger(customerId);
    });

    this.route.queryParamMap.subscribe((params) => {
      if (params.get('openTransaction') === '1') {
        this.applyTransactionTypeFromQuery(params.get('type'));
        this.openTransactionModal();
      }
    });
  }

  t(key: string, params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }

  onContentScroll(event: CustomEvent): void {
    const scrollTop = (event.detail as { scrollTop?: number }).scrollTop ?? 0;
    this.isHeaderCompact = scrollTop > 56;
  }

  async addTransaction(): Promise<void> {
    if (this.transactionForm.invalid || !this.customer) {
      return;
    }

    const payload: CreateTransactionInput = {
      customerId: this.customer.id,
      type: this.transactionForm.value.type,
      amount: Number(this.transactionForm.value.amount),
      date: new Date(this.transactionForm.value.date).toISOString(),
      note: this.transactionForm.value.note || undefined,
    };

    await this.transactionService.addTransaction(payload);
    this.transactionForm.reset({
      type: 'CREDIT',
      date: new Date().toISOString().split('T')[0],
      note: '',
    });
    this.isTransactionModalOpen = false;
  }

  async deleteTransaction(transaction: Transaction): Promise<void> {
    const alert = await this.alertController.create({
      header: this.t('alerts.deleteCustomerHeader'),
      message: this.t('alerts.deleteTransactionMessage'),
      buttons: [
        {
          text: this.t('alerts.no'),
          role: 'cancel',
        },
        {
          text: this.t('alerts.yesDelete'),
          handler: async () => {
            await this.transactionService.deleteTransaction(transaction.id);
          },
        },
      ],
    });

    await alert.present();
  }

  async deleteCustomer(): Promise<void> {
    if (!this.customer) {
      return;
    }

    const alert = await this.alertController.create({
      header: this.t('alerts.deleteCustomerHeader'),
      message: `${this.t('alerts.deleteCustomerMessage', { name: this.customer.name })}<br/><br/>${this.t('alerts.deleteCustomerHardConfirm')}`,
      buttons: [
        {
          text: this.t('alerts.no'),
          role: 'cancel',
        },
        {
          text: this.t('alerts.yesDelete'),
          role: 'destructive',
          handler: async () => {
            if (!this.customer) {
              return;
            }

            await this.customerService.deleteCustomer(this.customer.id);
            void this.router.navigate(['/customers']);
          },
        },
      ],
    });

    await alert.present();
  }

  sendWhatsappReminder(): void {
    if (!this.customer) {
      return;
    }

    this.whatsappService.openReminder(this.customer, this.balance);
  }

  openTransactionModal(): void {
    this.isTransactionModalOpen = true;
  }

  onHistorySearchInput(event: Event): void {
    const target = event.target as HTMLIonSearchbarElement & { value?: string | null };
    this.historySearchText = (target.value || '').trim().toLowerCase();
    this.applyLedgerFilters();
  }

  setActiveFilter(filter: LedgerFilterType): void {
    this.activeFilter = filter;
    this.applyLedgerFilters();
  }

  closeTransactionModal(): void {
    this.isTransactionModalOpen = false;
    this.transactionForm.reset({
      type: 'CREDIT',
      date: new Date().toISOString().split('T')[0],
      note: '',
    });

    if (this.route.snapshot.queryParamMap.get('openTransaction') === '1') {
      void this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { openTransaction: null, type: null },
        queryParamsHandling: 'merge',
        replaceUrl: true,
      });
    }
  }

  getTransactionBadgeColor(type: string): string {
    return type === 'CREDIT' ? 'danger' : 'success';
  }

  getTransactionIcon(type: string): string {
    return type === 'CREDIT' ? 'arrow-down-outline' : 'arrow-up-outline';
  }

  private loadLedger(customerId: string): void {
    this.transactions = this.transactionService.getByCustomer(customerId);
    this.balance = this.transactionService.getCustomerBalance(customerId);
    this.totalCredit = this.transactions
      .filter((item) => item.type === 'CREDIT')
      .reduce((total, item) => total + item.amount, 0);
    this.totalPayment = this.transactions
      .filter((item) => item.type === 'PAYMENT')
      .reduce((total, item) => total + item.amount, 0);

    const chronologicalTransactions = [...this.transactions].sort(
      (first, second) => +new Date(first.date) - +new Date(second.date),
    );

    let runningBalance = 0;
    this.ledgerEntries = chronologicalTransactions
      .map((transaction) => {
        runningBalance += transaction.type === 'CREDIT' ? transaction.amount : -transaction.amount;

        return {
          transaction,
          balanceAfter: runningBalance,
          actionLabel: transaction.type === 'CREDIT' ? this.t('ledger.creditAction') : this.t('ledger.paymentAction'),
          detailLabel:
            transaction.note?.trim() ||
            (transaction.type === 'CREDIT' ? this.t('ledger.creditFallback') : this.t('ledger.paymentFallback')),
        };
      })
      .reverse();

    this.applyLedgerFilters();
  }

  private applyLedgerFilters(): void {
    this.filteredLedgerEntries = this.ledgerEntries.filter((entry) => {
      const matchesType = this.activeFilter === 'ALL' || entry.transaction.type === this.activeFilter;
      const searchBase = [
        entry.actionLabel,
        entry.detailLabel,
        entry.transaction.note || '',
        entry.transaction.amount.toString(),
        new Date(entry.transaction.date).toLocaleDateString(this.i18n.currentLocale),
      ]
        .join(' ')
        .toLowerCase();
      const matchesSearch = !this.historySearchText || searchBase.includes(this.historySearchText);

      return matchesType && matchesSearch;
    });
  }

  private applyTransactionTypeFromQuery(type: string | null): void {
    if (type === 'CREDIT' || type === 'PAYMENT') {
      this.transactionForm.patchValue({ type });
    }
  }
}
