import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonicModule, AlertController } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { ActivatedRoute, Router } from '@angular/router';
import { CustomerService, CreateCustomerInput } from '../../../core/services/customer.service';
import { CreateTransactionInput, TransactionService } from '../../../core/services/transaction.service';
import { Customer, CustomerWithBalance } from '../../../core/models/customer.model';
import { Transaction } from '../../../core/models/transaction.model';
import { I18nService } from '../../../core/services/i18n.service';
import { ThemeService } from '../../../core/services/theme.service';
import { InrCurrencyPipe } from '../../../shared/pipes/inr-currency.pipe';
import { TPipe } from '../../../shared/pipes/t.pipe';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LanguagePickerComponent } from '../../../shared/components/language-picker/language-picker.component';

interface CustomerWithLastTransaction extends CustomerWithBalance {
  lastTransaction?: Transaction;
}

@Component({
  selector: 'app-customer-list',
  templateUrl: './customer-list.page.html',
  styleUrls: ['./customer-list.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonicModule,
    RouterModule,
    ReactiveFormsModule,
    InrCurrencyPipe,
    TPipe,
    EmptyStateComponent,
    LanguagePickerComponent,
  ],
})
export class CustomerListPage implements OnInit {
  customers: CustomerWithLastTransaction[] = [];
  filteredCustomers: CustomerWithLastTransaction[] = [];
  totalCustomers = 0;
  totalUdhar = 0;
  isAddModalOpen = false;
  isTransactionModalOpen = false;
  isHeaderCompact = false;
  selectedCustomer: CustomerWithLastTransaction | null = null;
  addForm: FormGroup;
  transactionForm: FormGroup;
  searchText = '';
  selectedPhotoDataUrl: string | null = null;
  sourcePhotoDataUrl: string | null = null;
  private sourcePhotoImage: HTMLImageElement | null = null;
  readonly isPhotoProcessing = signal(false);
  readonly photoHint = signal('');
  readonly cropZoom = signal(1);

