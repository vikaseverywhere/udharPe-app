import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'inrCurrency',
  standalone: true,
})
export class InrCurrencyPipe implements PipeTransform {
  private readonly formatter = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  });

  transform(value: number | null | undefined): string {
    const amount = Number(value || 0);
    return `Rs ${this.formatter.format(Math.round(amount))}`;
  }
}
