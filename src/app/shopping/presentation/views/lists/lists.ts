import { Component, OnInit, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { SidebarComponent } from '../../../../shared/presentation/components/sidebar/sidebar';
import { ShoppingStore } from '../../../application/shopping.store';
import { AddShoppingListItemCommand } from '../../../domain/model/add-shopping-list-item.command';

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
}

@Component({
  selector: 'app-lists',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, TranslatePipe, SidebarComponent],
  templateUrl: './lists.html',
  styleUrl: './lists.css',
})
export class Lists implements OnInit {
  protected readonly store = inject(ShoppingStore);

  activeTab: 'activa' | 'guardadas' = 'activa';

  budgetInput = 0;
  isEditingBudget = false;

  isShoppingMode = false;
  isAddingProduct = false;

  newProdName = '';
  newProdQty = 1;
  newProdPrice: number | null = null;

  readonly products = computed<ProductItem[]>(() =>
    this.store.items().map((item) => ({
      id: item.id,
      name: item.productName,
      qtyPill: `${item.quantity} ${item.unitLabel || 'unid.'}`,
      unitPrice: `S/ ${item.unitPrice.toFixed(2)} c/u`,
      price: item.subtotal,
      checked: item.checked,
    })),
  );

  readonly savedLists = computed<SavedListItem[]>(() =>
    this.store.lists().map((list) => ({ id: list.id, name: list.name, tag: list.status })),
  );

  readonly activeListName = computed<string>(() => {
    const active = this.store.lists().find((l) => l.id === this.store.activeListId());
    return active?.name ?? 'Canasta Quincenal';
  });

  ngOnInit(): void {
    this.store.loadLists();
  }

  get budgetLimit(): number {
    return this.store.budgetLimit();
  }

  get totalAmount(): number {
    return this.store.totalAmount();
  }

  get cartTotal(): number {
    return this.store.checkedAmount();
  }

  get spentAmount(): number {
    return this.cartTotal;
  }

  get reservedAmount(): number {
    const reserved = this.totalAmount - this.spentAmount;
    return reserved > 0 ? Number(reserved.toFixed(2)) : 0;
  }

  get spentPercentage(): number {
    return this.budgetLimit > 0 ? (this.spentAmount / this.budgetLimit) * 100 : 0;
  }

  get reservedPercentage(): number {
    return this.budgetLimit > 0 ? (this.reservedAmount / this.budgetLimit) * 100 : 0;
  }

  toggleEditBudget(): void {
    this.isEditingBudget = !this.isEditingBudget;
    if (this.isEditingBudget) {
      this.budgetInput = this.budgetLimit;
    }
  }

  saveBudget(): void {
    if (this.budgetInput && this.budgetInput > 0) {
      this.store.saveBudget(Number(this.budgetInput));
      this.isEditingBudget = false;
    }
  }

  toggleShoppingMode(): void {
    this.isShoppingMode = !this.isShoppingMode;
  }

  setChecked(id: number, checked: boolean): void {
    this.store.setItemChecked(id, checked);
  }

  removeProduct(id: number): void {
    this.store.removeItem(id);
  }

  saveNewProduct(): void {
    if (this.newProdName.trim() && this.newProdPrice !== null && this.newProdPrice > 0) {
      this.store.addItem(
        new AddShoppingListItemCommand({
          productName: this.newProdName.trim(),
          quantity: this.newProdQty || 1,
          unitLabel: 'unid.',
          unitPrice: this.newProdPrice,
        }),
      );
      this.newProdName = '';
      this.newProdQty = 1;
      this.newProdPrice = null;
      this.isAddingProduct = false;
    }
  }

  useSavedList(list: SavedListItem): void {
    this.store.selectList(list.id);
    this.activeTab = 'activa';
  }
}
