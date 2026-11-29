import { HttpClient } from '@angular/common/http';
import { catchError, map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ErrorHandlingEnabledBaseType } from '../../shared/infrastructure/error-handling-enabled-base-type';
import { AddShoppingListItemCommand } from '../domain/model/add-shopping-list-item.command';
import { ShoppingListItem } from '../domain/model/shopping-list-item.entity';
import { ShoppingListItemAssembler } from './shopping-list-item-assembler';
import { BudgetResource, ShoppingListItemResource } from './shopping-response';
import { UpdateShoppingListItemRequest } from './update-shopping-list-item.request';

const shoppingListsEndpointUrl = `${environment.platformProviderApiBaseUrl}${environment.platformProviderShoppingListsEndpointPath}`;

export class ShoppingListItemsApiEndpoint extends ErrorHandlingEnabledBaseType {
  readonly #http: HttpClient;
  readonly #assembler: ShoppingListItemAssembler;

  constructor(http: HttpClient, assembler: ShoppingListItemAssembler) {
    super();
    this.#http = http;
    this.#assembler = assembler;
  }

  getAll(listId: number): Observable<ShoppingListItem[]> {
    return this.#http.get<ShoppingListItemResource[]>(`${shoppingListsEndpointUrl}/${listId}/items`).pipe(
      map((resources) => resources.map((resource) => this.#assembler.toEntityFromResource(resource))),
      catchError(this.handleError('Failed to fetch shopping list items')),
    );
  }

  add(listId: number, command: AddShoppingListItemCommand): Observable<ShoppingListItem> {
    const request = this.#assembler.toRequestFromCommand(command);
    return this.#http
      .post<ShoppingListItemResource>(`${shoppingListsEndpointUrl}/${listId}/items`, request)
      .pipe(
        map((resource) => this.#assembler.toEntityFromResource(resource)),
        catchError(this.handleError('Failed to add shopping list item')),
      );
  }

  update(
    listId: number,
    itemId: number,
    request: UpdateShoppingListItemRequest,
  ): Observable<ShoppingListItem> {
    return this.#http
      .patch<ShoppingListItemResource>(`${shoppingListsEndpointUrl}/${listId}/items/${itemId}`, request)
      .pipe(
        map((resource) => this.#assembler.toEntityFromResource(resource)),
        catchError(this.handleError('Failed to update shopping list item')),
      );
  }

  delete(listId: number, itemId: number): Observable<void> {
    return this.#http
      .delete<void>(`${shoppingListsEndpointUrl}/${listId}/items/${itemId}`)
      .pipe(catchError(this.handleError('Failed to delete shopping list item')));
  }

  getBudget(listId: number): Observable<number> {
    return this.#http.get<BudgetResource>(`${shoppingListsEndpointUrl}/${listId}/budget`).pipe(
      map((resource) => resource.budgetLimit),
      catchError(this.handleError('Failed to fetch budget')),
    );
  }

  updateBudget(listId: number, budgetLimit: number): Observable<number> {
    const request: BudgetResource = { budgetLimit };
    return this.#http.patch<BudgetResource>(`${shoppingListsEndpointUrl}/${listId}/budget`, request).pipe(
      map((resource) => resource.budgetLimit),
      catchError(this.handleError('Failed to update budget')),
    );
  }
}
