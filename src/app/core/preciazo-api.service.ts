import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface StoreSummaryDto {
  name: string;
  type: string;
  address: string;
  distanceKm: number;
  latitude: number;
  longitude: number;
  rating: number;
  localStore: boolean;
  productsCount: number;
  open: boolean;
}

export interface DealDto {
  id: number;
  store: string;
  productName: string;
  category: string;
  price: number;
  oldPrice: number;
  discountBadge: string;
}

export interface BasketComparisonDto {
  storeRankings: Array<{
    rank: number;
    storeName: string;
    distanceKm: number;
    basketTotal: number;
    availableItems: number;
    totalItems: number;
    bestOption: boolean;
  }>;
  items: Array<{
    productName: string;
    unit: string;
    offers: Array<{
      storeName: string;
      price: number;
      unitPriceLabel: string;
      status: string;
      bestPrice: boolean;
    }>;
  }>;
}

export interface ShoppingListDto {
  id: number;
  ownerId: number;
  name: string;
  currency: string;
  status: string;
  createdAt: string;
  version: number;
}

export interface ShoppingListItemDto {
  id: number;
  shoppingListId: number;
  productName: string;
  quantity: number;
  unitLabel: string;
  unitPrice: number;
  subtotal: number;
  checked: boolean;
}

export interface OptimizedRouteDto {
  transportMode: string;
  totalDistanceKm: number;
  totalTimeMinutes: number;
  totalSavings: number;
  routingSource: string;
  stops: Array<{
    id: number;
    order: number;
    colorClass: string;
    name: string;
    address: string;
    distanceKm: number;
    itemsCount: number;
    savings: number;
    travelTimeMinutes: number;
    closed: boolean;
    latitude: number;
    longitude: number;
    products: string[];
  }>;
}

export interface VerificationReportDto {
  id: number;
  storeName: string;
  productName: string;
  publishedPrice: number;
  reportedPrice: number;
  confirmationsCount: number;
  rejectionsCount: number;
  status: 'PENDING' | 'CONFIRMED' | 'REJECTED';
  createdAt: string;
}

export interface MerchantStoreDto {
  id: number;
  businessName: string;
  ruc: string;
  address: string;
  phone: string;
  scheduleWeek: string;
  scheduleSat: string;
  scheduleSun: string;
}

export interface MerchantInventoryDto {
  id: number;
  storeId: number;
  productName: string;
  category: string;
  price: number;
  unitText: string;
  status: 'AVAILABLE' | 'OUT_OF_STOCK';
}

export interface MerchantPromotionDto {
  id: number;
  storeId: number;
  productName: string;
  promoPrice: number;
  originalPrice: number;
  discountPercent: number;
  status: string;
  startDate: string;
  endDate: string;
  consultsCount: number;
}

export interface MerchantAnalyticsDto {
  storeName: string;
  totalInventoryItems: number;
  availableItems: number;
  outOfStockItems: number;
  activePromotions: number;
  totalPromotionConsults: number;
  pendingCommunityVerifications: number;
  estimatedMonthlyVisits: number;
}

