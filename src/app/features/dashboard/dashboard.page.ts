import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { CustomerService } from '../../core/services/customer.service';
import { TransactionService } from '../../core/services/transaction.service';
import { I18nService } from '../../core/services/i18n.service';
import { ThemeService } from '../../core/services/theme.service';
import { Customer } from '../../core/models/customer.model';
import { InrCurrencyPipe } from '../../shared/pipes/inr-currency.pipe';
import { TPipe } from '../../shared/pipes/t.pipe';
import { LanguagePickerComponent } from '../../shared/components/language-picker/language-picker.component';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, RouterModule, InrCurrencyPipe, TPipe, LanguagePickerComponent],
})
export class DashboardPage implements OnInit {
  customers: Customer[] = [];
  totalCustomers = 0;
  totalUdhar = 0;
  isHeaderCompact = false;

  constructor(
    private readonly customerService: CustomerService,
    private readonly transactionService: TransactionService,
    public readonly i18n: I18nService,
    public readonly theme: ThemeService,
  ) {}

  ngOnInit(): void {
    this.customerService.customers$.subscribe((customers) => {
      this.customers = customers;
      this.totalCustomers = customers.length;
    });

    this.transactionService.transactions$.subscribe(() => {
      this.totalUdhar = this.transactionService.getTotalUdhar();
    });
  }

  onContentScroll(event: CustomEvent): void {
    const scrollTop = (event.detail as { scrollTop?: number }).scrollTop ?? 0;
    this.isHeaderCompact = scrollTop > 56;
  }
}
