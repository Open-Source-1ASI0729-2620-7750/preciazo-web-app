import { ChangeDetectorRef, Component, OnInit, effect, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { SidebarComponent } from '../../shared/presentation/components/sidebar/sidebar';
import { BasketComparisonDto, PreciazoApiService } from '../../core/preciazo-api.service';
import { ShoppingStore } from '../../shopping/application/shopping.store';
import { ShoppingListItem } from '../../shopping/domain/model/shopping-list-item.entity';

export interface StoreOfferCell {
  storeName: string;
  price: number;
  lineTotal: number;
  unitPrice: string;
  statusKey: 'available' | 'lowStock' | 'outOfStock';
  statusClass: string;
  isBest: boolean;
  isUnavailable: boolean;
}

export interface ComparisonRow {
  name: string;
  unit: string;
  quantity: number;
  offersByStore: Record<string, StoreOfferCell>;
}

export interface StoreSummaryView {
  rank: string;
  name: string;
  total: number;
  availableItems: number;
  totalItems: number;
  isBest: boolean;
  isPartial: boolean;
}

@Component({
  selector: 'app-compare',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, TranslatePipe, SidebarComponent],
  templateUrl: './compare.html',
  styleUrl: './compare.css',
})
export class Compare implements OnInit {
  private readonly api = inject(PreciazoApiService);
  private readonly cdr = inject(ChangeDetectorRef);
  protected readonly shoppingStore = inject(ShoppingStore);

  showFilters = false;
  showUnitPrice = false;
  maxRadius = 2;

  stores = [
    { name: 'Metro', active: true },
    { name: 'Tottus', active: true },
    { name: 'Wong', active: true },
    { name: 'Plaza Vea', active: false },
  ];

  isLoading = true;
  comparisonError = '';
  usingCatalogFallback = false;
  activeListName = '';

  storeSummaries: StoreSummaryView[] = [];
  comparisonData: ComparisonRow[] = [];

  showReportModal = false;
  reportStore = 'Metro';
  reportProduct = '';
  reportPrice: number | null = null;
  reportSuccessMessage = '';
  reportErrorMessage = '';

  private latestApiResponse: BasketComparisonDto | null = null;

  constructor() {
    effect(() => {
      const lists = this.shoppingStore.lists();
      const activeId = this.shoppingStore.activeListId();
      const activeItems = this.shoppingStore.items();
      const activeList = lists.find((l) => l.id === activeId) ?? lists[0];
      this.activeListName = activeList?.name ?? '';
      if (this.latestApiResponse) {
        this.rebuildViewFromResponse(this.latestApiResponse, activeItems);
        this.cdr.markForCheck();
      }
    });
  }

  ngOnInit(): void {
    if (this.shoppingStore.lists().length === 0) {
      this.shoppingStore.loadLists();
    }
    this.loadComparison();
  }

  loadComparison(): void {
    this.isLoading = true;
    this.comparisonError = '';
    const activeStores = this.stores.filter((s) => s.active).map((s) => s.name);

    this.api.compareBasket(this.maxRadius, activeStores).subscribe({
      next: (res) => {
        this.latestApiResponse = res;
        this.isLoading = false;
        this.comparisonError = '';
        this.rebuildViewFromResponse(res, this.shoppingStore.items());
        this.cdr.markForCheck();
      },
      error: () => {
        this.isLoading = false;
        this.latestApiResponse = null;
        this.storeSummaries = [];
        this.comparisonData = [];
        this.comparisonError = 'compare.loadError';
        this.cdr.markForCheck();
      },
    });
  }