@Injectable({ providedIn: 'root' })
export class PreciazoApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.platformProviderApiBaseUrl;

  // Catalog
  getStores(maxRadiusKm?: number): Observable<StoreSummaryDto[]> {
    let params = new HttpParams();
    if (maxRadiusKm != null) params = params.set('maxRadiusKm', maxRadiusKm);
    return this.http.get<StoreSummaryDto[]>(`${this.base}/catalog/stores`, { params });
  }

  getDeals(): Observable<DealDto[]> {
    return this.http.get<DealDto[]>(`${this.base}/catalog/deals`);
  }

  compareBasket(maxRadiusKm?: number, stores?: string[]): Observable<BasketComparisonDto> {
    let params = new HttpParams();
    if (maxRadiusKm != null) params = params.set('maxRadiusKm', maxRadiusKm);
    if (stores?.length) {
      stores.forEach((s) => (params = params.append('stores', s)));
    }
    return this.http.get<BasketComparisonDto>(`${this.base}/catalog/compare`, { params });
  }

  // Shopping Lists
  getShoppingLists(): Observable<ShoppingListDto[]> {
    return this.http.get<ShoppingListDto[]>(`${this.base}/shopping-lists`);
  }

  createShoppingList(name: string, currency = 'PEN'): Observable<ShoppingListDto> {
    return this.http.post<ShoppingListDto>(`${this.base}/shopping-lists`, { name, currency });
  }

  getShoppingListItems(listId: number): Observable<ShoppingListItemDto[]> {
    return this.http.get<ShoppingListItemDto[]>(`${this.base}/shopping-lists/${listId}/items`);
  }

  addShoppingListItem(
    listId: number,
    payload: { productName: string; quantity: number; unitLabel?: string; unitPrice: number },
  ): Observable<ShoppingListItemDto> {
    return this.http.post<ShoppingListItemDto>(`${this.base}/shopping-lists/${listId}/items`, payload);
  }

  updateShoppingListItem(
    listId: number,
    itemId: number,
    payload: { checked?: boolean; quantity?: number; unitPrice?: number; productName?: string },
  ): Observable<ShoppingListItemDto> {
    return this.http.patch<ShoppingListItemDto>(`${this.base}/shopping-lists/${listId}/items/${itemId}`, payload);
  }

  deleteShoppingListItem(listId: number, itemId: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/shopping-lists/${listId}/items/${itemId}`);
  }

  getBudget(listId: number): Observable<{ budgetLimit: number }> {
    return this.http.get<{ budgetLimit: number }>(`${this.base}/shopping-lists/${listId}/budget`);
  }

  updateBudget(listId: number, budgetLimit: number): Observable<{ budgetLimit: number }> {
    return this.http.patch<{ budgetLimit: number }>(`${this.base}/shopping-lists/${listId}/budget`, { budgetLimit });
  }

  // Route Planning (OSRM)
  optimizeRoute(transportMode: string, excludedStores: string[] = []): Observable<OptimizedRouteDto> {
    return this.http.post<OptimizedRouteDto>(`${this.base}/routes/optimize`, {
      transportMode,
      excludedStores,
    });
  }

  // Community Verification
  getVerifications(): Observable<VerificationReportDto[]> {
    return this.http.get<VerificationReportDto[]>(`${this.base}/verifications`);
  }

  createVerification(payload: {
    storeName: string;
    productName: string;
    publishedPrice?: number;
    reportedPrice: number;
  }): Observable<VerificationReportDto> {
    return this.http.post<VerificationReportDto>(`${this.base}/verifications`, payload);
  }

  confirmVerification(id: number): Observable<VerificationReportDto> {
    return this.http.post<VerificationReportDto>(`${this.base}/verifications/${id}/confirm`, {});
  }

  rejectVerification(id: number): Observable<VerificationReportDto> {
    return this.http.post<VerificationReportDto>(`${this.base}/verifications/${id}/reject`, {});
  }

  // Merchant & Analytics
  getMerchantStore(): Observable<MerchantStoreDto> {
    return this.http.get<MerchantStoreDto>(`${this.base}/merchant/store`);
  }

  updateMerchantStore(payload: Omit<MerchantStoreDto, 'id'>): Observable<MerchantStoreDto> {
    return this.http.put<MerchantStoreDto>(`${this.base}/merchant/store`, payload);
  }

  getMerchantInventory(): Observable<MerchantInventoryDto[]> {
    return this.http.get<MerchantInventoryDto[]>(`${this.base}/merchant/inventory`);
  }

  updateMerchantInventory(id: number, payload: { price?: number; status?: string }): Observable<MerchantInventoryDto> {
    return this.http.patch<MerchantInventoryDto>(`${this.base}/merchant/inventory/${id}`, payload);
  }

  getMerchantPromotions(): Observable<MerchantPromotionDto[]> {
    return this.http.get<MerchantPromotionDto[]>(`${this.base}/merchant/promotions`);
  }

  createMerchantPromotion(payload: {
    productName: string;
    promoPrice: number;
    originalPrice?: number;
    startDate?: string;
    endDate?: string;
  }): Observable<MerchantPromotionDto> {
    return this.http.post<MerchantPromotionDto>(`${this.base}/merchant/promotions`, payload);
  }

  deleteMerchantPromotion(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/merchant/promotions/${id}`);
  }

  getMerchantAnalytics(): Observable<MerchantAnalyticsDto> {
    return this.http.get<MerchantAnalyticsDto>(`${this.base}/analytics/merchant-summary`);
  }
}
