import { Injectable } from '@angular/core';
import { Customer } from '../models/customer.model';

@Injectable({
  providedIn: 'root',
})
export class WhatsappService {
  buildReminderLink(customer: Customer, balance: number): string | null {
    if (!customer.mobile) {
      return null;
    }

    const cleaned = customer.mobile.replace(/\D/g, '');
    if (!cleaned) {
      return null;
    }

    const withCountryCode = cleaned.startsWith('91') ? cleaned : `91${cleaned}`;
    const text = `Namaste ${customer.name}, aapka baki udhar INR ${Math.max(
      0,
      Math.round(balance),
    )} hai. Kripya bhugtan karein. - Dhanyavaad`;

    return `https://wa.me/${withCountryCode}?text=${encodeURIComponent(text)}`;
  }

  openReminder(customer: Customer, balance: number): void {
    const link = this.buildReminderLink(customer, balance);
    if (!link) {
      return;
    }

    window.open(link, '_blank');
  }
}
