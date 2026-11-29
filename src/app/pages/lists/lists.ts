import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { SidebarComponent } from '../../shared/presentation/components/sidebar/sidebar';
import { PreciazoApiService } from '../../core/preciazo-api.service';

export interface ProductItem {
  id: number;
  name: string;
  qtyPill: string;
  unitPrice: string;
  price: number;
  checked: boolean;
}

export interface SavedListItem {
  id: number;
  name: string;
  tag: string;
  tagType: 'clonable' | 'borrador';
  budget: number;
}

@Component({
  selector: 'app-lists',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatIconModule, SidebarComponent],
  templateUrl: './lists.html',
  styleUrl: './lists.css',
})
export class Lists implements OnInit {
  private readonly api = inject(PreciazoApiService);

  activeTab: 'activa' | 'guardadas' = 'activa';
  activeListId: number | null = null;

  budgetLimit = 150.0;
  budgetInput = 150.0;
  isEditingBudget = false;

  isShoppingMode = false;
  showSubstituteCard = true;
  isAddingProduct = false;

  newProdName = '';
  newProdQty = 1;
  newProdPrice: number | null = null;

  products: ProductItem[] = [
    { id: 1, name: 'Arroz Extra', qtyPill: '2 kg', unitPrice: 'S/ 3.90 c/u', price: 7.8, checked: false },
    { id: 2, name: 'Aceite Vegetal 1L', qtyPill: '1 unid.', unitPrice: 'S/ 8.90 c/u', price: 8.9, checked: true },
    { id: 3, name: 'Azúcar Rubia 1kg', qtyPill: '1 unid.', unitPrice: 'S/ 4.50 c/u', price: 4.5, checked: false },
    { id: 4, name: 'Leche Evaporada', qtyPill: '3 latas', unitPrice: 'S/ 3.20 c/u', price: 9.6, checked: true },
    { id: 5, name: 'Fideos Spaghetti', qtyPill: '2 paq.', unitPrice: 'S/ 2.80 c/u', price: 5.6, checked: false },
    { id: 6, name: 'Detergente 500g', qtyPill: '1 unid.', unitPrice: 'S/ 6.90 c/u', price: 6.9, checked: false },
    { id: 7, name: 'Pan de Molde', qtyPill: '1 unid.', unitPrice: 'S/ 7.50 c/u', price: 7.5, checked: false },
  ];

  savedLists: SavedListItem[] = [
    { id: 101, name: 'Desayuno Semanal', tag: 'Plantilla clonable', tagType: 'clonable', budget: 80.0 },
    { id: 102, name: 'Limpieza del Hogar', tag: 'Borrador', tagType: 'borrador', budget: 60.0 },
  ];

  ngOnInit(): void {
    this.api.getShoppingLists().subscribe({
      next: (lists) => {
        if (lists.length > 0) {
          this.activeListId = lists[0].id;
          this.savedLists = lists.map((l) => ({
            id: l.id,
            name: l.name,
            tag: l.status,
            tagType: 'clonable',
            budget: this.budgetLimit,
          }));
          this.loadActiveListDetails(lists[0].id);
        } else {
          this.api.createShoppingList('Canasta Quincenal', 'PEN').subscribe({
            next: (created) => {
              this.activeListId = created.id;
              this.loadActiveListDetails(created.id);
            },
            error: () => {},
          });
        }
      },
      error: () => {},
    });
  }

  private loadActiveListDetails(listId: number): void {
    this.api.getBudget(listId).subscribe({
      next: (res) => {
        this.budgetLimit = res.budgetLimit;
        this.budgetInput = res.budgetLimit;
      },
      error: () => {},
    });
    this.api.getShoppingListItems(listId).subscribe({
      next: (items) => {
        if (items.length > 0) {
          this.products = items.map((i) => ({
            id: i.id,
            name: i.productName,
            qtyPill: `${i.quantity} ${i.unitLabel}`,
            unitPrice: `S/ ${i.unitPrice.toFixed(2)} c/u`,
            price: i.subtotal,
            checked: i.checked,
          }));
        }
      },
      error: () => {},
    });
  }

