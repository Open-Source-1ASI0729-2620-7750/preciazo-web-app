import { CreateShoppingListCommand } from '../domain/model/create-shopping-list.command';
import { ShoppingList } from '../domain/model/shopping-list.entity';
import { CreateShoppingListRequest } from './create-shopping-list.request';
import { ShoppingListResource } from './shopping-response';

export class ShoppingListAssembler {
  toEntityFromResource(resource: ShoppingListResource): ShoppingList {
    return new ShoppingList({
      id: resource.id,
      ownerId: resource.ownerId,
      name: resource.name,
      currency: resource.currency,
      status: resource.status,
      createdAt: resource.createdAt,
    });
  }

  toRequestFromCommand(command: CreateShoppingListCommand): CreateShoppingListRequest {
    return {
      name: command.name,
      currency: command.currency,
    };
  }
}