  private rebuildViewFromResponse(res: BasketComparisonDto, listItems: ShoppingListItem[]): void {
    const rankings = res.storeRankings ?? [];
    const apiItems = res.items ?? [];

    const matchedPairs: Array<{ apiItem: BasketComparisonDto['items'][number]; quantity: number }> = [];
    if (listItems.length > 0) {
      for (const li of listItems) {
        const match = this.findMatchingCatalogItem(li.productName, apiItems);
        if (match) {
          matchedPairs.push({ apiItem: match, quantity: Math.max(1, li.quantity || 1) });
        }
      }
    }

    const useMatched = matchedPairs.length > 0;
    this.usingCatalogFallback = listItems.length > 0 && !useMatched;

    const sourceRows = useMatched
      ? matchedPairs
      : apiItems.map((apiItem) => ({ apiItem, quantity: 1 }));

    const orderedStores = rankings.slice(0, 4);
    const storeNames = orderedStores.map((r) => r.storeName);

    const rows: ComparisonRow[] = sourceRows.map(({ apiItem, quantity }) => {
      const offersByStore: Record<string, StoreOfferCell> = {};
      for (const storeName of storeNames) {
        const offer = apiItem.offers?.find((o) => o.storeName === storeName);
        if (!offer || this.isOutOfStock(offer.status) || offer.price <= 0) {
          offersByStore[storeName] = {
            storeName,
            price: 0,
            lineTotal: 0,
            unitPrice: '—',
            statusKey: 'outOfStock',
            statusClass: 'status-agotado',
            isBest: false,
            isUnavailable: true,
          };
        } else {
          const statusKey = this.mapStatusKey(offer.status);
          offersByStore[storeName] = {
            storeName,
            price: offer.price,
            lineTotal: Number((offer.price * quantity).toFixed(2)),
            unitPrice: offer.unitPriceLabel || `S/ ${offer.price.toFixed(2)}`,
            statusKey,
            statusClass: statusKey === 'lowStock' ? 'status-stock-bajo' : 'status-disponible',
            isBest: offer.bestPrice,
            isUnavailable: false,
          };
        }
      }
      return {
        name: apiItem.productName,
        unit: apiItem.unit,
        quantity,
        offersByStore,
      };
    });

    this.comparisonData = rows;

    if (!this.reportProduct && rows.length > 0) {
      this.reportProduct = rows[0].name;
    }

    const totalItems = rows.length;
    const computedSummaries: StoreSummaryView[] = orderedStores.map((r) => {
      if (!useMatched) {
        return {
          rank: `#${r.rank} · ${r.distanceKm} km`,
          name: r.storeName,
          total: Number(r.basketTotal.toFixed(2)),
          availableItems: r.availableItems,
          totalItems: r.totalItems,
          isBest: r.bestOption,
          isPartial: r.availableItems < r.totalItems,
        };
      }

      let sum = 0;
      let available = 0;
      for (const row of rows) {
        const cell = row.offersByStore[r.storeName];
        if (cell && !cell.isUnavailable) {
          sum += cell.lineTotal;
          available += 1;
        }
      }
      return {
        rank: `#${r.rank} · ${r.distanceKm} km`,
        name: r.storeName,
        total: Number(sum.toFixed(2)),
        availableItems: available,
        totalItems,
        isBest: false,
        isPartial: available < totalItems,
      };
    });

    if (useMatched && computedSummaries.length > 0) {
      computedSummaries.sort((a, b) => {
        if (a.isPartial !== b.isPartial) return a.isPartial ? 1 : -1;
        return a.total - b.total;
      });
      computedSummaries.forEach((s, idx) => {
        const original = orderedStores.find((o) => o.storeName === s.name);
        s.rank = `#${idx + 1} · ${original?.distanceKm ?? 0} km`;
        s.isBest = idx === 0 && s.availableItems > 0;
      });
    }

    this.storeSummaries = computedSummaries;
  }

  private findMatchingCatalogItem(
    listProductName: string,
    apiItems: BasketComparisonDto['items'],
  ): BasketComparisonDto['items'][number] | undefined {
    const norm = this.normalize(listProductName);
    if (!norm) return undefined;
    return (
      apiItems.find((i) => this.normalize(i.productName) === norm) ??
      apiItems.find((i) => {
        const candidate = this.normalize(i.productName);
        return candidate.includes(norm) || norm.includes(candidate);
      })
    );
  }

  private normalize(value: string): string {
    return (value ?? '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }

  private isOutOfStock(status: string): boolean {
    const s = (status ?? '').toLowerCase();
    return s.includes('agot') || s.includes('out');
  }

  private mapStatusKey(status: string): 'available' | 'lowStock' | 'outOfStock' {
    const s = (status ?? '').toLowerCase();
    if (s.includes('agot') || s.includes('out')) return 'outOfStock';
    if (s.includes('bajo') || s.includes('low')) return 'lowStock';
    return 'available';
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
    if (!this.reportProduct && this.comparisonData.length > 0) {
      this.reportProduct = this.comparisonData[0].name;
    }
  }

  closeReportModal(): void {
    this.showReportModal = false;
  }

  submitReport(): void {
    if (this.reportPrice && this.reportPrice > 0 && this.reportProduct) {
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
            this.reportErrorMessage = 'compare.reportError';
            this.cdr.markForCheck();
          },
        });
    }
  }

  private finishReport(): void {
    this.reportSuccessMessage = 'compare.reportSuccess';
    this.cdr.markForCheck();
    setTimeout(() => {
      this.showReportModal = false;
      this.reportPrice = null;
      this.reportSuccessMessage = '';
      this.cdr.markForCheck();
    }, 1000);
  }

  downloadPDFSummary(): void {
    window.print();
  }
}
