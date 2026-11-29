import { HttpClient } from '@angular/common/http';
import { catchError, map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ErrorHandlingEnabledBaseType } from '../../shared/infrastructure/error-handling-enabled-base-type';
import { CreateShoppingListCommand } from '../domain/model/create-shopping-list.command';
import { ShoppingList } from '../domain/model/shopping-list.entity';
import { ShoppingListAssembler } from './shopping-list-assembler';
import { ShoppingListResource } from './shopping-response';

const shoppingListsEndpointUrl = `${environment.platformProviderApiBaseUrl}${environment.platformProviderShoppingListsEndpointPath}`;

export class ShoppingListsApiEndpoint extends ErrorHandlingEnabledBaseType {
  readonly #http: HttpClient;
  readonly #assembler: ShoppingListAssembler;

  constructor(http: HttpClient, assembler: ShoppingListAssembler) {
    super();
    this.#http = http;
    this.#assembler = assembler;
  }

  getAll(): Observable<ShoppingList[]> {
    return this.#http.get<ShoppingListResource[]>(shoppingListsEndpointUrl).pipe(
      map((resources) => resources.map((resource) => this.#assembler.toEntityFromResource(resource))),
      catchError(this.handleError('Failed to fetch shopping lists')),
    );
  }

  create(command: CreateShoppingListCommand): Observable<ShoppingList> {
    const request = this.#assembler.toRequestFromCommand(command);
    return this.#http.post<ShoppingListResource>(shoppingListsEndpointUrl, request).pipe(
      map((resource) => this.#assembler.toEntityFromResource(resource)),
      catchError(this.handleError('Failed to create shopping list')),
    );
  }
}
