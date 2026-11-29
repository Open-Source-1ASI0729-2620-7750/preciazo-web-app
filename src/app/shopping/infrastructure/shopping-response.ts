import { BaseResource } from '../../shared/infrastructure/base-response';

export interface ShoppingListResource extends BaseResource {
  id: number;
  ownerId: number;
  name: string;
  currency: string;
  status: string;
  createdAt: string;
  version: number;
}


export interface ShoppingListItemResource extends BaseResource {
  id: number;
  shoppingListId: number;
  productName: string;
  quantity: number;
  unitLabel: string | null;
  unitPrice: number;
  subtotal: number;
  checked: boolean;
}

export interface BudgetResource {
  budgetLimit: number;
}
