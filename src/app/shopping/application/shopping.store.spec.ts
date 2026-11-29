import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { environment } from '../../../environments/environment';
import { TEST_PROVIDERS } from '../../shared/testing/test-providers';
import { AddShoppingListItemCommand } from '../domain/model/add-shopping-list-item.command';
import { ShoppingStore } from './shopping.store';

const LISTS_URL = `${environment.platformProviderApiBaseUrl}${environment.platformProviderShoppingListsEndpointPath}`;
const LIST = {
  id: 1,
  ownerId: 1,
  name: 'Canasta Quincenal',
  currency: 'PEN',
  status: 'ACTIVE',
  createdAt: '2026-11-29T10:00:00Z',
  version: 0,
};
const ITEM = {
  id: 10,
  shoppingListId: 1,
  productName: 'Arroz Extra',
  quantity: 2,
  unitLabel: 'kg',
  unitPrice: 3.9,
  subtotal: 7.8,
  checked: false,
};

describe('ShoppingStore', () => {
  let store: ShoppingStore;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: TEST_PROVIDERS });
    store = TestBed.inject(ShoppingStore);
    http = TestBed.inject(HttpTestingController);
  });

  function loadOneList(): void {
    store.loadLists();
    http.expectOne(LISTS_URL).flush([LIST]);
    http.expectOne(`${LISTS_URL}/1/items`).flush([ITEM]);
    http.expectOne(`${LISTS_URL}/1/budget`).flush({ budgetLimit: 150 });
  }

  it('should load the lists, the items and the budget of the first list', () => {
    loadOneList();

    expect(store.activeListId()).toBe(1);
    expect(store.itemCount()).toBe(1);
    expect(store.budgetLimit()).toBe(150);
    expect(store.totalAmount()).toBe(7.8);
    expect(store.loading()).toBe(false);
  });

  it('should create a first list when the buyer has none', () => {
    store.loadLists();
    http.expectOne(LISTS_URL).flush([]);
    const create = http.expectOne({ method: 'POST', url: LISTS_URL });
    expect(create.request.body).toEqual({ name: 'Canasta Quincenal', currency: 'PEN' });
    create.flush(LIST);
    http.expectOne(`${LISTS_URL}/1/items`).flush([]);
    http.expectOne(`${LISTS_URL}/1/budget`).flush({ budgetLimit: 150 });

    expect(store.lists().length).toBe(1);
    expect(store.activeListId()).toBe(1);
  });

  it('should add an item to the active list', () => {
    loadOneList();

    store.addItem(
      new AddShoppingListItemCommand({
        productName: 'Leche',
        quantity: 1,
        unitLabel: 'unid.',
        unitPrice: 4.5,
      }),
    );
    const request = http.expectOne({ method: 'POST', url: `${LISTS_URL}/1/items` });
    expect(request.request.body).toEqual({
      productName: 'Leche',
      quantity: 1,
      unitLabel: 'unid.',
      unitPrice: 4.5,
    });
    request.flush({ ...ITEM, id: 11, productName: 'Leche', quantity: 1, unitPrice: 4.5, subtotal: 4.5 });

    expect(store.itemCount()).toBe(2);
    expect(store.totalAmount()).toBe(12.3);
  });

  it('should mark an item as checked and count it in the cart', () => {
    loadOneList();

    store.setItemChecked(10, true);
    const request = http.expectOne({ method: 'PATCH', url: `${LISTS_URL}/1/items/10` });
    expect(request.request.body).toEqual({ checked: true });
    request.flush({ ...ITEM, checked: true });

    expect(store.checkedAmount()).toBe(7.8);
  });

  it('should remove an item', () => {
    loadOneList();

    store.removeItem(10);
    http.expectOne({ method: 'DELETE', url: `${LISTS_URL}/1/items/10` }).flush(null);

    expect(store.itemCount()).toBe(0);
  });

  it('should save the budget', () => {
    loadOneList();

    store.saveBudget(200);
    const request = http.expectOne({ method: 'PATCH', url: `${LISTS_URL}/1/budget` });
    expect(request.request.body).toEqual({ budgetLimit: 200 });
    request.flush({ budgetLimit: 200 });

    expect(store.budgetLimit()).toBe(200);
  });

  it('should expose an error message when the lists cannot be loaded', () => {
    store.loadLists();
    http.expectOne(LISTS_URL).flush({ detail: 'Boom.' }, { status: 500, statusText: 'Server Error' });

    expect(store.error()).toContain('Failed to fetch shopping lists');
    expect(store.loading()).toBe(false);
  });
});