  get totalAmount(): number {
    return Number(this.products.reduce((acc, p) => acc + p.price, 0).toFixed(2));
  }

  get cartTotal(): number {
    return Number(
      this.products
        .filter((p) => p.checked)
        .reduce((acc, p) => acc + p.price, 0)
        .toFixed(2),
    );
  }

  get spentAmount(): number {
    return this.cartTotal > 0 ? this.cartTotal : 18.5;
  }

  get reservedAmount(): number {
    const reserved = this.totalAmount - this.spentAmount;
    return reserved > 0 ? Number(reserved.toFixed(2)) : 0;
  }

  get spentPercentage(): number {
    return (this.spentAmount / this.budgetLimit) * 100;
  }

  get reservedPercentage(): number {
    return (this.reservedAmount / this.budgetLimit) * 100;
  }

  toggleEditBudget(): void {
    this.isEditingBudget = !this.isEditingBudget;
    if (this.isEditingBudget) {
      this.budgetInput = this.budgetLimit;
    }
  }

  saveBudget(): void {
    if (this.budgetInput && this.budgetInput > 0) {
      const nextBudget = Number(this.budgetInput);
      this.budgetLimit = nextBudget;
      this.isEditingBudget = false;
      if (this.activeListId != null) {
        this.api.updateBudget(this.activeListId, nextBudget).subscribe({ error: () => {} });
      }
    }
  }

  toggleShoppingMode(): void {
    this.isShoppingMode = !this.isShoppingMode;
  }

  applySubstitute(): void {
    const itemIndex = this.products.findIndex((p) => p.name.includes('Detergente'));
    if (itemIndex !== -1) {
      this.products[itemIndex] = {
        id: this.products[itemIndex].id,
        name: 'Detergente Genérico 500g',
        qtyPill: '1 unid.',
        unitPrice: 'S/ 4.50 c/u',
        price: 4.5,
        checked: false,
      };
    }
    this.showSubstituteCard = false;
  }

  dismissSubstitute(): void {
    this.showSubstituteCard = false;
  }

  removeProduct(id: number): void {
    this.products = this.products.filter((p) => p.id !== id);
    if (this.activeListId != null) {
      this.api.deleteShoppingListItem(this.activeListId, id).subscribe({ error: () => {} });
    }
  }

  saveNewProduct(): void {
    if (this.newProdName.trim() && this.newProdPrice !== null && this.newProdPrice > 0) {
      const name = this.newProdName.trim();
      const qty = this.newProdQty || 1;
      const unitPrice = this.newProdPrice;
      const calculatedPrice = Number((unitPrice * qty).toFixed(2));

      if (this.activeListId != null) {
        this.api
          .addShoppingListItem(this.activeListId, { productName: name, quantity: qty, unitLabel: 'unid.', unitPrice })
          .subscribe({
            next: (saved) => {
              this.products.push({
                id: saved.id,
                name: saved.productName,
                qtyPill: `${saved.quantity} ${saved.unitLabel}`,
                unitPrice: `S/ ${saved.unitPrice.toFixed(2)} c/u`,
                price: saved.subtotal,
                checked: saved.checked,
              });
            },
            error: () => {
              this.products.push({
                id: Date.now(),
                name,
                qtyPill: `${qty} unid.`,
                unitPrice: `S/ ${unitPrice.toFixed(2)} c/u`,
                price: calculatedPrice,
                checked: false,
              });
            },
          });
      } else {
        this.products.push({
          id: Date.now(),
          name,
          qtyPill: `${qty} unid.`,
          unitPrice: `S/ ${unitPrice.toFixed(2)} c/u`,
          price: calculatedPrice,
          checked: false,
        });
      }
      this.newProdName = '';
      this.newProdQty = 1;
      this.newProdPrice = null;
      this.isAddingProduct = false;
    }
  }

  useSavedList(list: SavedListItem): void {
    this.activeListId = list.id;
    this.activeTab = 'activa';
    this.loadActiveListDetails(list.id);
  }
}
