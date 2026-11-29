import { AddShoppingListItemCommand } from '../domain/model/add-shopping-list-item.command';
import { ShoppingListItem } from '../domain/model/shopping-list-item.entity';
import { AddShoppingListItemRequest } from './add-shopping-list-item.request';
import { ShoppingListItemResource } from './shopping-response';

export class ShoppingListItemAssembler {
  toEntityFromResource(resource: ShoppingListItemResource): ShoppingListItem {
    return new ShoppingListItem({
      id: resource.id,
      shoppingListId: resource.shoppingListId,
      productName: resource.productName,
      quantity: resource.quantity,
      unitLabel: resource.unitLabel ?? '',
      unitPrice: resource.unitPrice,
      subtotal: resource.subtotal,
      checked: resource.checked,
    });
  }

  toRequestFromCommand(command: AddShoppingListItemCommand): AddShoppingListItemRequest {
    return {
      productName: command.productName,
      quantity: command.quantity,
      unitLabel: command.unitLabel,
      unitPrice: command.unitPrice,
    };
  }
}
