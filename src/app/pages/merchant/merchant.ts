import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MerchantAnalyticsDto, PreciazoApiService } from '../../core/preciazo-api.service';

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
  imports: [CommonModule, FormsModule, RouterLink, MatIconModule],
  templateUrl: './merchant.html',
  styleUrl: './merchant.css',
})
export class Merchant implements OnInit {
  private readonly api = inject(PreciazoApiService);

  activeTab: 'metrics' | 'inventory' | 'promotions' | 'data' = 'metrics';
  analytics: MerchantAnalyticsDto | null = null;

  storeData = {
    businessName: 'Bodega Don Alberto S.A.C.',
    address: 'Calle San Martín 380, Miraflores',
    phone: '+51 1 610-8888',
    ruc: '20601234567',
    scheduleWeek: '08:00 – 22:00',
    scheduleSat: '08:00 – 21:00',
    scheduleSun: '09:00 – 19:00',
  };

  inventory: InventoryItem[] = [
    { id: 1, name: 'Leche Evaporada', category: 'Lácteos', status: 'Disponible', price: 3.2, unitText: 'S/ 3.20 / unid.' },
    { id: 2, name: 'Arroz Extra', category: 'Granos', status: 'Disponible', price: 7.6, unitText: 'S/ 7.60 / unid.' },
    { id: 3, name: 'Aceite Vegetal 1L', category: 'Abarrotes', status: 'Disponible', price: 8.7, unitText: 'S/ 8.70 / unid.' },
    { id: 4, name: 'Azúcar Rubia 1kg', category: 'Abarrotes', status: 'Disponible', price: 4.5, unitText: 'S/ 4.50 / unid.' },
    { id: 5, name: 'Detergente 500g', category: 'Limpieza', status: 'Agotado', price: 6.9, unitText: 'S/ 6.90 / unid.' },
  ];

  promotions: PromotionItem[] = [
    { id: 1, productName: 'Aceite Vegetal 1L', promoPrice: 7.5, originalPrice: 8.9, discountBadge: '-16%', expiredText: 'Activa', consultsText: '124 consultas' },
    { id: 2, productName: 'Arroz Extra 2kg', promoPrice: 6.9, originalPrice: 7.8, discountBadge: '-12%', expiredText: 'Activa', consultsText: '89 consultas' },
  ];

  showNewPromoModal = false;
  newPromoProduct = 'Leche Evaporada';
  newPromoPrice: number | null = null;
  newPromoStartDate = '';
  newPromoEndDate = '';

  ngOnInit(): void {
    this.api.getMerchantStore().subscribe({
      next: (s) => {
        this.storeData = {
          businessName: s.businessName,
          address: s.address,
          phone: s.phone,
          ruc: s.ruc,
          scheduleWeek: s.scheduleWeek,
          scheduleSat: s.scheduleSat,
          scheduleSun: s.scheduleSun,
        };
      },
      error: () => {},
    });

    this.api.getMerchantInventory().subscribe({
      next: (items) => {
        if (!items?.length) return;
        this.inventory = items.map((i) => ({
          id: i.id,
          name: i.productName,
          category: i.category,
          status: i.status === 'AVAILABLE' ? 'Disponible' : 'Agotado',
          price: i.price,
          unitText: i.unitText,
        }));
      },
      error: () => {},
    });

    this.api.getMerchantPromotions().subscribe({
      next: (promos) => {
        if (!promos?.length) return;
        this.promotions = promos.map((p) => ({
          id: p.id,
          productName: p.productName,
          promoPrice: p.promoPrice,
          originalPrice: p.originalPrice,
          discountBadge: `-${p.discountPercent}%`,
          expiredText: p.status === 'ACTIVE' ? 'Activa' : 'Expirada',
          consultsText: `${p.consultsCount} consultas`,
        }));
      },
      error: () => {},
    });

    this.api.getMerchantAnalytics().subscribe({
      next: (a) => (this.analytics = a),
      error: () => {},
    });
  }

  setTab(tab: 'metrics' | 'inventory' | 'promotions' | 'data'): void {
    this.activeTab = tab;
  }

  toggleStatus(item: InventoryItem): void {
    item.status = item.status === 'Disponible' ? 'Agotado' : 'Disponible';
    const backendStatus = item.status === 'Disponible' ? 'AVAILABLE' : 'OUT_OF_STOCK';
    this.api.updateMerchantInventory(item.id, { status: backendStatus }).subscribe({ error: () => {} });
  }

  saveStoreProfile(): void {
    this.api.updateMerchantStore(this.storeData).subscribe({ error: () => {} });
  }

  savePromotion(): void {
    if (this.newPromoPrice && this.newPromoPrice > 0) {
      const promoPrice = Number(this.newPromoPrice.toFixed(2));
      this.api
        .createMerchantPromotion({
          productName: this.newPromoProduct,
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
              expiredText: 'Activa',
              consultsText: '0 consultas',
            });
          },
          error: () => {
            this.promotions.unshift({
              id: Date.now(),
              productName: this.newPromoProduct,
              promoPrice,
              originalPrice: Number((promoPrice * 1.2).toFixed(2)),
              discountBadge: '-20%',
              expiredText: 'Activa',
              consultsText: '0 consultas',
            });
          },
        });
      this.newPromoPrice = null;
      this.showNewPromoModal = false;
    }
  }

  removePromotion(id: number): void {
    this.promotions = this.promotions.filter((p) => p.id !== id);
    this.api.deleteMerchantPromotion(id).subscribe({ error: () => {} });
  }
}