  constructor(
    private readonly customerService: CustomerService,
    private readonly transactionService: TransactionService,
    private readonly alertController: AlertController,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly fb: FormBuilder,
    public readonly i18n: I18nService,
    public readonly theme: ThemeService,
  ) {
    this.addForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      mobile: ['', [Validators.pattern(/^[0-9]{10}$|^$/)]],
    });

    this.transactionForm = this.fb.group({
      type: ['CREDIT', Validators.required],
      amount: ['', [Validators.required, Validators.min(1)]],
      date: [new Date().toISOString().split('T')[0], Validators.required],
      note: [''],
    });
  }

  ngOnInit(): void {
    this.customerService.customers$.subscribe(() => {
      this.totalCustomers = this.customerService.snapshot.length;
      this.loadCustomersWithBalance();
    });

    this.transactionService.transactions$.subscribe(() => {
      this.totalUdhar = this.transactionService.getTotalUdhar();
      this.loadCustomersWithBalance();
    });

    this.route.queryParamMap.subscribe((params) => {
      if (params.get('openAdd') === '1') {
        this.openAddModal();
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

  onSearchInput(event: Event): void {
    const target = event.target as HTMLIonSearchbarElement & { value?: string | null };
    this.searchText = target.value || '';
    this.filterCustomers();
  }

  onCardClick(customer: CustomerWithLastTransaction): void {
    void this.router.navigate(['/customers', customer.id]);
  }

  stopPropagation(event: Event): void {
    event.stopPropagation();
  }

  async onPhotoSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }

    if (!file.type.startsWith('image/')) {
      this.photoHint.set(this.t('customers.photoProcessError'));
      return;
    }

    this.isPhotoProcessing.set(true);
    this.photoHint.set(this.t('customers.photoProcessing'));

    try {
      this.sourcePhotoDataUrl = await this.readFileAsDataUrl(file);
      this.sourcePhotoImage = await this.loadImage(this.sourcePhotoDataUrl);
      this.cropZoom.set(1);
      this.refreshProcessedPhoto();
      this.photoHint.set(this.t('customers.photoOptimized'));
    } catch {
      this.selectedPhotoDataUrl = null;
      this.sourcePhotoDataUrl = null;
      this.sourcePhotoImage = null;
      this.photoHint.set(this.t('customers.photoProcessError'));
    } finally {
      this.isPhotoProcessing.set(false);
      input.value = '';
    }
  }

  onCropZoomInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    const next = Number(target.value || 1);
    this.cropZoom.set(Number.isFinite(next) ? next : 1);
    this.refreshProcessedPhoto();
  }

  clearSelectedPhoto(): void {
    this.selectedPhotoDataUrl = null;
    this.sourcePhotoDataUrl = null;
    this.sourcePhotoImage = null;
    this.cropZoom.set(1);
    this.photoHint.set('');
  }

  formatLastTransaction(transaction: Transaction | undefined): string {
    if (!transaction) {
      return this.t('customers.noTransactionYet');
    }

    const date = new Date(transaction.date).toLocaleDateString(this.i18n.currentLocale);
    const typeLabel =
      transaction.type === 'CREDIT'
        ? this.t('ledger.creditAction')
        : this.t('ledger.paymentAction');

    return `${this.t('customers.lastPrefix')} ${typeLabel} ${transaction.amount} (${date})`;
  }

  openTransactionModal(customer: CustomerWithLastTransaction, type: 'CREDIT' | 'PAYMENT'): void {
    this.selectedCustomer = customer;
    this.transactionForm.reset({
      type,
      amount: '',
      date: new Date().toISOString().split('T')[0],
      note: '',
    });
    this.isTransactionModalOpen = true;
  }

  closeTransactionModal(): void {
    this.isTransactionModalOpen = false;
    this.selectedCustomer = null;
    this.transactionForm.reset({
      type: 'CREDIT',
      amount: '',
      date: new Date().toISOString().split('T')[0],
      note: '',
    });
  }

  onViewFullHistory(): void {
    if (!this.selectedCustomer) {
      return;
    }

    const customerId = this.selectedCustomer.id;
    this.closeTransactionModal();
    setTimeout(() => {
      void this.router.navigate(['/customers', customerId]);
    }, 50);
  }

  async addTransaction(): Promise<void> {
    if (!this.selectedCustomer || this.transactionForm.invalid) {
      return;
    }

    const payload: CreateTransactionInput = {
      customerId: this.selectedCustomer.id,
      type: this.transactionForm.value.type,
      amount: Number(this.transactionForm.value.amount),
      date: new Date(this.transactionForm.value.date).toISOString(),
      note: this.transactionForm.value.note || undefined,
    };

    await this.transactionService.addTransaction(payload);
    this.closeTransactionModal();
  }

  async deleteCustomer(event: Event, customer: Customer): Promise<void> {
    event.stopPropagation();

    const alert = await this.alertController.create({
      header: this.t('alerts.deleteCustomerHeader'),
      message: `${this.t('alerts.deleteCustomerMessage', { name: customer.name })}<br/><br/>${this.t('alerts.deleteCustomerHardConfirm')}`,
      buttons: [
        {
          text: this.t('alerts.no'),
          role: 'cancel',
        },
        {
          text: this.t('alerts.yesDelete'),
          role: 'destructive',
          handler: async () => {
            await this.customerService.deleteCustomer(customer.id);
          },
        },
      ],
    });

    await alert.present();
  }

  async addCustomer(): Promise<void> {
    if (this.addForm.invalid) {
      return;
    }

    const payload: CreateCustomerInput = {
      name: this.addForm.value.name,
      mobile: this.addForm.value.mobile || undefined,
      photoDataUrl: this.selectedPhotoDataUrl || undefined,
    };

    await this.customerService.addCustomer(payload);
    this.addForm.reset();
    this.clearSelectedPhoto();
    this.closeAddModal();
  }

  openAddModal(): void {
    this.isAddModalOpen = true;
  }

  closeAddModal(): void {
    this.isAddModalOpen = false;
    this.addForm.reset();
    this.clearSelectedPhoto();

    if (this.route.snapshot.queryParamMap.get('openAdd') === '1') {
      void this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { openAdd: null },
        queryParamsHandling: 'merge',
        replaceUrl: true,
      });
    }
  }

  private loadCustomersWithBalance(): void {
    this.customers = this.customerService.snapshot.map((customer) => ({
      ...customer,
      balance: this.transactionService.getCustomerBalance(customer.id),
      lastTransaction: this.getLastTransaction(customer.id),
    }));

    this.filterCustomers();
  }

  private getLastTransaction(customerId: string): Transaction | undefined {
    const customerTransactions = this.transactionService.snapshot
      .filter((item) => item.customerId === customerId)
      .sort((first, second) => +new Date(second.date) - +new Date(first.date));

    return customerTransactions[0];
  }

  private filterCustomers(): void {
    if (!this.searchText.trim()) {
      this.filteredCustomers = this.customers;
      return;
    }

    const query = this.searchText.toLowerCase().trim();
    this.filteredCustomers = this.customers.filter(
      (customer) =>
        customer.name.toLowerCase().includes(query) ||
        customer.mobile?.includes(query),
    );
  }

  private readFileAsDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  }

  private loadImage(dataUrl: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Failed to load image'));
      image.src = dataUrl;
    });
  }

  private createCenterSquareCanvas(image: HTMLImageElement, outputSize: number, zoom: number): HTMLCanvasElement {
    const safeZoom = Math.max(1, Math.min(2.2, zoom));
    const srcSize = Math.floor(Math.min(image.width, image.height) / safeZoom);
    const offsetX = Math.floor((image.width - srcSize) / 2);
    const offsetY = Math.floor((image.height - srcSize) / 2);

    const canvas = document.createElement('canvas');
    canvas.width = outputSize;
    canvas.height = outputSize;
    const context = canvas.getContext('2d');

    if (!context) {
      throw new Error('Canvas context unavailable');
    }

    context.drawImage(image, offsetX, offsetY, srcSize, srcSize, 0, 0, outputSize, outputSize);
    return canvas;
  }

  private refreshProcessedPhoto(): void {
    if (!this.sourcePhotoImage) {
      return;
    }

    const canvas = this.createCenterSquareCanvas(this.sourcePhotoImage, 720, this.cropZoom());
    this.selectedPhotoDataUrl = this.compressCanvasToLimit(canvas, 260 * 1024);
  }

  private compressCanvasToLimit(canvas: HTMLCanvasElement, targetBytes: number): string {
    let quality = 0.9;
    let result = canvas.toDataURL('image/jpeg', quality);

    while (this.estimateBase64Size(result) > targetBytes && quality > 0.45) {
      quality -= 0.08;
      result = canvas.toDataURL('image/jpeg', quality);
    }

    return result;
  }

  private estimateBase64Size(dataUrl: string): number {
    const payload = dataUrl.split(',')[1] || '';
    return Math.ceil((payload.length * 3) / 4);
  }
}
