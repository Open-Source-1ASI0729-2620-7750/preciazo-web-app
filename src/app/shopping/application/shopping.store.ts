import { computed, inject, Injectable, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { AddShoppingListItemCommand } from '../domain/model/add-shopping-list-item.command';
import { CreateShoppingListCommand } from '../domain/model/create-shopping-list.command';
import { ShoppingListItem } from '../domain/model/shopping-list-item.entity';
import { ShoppingList } from '../domain/model/shopping-list.entity';
import { ShoppingApi } from '../infrastructure/shopping-api';

const DEFAULT_LIST_NAME = 'Canasta Quincenal';
const DEFAULT_CURRENCY = 'PEN';

@Injectable({ providedIn: 'root' })
export class ShoppingStore {
  readonly #shoppingApi = inject(ShoppingApi);
  readonly #listsSignal = signal<ShoppingList[]>([]);
  readonly #activeListIdSignal = signal<number | null>(null);
  readonly #itemsSignal = signal<ShoppingListItem[]>([]);
  readonly #budgetLimitSignal = signal<number>(0);
  readonly #loadingSignal = signal<boolean>(false);
  readonly #errorSignal = signal<string | null>(null);

  readonly lists = this.#listsSignal.asReadonly();
  readonly activeListId = this.#activeListIdSignal.asReadonly();
  readonly items = this.#itemsSignal.asReadonly();
  readonly budgetLimit = this.#budgetLimitSignal.asReadonly();
  readonly loading = this.#loadingSignal.asReadonly();
  readonly error = this.#errorSignal.asReadonly();

  readonly itemCount = computed(() => this.items().length);
  readonly totalAmount = computed(() =>
    this.#round(this.items().reduce((total, item) => total + item.subtotal, 0)),
  );
  readonly checkedAmount = computed(() =>
    this.#round(
      this.items()
        .filter((item) => item.checked)
        .reduce((total, item) => total + item.subtotal, 0),
    ),
  );

  loadLists(): void {
    this.#loadingSignal.set(true);
    this.#errorSignal.set(null);
    this.#shoppingApi.getLists().subscribe({
      next: (lists) => {
        if (lists.length > 0) {
          this.#listsSignal.set(lists);
          const current = this.activeListId();
          const keep = lists.find((list) => list.id === current);
          this.selectList((keep ?? lists[0]).id);
        } else {
          this.#createDefaultList();
        }
      },
      error: (err) => {
        this.#errorSignal.set(this.#formatError(err, 'Failed to load shopping lists'));
        this.#loadingSignal.set(false);
      },
    });
  }

  selectList(listId: number): void {
    this.#activeListIdSignal.set(listId);
    this.#loadingSignal.set(true);
    this.#errorSignal.set(null);
    forkJoin({
      items: this.#shoppingApi.getItems(listId),
      budgetLimit: this.#shoppingApi.getBudget(listId),
    }).subscribe({
      next: ({ items, budgetLimit }) => {
        if (this.activeListId() !== listId) return;
        this.#itemsSignal.set(items);
        this.#budgetLimitSignal.set(budgetLimit);
        this.#loadingSignal.set(false);
      },
      error: (err) => {
        this.#errorSignal.set(this.#formatError(err, 'Failed to load the shopping list'));
        this.#loadingSignal.set(false);
      },
    });
  }

  addItem(command: AddShoppingListItemCommand): void {
    const listId = this.activeListId();
    if (listId === null) return;
    this.#errorSignal.set(null);
    this.#shoppingApi.addItem(listId, command).subscribe({
      next: (item) => this.#itemsSignal.update((items) => [...items, item]),
      error: (err) => this.#errorSignal.set(this.#formatError(err, 'Failed to add the product')),
    });
  }

  removeItem(itemId: number): void {
    const listId = this.activeListId();
    if (listId === null) return;
    this.#errorSignal.set(null);
    this.#shoppingApi.deleteItem(listId, itemId).subscribe({
      next: () => this.#itemsSignal.update((items) => items.filter((item) => item.id !== itemId)),
      error: (err) => this.#errorSignal.set(this.#formatError(err, 'Failed to remove the product')),
    });
  }

  setItemChecked(itemId: number, checked: boolean): void {
    const listId = this.activeListId();
    if (listId === null) return;
    this.#errorSignal.set(null);
    this.#shoppingApi.setItemChecked(listId, itemId, checked).subscribe({
      next: (updated) =>
        this.#itemsSignal.update((items) =>
          items.map((item) => (item.id === updated.id ? updated : item)),
        ),
      error: (err) => this.#errorSignal.set(this.#formatError(err, 'Failed to update the product')),
    });
  }

  saveBudget(budgetLimit: number): void {
    const listId = this.activeListId();
    if (listId === null) return;
    this.#errorSignal.set(null);
    this.#shoppingApi.updateBudget(listId, budgetLimit).subscribe({
      next: (saved) => this.#budgetLimitSignal.set(saved),
      error: (err) => this.#errorSignal.set(this.#formatError(err, 'Failed to update the budget')),
    });
  }

  #createDefaultList(): void {
    const command = new CreateShoppingListCommand({
      name: DEFAULT_LIST_NAME,
      currency: DEFAULT_CURRENCY,
    });
    this.#shoppingApi.createList(command).subscribe({
      next: (created) => {
        this.#listsSignal.set([created]);
        this.selectList(created.id);
      },
      error: (err) => {
        this.#errorSignal.set(this.#formatError(err, 'Failed to create the shopping list'));
        this.#loadingSignal.set(false);
      },
    });
  }

  #round(value: number): number {
    return Number(value.toFixed(2));
  }

  #formatError(error: unknown, fallback: string): string {
    return error instanceof Error ? error.message : fallback;
  }
}
