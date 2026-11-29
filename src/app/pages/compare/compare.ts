import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { SidebarComponent } from '../../shared/presentation/components/sidebar/sidebar';
import { PreciazoApiService } from '../../core/preciazo-api.service';

export interface ComparisonRow {
  name: string;
  unit: string;
  metro: { price: number; unitPrice: string; status: 'Disponible' | 'Stock Bajo' | 'Agotado'; isBest?: boolean };
  tottus: { price: number; unitPrice: string; status: 'Disponible' | 'Stock Bajo' | 'Agotado'; isBest?: boolean };
  wong: { price: number; unitPrice: string; status: 'Disponible' | 'Stock Bajo' | 'Agotado'; isBest?: boolean };
}

@Component({
  selector: 'app-compare',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatIconModule, SidebarComponent],
  templateUrl: './compare.html',
  styleUrl: './compare.css',
})
export class Compare implements OnInit {
  private readonly api = inject(PreciazoApiService);

  showFilters = false;
  showUnitPrice = false;
  maxRadius = 2;

  stores = [
    { name: 'Metro', active: true },
    { name: 'Tottus', active: true },
    { name: 'Wong', active: true },
    { name: 'Plaza Vea', active: false },
  ];

  showReportModal = false;
  reportStore = 'Metro';
  reportProduct = 'Arroz Extra 2kg';
  reportPrice: number | null = null;
  reportSuccessMessage = '';
  reportErrorMessage = '';
  comparisonError = '';

  storeSummaries = [
    { rank: '#1 · 0.3 km', name: 'Metro', total: 47.8, available: '7/7 disp.', isBest: true },
    { rank: '#2 · 1.2 km', name: 'Tottus', total: 51.2, available: '7/7 disp.', isBest: false },
    { rank: '#3 · 0.7 km', name: 'Wong', total: 54.9, available: '6/7 disp.', isBest: false },
  ];

  comparisonData: ComparisonRow[] = [
    {
      name: 'Arroz Extra 2kg',
      unit: 'kg',
      metro: { price: 7.8, unitPrice: 'S/ 3.90/kg', status: 'Disponible', isBest: true },
      tottus: { price: 8.2, unitPrice: 'S/ 4.10/kg', status: 'Disponible' },
      wong: { price: 8.6, unitPrice: 'S/ 4.30/kg', status: 'Disponible' },
    },
    {
      name: 'Aceite Vegetal 1L',
      unit: 'L',
      metro: { price: 8.9, unitPrice: 'S/ 8.90/L', status: 'Disponible', isBest: true },
      tottus: { price: 9.1, unitPrice: 'S/ 9.10/L', status: 'Disponible' },
      wong: { price: 9.5, unitPrice: 'S/ 9.50/L', status: 'Stock Bajo' },
    },
    {
      name: 'Azúcar Rubia 1kg',
      unit: 'kg',
      metro: { price: 4.5, unitPrice: 'S/ 4.50/kg', status: 'Disponible', isBest: true },
      tottus: { price: 4.8, unitPrice: 'S/ 4.80/kg', status: 'Stock Bajo' },
      wong: { price: 5.1, unitPrice: 'S/ 5.10/kg', status: 'Disponible' },
    },
    {
      name: 'Leche Evap. x3',
      unit: 'lata',
      metro: { price: 9.6, unitPrice: 'S/ 3.20/lata', status: 'Stock Bajo', isBest: true },
      tottus: { price: 10.2, unitPrice: 'S/ 3.40/lata', status: 'Disponible' },
      wong: { price: 10.8, unitPrice: 'S/ 3.60/lata', status: 'Disponible' },
    },
    {
      name: 'Fideos x2',
      unit: 'paq.',
      metro: { price: 5.6, unitPrice: 'S/ 2.80/paq.', status: 'Disponible' },
      tottus: { price: 5.2, unitPrice: 'S/ 2.60/paq.', status: 'Disponible', isBest: true },
      wong: { price: 5.8, unitPrice: 'S/ 2.90/paq.', status: 'Disponible' },
    },
    {
      name: 'Detergente 500g',
      unit: 'unid.',
      metro: { price: 6.9, unitPrice: 'S/ 6.90/unid.', status: 'Disponible', isBest: true },
      tottus: { price: 7.5, unitPrice: 'S/ 7.50/unid.', status: 'Disponible' },
      wong: { price: 7.9, unitPrice: 'S/ 7.90/unid.', status: 'Disponible' },
    },
    {
      name: 'Pan de Molde',
      unit: 'unid.',
      metro: { price: 4.5, unitPrice: 'S/ 4.50/unid.', status: 'Disponible', isBest: true },
      tottus: { price: 6.2, unitPrice: 'S/ 6.20/unid.', status: 'Disponible' },
      wong: { price: 0.0, unitPrice: '—', status: 'Agotado' },
    },
  ];

  ngOnInit(): void {
    this.loadComparison();
  }

  loadComparison(): void {
    const activeStores = this.stores.filter((s) => s.active).map((s) => s.name);
    this.api.compareBasket(this.maxRadius, activeStores).subscribe({
      next: (res) => {
        if (res.storeRankings?.length) {
          this.storeSummaries = res.storeRankings.slice(0, 3).map((r) => ({
            rank: `#${r.rank} · ${r.distanceKm} km`,
            name: r.storeName,
            total: r.basketTotal,
            available: `${r.availableItems}/${r.totalItems} disp.`,
            isBest: r.bestOption,
          }));
        }
      },
      error: () => {
        this.comparisonError = 'Could not refresh basket comparison from the server. Please retry.';
      },
    });
  }

  toggleFilters(): void {
    this.showFilters = !this.showFilters;
  }

  toggleStore(store: { name: string; active: boolean }): void {
    store.active = !store.active;
    this.loadComparison();
  }

  openReportModal(): void {
    this.showReportModal = true;
    this.reportSuccessMessage = '';
    this.reportErrorMessage = '';
  }

  closeReportModal(): void {
    this.showReportModal = false;
  }

  submitReport(): void {
    if (this.reportPrice && this.reportPrice > 0) {
      this.reportErrorMessage = '';
      this.reportSuccessMessage = '';
      this.api
        .createVerification({
          storeName: this.reportStore,
          productName: this.reportProduct,
          reportedPrice: this.reportPrice,
        })
        .subscribe({
          next: () => this.finishReport(),
          error: () => {
            this.reportErrorMessage = 'Could not submit the price report. Please retry.';
          },
        });
    }
  }

  private finishReport(): void {
    this.reportSuccessMessage = 'Report submitted to community verification.';
    setTimeout(() => {
      this.showReportModal = false;
      this.reportPrice = null;
      this.reportSuccessMessage = '';
    }, 1000);
  }

  downloadPDFSummary(): void {
    window.print();
  }
}
