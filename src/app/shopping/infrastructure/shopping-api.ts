import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { BaseApi } from '../../shared/infrastructure/base-api';
import { AddShoppingListItemCommand } from '../domain/model/add-shopping-list-item.command';
import { CreateShoppingListCommand } from '../domain/model/create-shopping-list.command';
import { ShoppingListItem } from '../domain/model/shopping-list-item.entity';
import { ShoppingList } from '../domain/model/shopping-list.entity';
import { ShoppingListAssembler } from './shopping-list-assembler';
import { ShoppingListItemAssembler } from './shopping-list-item-assembler';
import { ShoppingListItemsApiEndpoint } from './shopping-list-items-api-endpoint';
import { ShoppingListsApiEndpoint } from './shopping-lists-api-endpoint';

@Injectable({ providedIn: 'root' })
export class ShoppingApi extends BaseApi {
  readonly #listsEndpoint = new ShoppingListsApiEndpoint(this.http, new ShoppingListAssembler());
  readonly #itemsEndpoint = new ShoppingListItemsApiEndpoint(this.http, new ShoppingListItemAssembler());

  getLists(): Observable<ShoppingList[]> {
    return this.#listsEndpoint.getAll();
  }

  createList(command: CreateShoppingListCommand): Observable<ShoppingList> {
    return this.#listsEndpoint.create(command);
  }

  getItems(listId: number): Observable<ShoppingListItem[]> {
    return this.#itemsEndpoint.getAll(listId);
  }

  addItem(listId: number, command: AddShoppingListItemCommand): Observable<ShoppingListItem> {
    return this.#itemsEndpoint.add(listId, command);
  }

  setItemChecked(listId: number, itemId: number, checked: boolean): Observable<ShoppingListItem> {
    return this.#itemsEndpoint.update(listId, itemId, { checked });
  }

  deleteItem(listId: number, itemId: number): Observable<void> {
    return this.#itemsEndpoint.delete(listId, itemId);
  }

  getBudget(listId: number): Observable<number> {
    return this.#itemsEndpoint.getBudget(listId);
  }

  updateBudget(listId: number, budgetLimit: number): Observable<number> {
    return this.#itemsEndpoint.updateBudget(listId, budgetLimit);
  }
}
