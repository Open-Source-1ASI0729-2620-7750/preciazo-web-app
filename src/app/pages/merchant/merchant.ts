import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { HttpErrorResponse } from '@angular/common/http';
import { MerchantAnalyticsDto, PreciazoApiService } from '../../core/preciazo-api.service';
import { IamStore } from '../../iam/application/iam.store';

export interface InventoryItem {
  id: number;
  name: string;
  category: string;
  status: 'Disponible' | 'Agotado';
  price: number;
  unitText: string;
  isEditingPrice?: boolean;
}

export interface PromotionItem {
  id: number;
  productName: string;
  promoPrice: number;
  originalPrice: number;
  discountBadge: string;
  expiredText: string;
  consultsText: string;
}

@Component({
  selector: 'app-merchant',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  templateUrl: './merchant.html',
  styleUrl: './merchant.css',
})
export class Merchant implements OnInit {
  private readonly api = inject(PreciazoApiService);
  private readonly iamStore = inject(IamStore);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  activeTab: 'metrics' | 'inventory' | 'promotions' | 'data' = 'metrics';
  analytics: MerchantAnalyticsDto | null = null;
  errorMessage = '';
  statusMessage = '';
  storeMissing = false;

  storeData = {
    businessName: '',
    address: '',
    phone: '',
    ruc: '',
    scheduleWeek: '08:00 - 22:00',
    scheduleSat: '08:00 - 21:00',
    scheduleSun: '09:00 - 19:00',
  };

  inventory: InventoryItem[] = [];
  promotions: PromotionItem[] = [];

  showNewPromoModal = false;
  newPromoProduct = '';
  newPromoPrice: number | null = null;
  newPromoStartDate = '';
  newPromoEndDate = '';

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.errorMessage = '';
    this.storeMissing = false;

    this.api.getMerchantStore().subscribe({
      next: (s) => {
        this.storeMissing = false;
        this.storeData = {
          businessName: s.businessName,
          address: s.address,
          phone: s.phone,
          ruc: s.ruc,
          scheduleWeek: s.scheduleWeek,
          scheduleSat: s.scheduleSat,
          scheduleSun: s.scheduleSun,
        };
        this.cdr.markForCheck();
        this.loadStoreResources();
      },
      error: (err: unknown) => {
        if (err instanceof HttpErrorResponse && err.status === 404) {
          this.storeMissing = true;
          this.activeTab = 'data';
          this.inventory = [];
          this.promotions = [];
          this.analytics = null;
          this.statusMessage = 'Complete and save your store profile to activate inventory and promotions.';
        } else {
          this.errorMessage = 'Could not load merchant store data from the server. Please retry.';
        }
        this.cdr.markForCheck();
      },
    });
  }

  private loadStoreResources(): void {
    this.api.getMerchantInventory().subscribe({
      next: (items) => {
        this.inventory = (items ?? []).map((i) => ({
          id: i.id,
          name: i.productName,
          category: i.category,
          status: i.status === 'AVAILABLE' ? 'Disponible' : 'Agotado',
          price: i.price,
          unitText: i.unitText,
        }));
        if (!this.newPromoProduct && this.inventory.length > 0) {
          this.newPromoProduct = this.inventory[0].name;
        }
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Could not load merchant inventory. Please retry.';
        this.cdr.markForCheck();
      },
    });

    this.api.getMerchantPromotions().subscribe({
      next: (promos) => {
        this.promotions = (promos ?? []).map((p) => ({
          id: p.id,
          productName: p.productName,
          promoPrice: p.promoPrice,
          originalPrice: p.originalPrice,
          discountBadge: `-${p.discountPercent}%`,
          expiredText: p.status === 'ACTIVE' ? 'Activa' : 'Expirada',
          consultsText: `${p.consultsCount} consultas`,
        }));
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Could not load merchant promotions. Please retry.';
        this.cdr.markForCheck();
      },
    });

    this.api.getMerchantAnalytics().subscribe({
      next: (a) => {
        this.analytics = a;
        this.cdr.markForCheck();
      },
      error: () => {},
    });
  }

  setTab(tab: 'metrics' | 'inventory' | 'promotions' | 'data'): void {
    this.activeTab = tab;
    this.errorMessage = '';
    this.statusMessage = '';
  }

  toggleStatus(item: InventoryItem): void {
    this.errorMessage = '';
    this.statusMessage = '';
    const nextBackendStatus = item.status === 'Disponible' ? 'OUT_OF_STOCK' : 'AVAILABLE';
    this.api.updateMerchantInventory(item.id, { status: nextBackendStatus }).subscribe({
      next: (updated) => {
        item.status = updated.status === 'AVAILABLE' ? 'Disponible' : 'Agotado';
        item.price = updated.price;
        item.unitText = updated.unitText;
        this.statusMessage = 'Inventory item updated.';
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Could not update inventory item on the server. Please retry.';
        this.cdr.markForCheck();
      },
    });
  }

  saveStoreProfile(): void {
    this.errorMessage = '';
    this.statusMessage = '';
    this.api.updateMerchantStore(this.storeData).subscribe({
      next: (saved) => {
        this.storeMissing = false;
        this.storeData = {
          businessName: saved.businessName,
          address: saved.address,
          phone: saved.phone,
          ruc: saved.ruc,
          scheduleWeek: saved.scheduleWeek,
          scheduleSat: saved.scheduleSat,
          scheduleSun: saved.scheduleSun,
        };
        this.statusMessage = 'Store profile saved.';
        this.cdr.markForCheck();
        this.loadStoreResources();
      },
      error: () => {
        this.errorMessage = 'Could not save store profile. Verify all fields and retry.';
        this.cdr.markForCheck();
      },
    });
  }

  savePromotion(): void {
    if (!this.newPromoProduct.trim() || !this.newPromoPrice || this.newPromoPrice <= 0) {
      this.errorMessage = 'Select a product and enter a valid promotional price.';
      return;
    }
    this.errorMessage = '';
    this.statusMessage = '';
    const promoPrice = Number(this.newPromoPrice.toFixed(2));
    this.api
      .createMerchantPromotion({
        productName: this.newPromoProduct.trim(),
        promoPrice,
        startDate: this.newPromoStartDate || undefined,
        endDate: this.newPromoEndDate || undefined,
      })
      .subscribe({
        next: (saved) => {
          this.promotions.unshift({
            id: saved.id,
            productName: saved.productName,
            promoPrice: saved.promoPrice,
            originalPrice: saved.originalPrice,
            discountBadge: `-${saved.discountPercent}%`,
            expiredText: saved.status === 'ACTIVE' ? 'Activa' : 'Expirada',
            consultsText: `${saved.consultsCount} consultas`,
          });
          this.newPromoPrice = null;
          this.showNewPromoModal = false;
          this.statusMessage = 'Promotion published.';
          this.cdr.markForCheck();
        },
        error: () => {
          this.errorMessage = 'Could not publish promotion on the server. Please retry.';
          this.cdr.markForCheck();
        },
      });
  }

  removePromotion(id: number): void {
    this.errorMessage = '';
    this.statusMessage = '';
    this.api.deleteMerchantPromotion(id).subscribe({
      next: () => {
        this.promotions = this.promotions.filter((p) => p.id !== id);
        this.statusMessage = 'Promotion removed.';
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Could not delete promotion on the server. Please retry.';
        this.cdr.markForCheck();
      },
    });
  }

  signOut(): void {
    this.iamStore.signOut();
    this.router.navigate(['/login']).then();
  }
}
