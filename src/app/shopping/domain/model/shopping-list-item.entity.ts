import { BaseEntity } from '../../../shared/domain/model/base-entity';

export class ShoppingListItem implements BaseEntity {
  #id: number;
  #shoppingListId: number;
  #productName: string;
  #quantity: number;
  #unitLabel: string;
  #unitPrice: number;
  #subtotal: number;
  #checked: boolean;

  constructor(props: {
    id: number;
    shoppingListId: number;
    productName: string;
    quantity: number;
    unitLabel: string;
    unitPrice: number;
    subtotal: number;
    checked: boolean;
  }) {
    this.#id = props.id;
    this.#shoppingListId = props.shoppingListId;
    this.#productName = props.productName;
    this.#quantity = props.quantity;
    this.#unitLabel = props.unitLabel;
    this.#unitPrice = props.unitPrice;
    this.#subtotal = props.subtotal;
    this.#checked = props.checked;
  }

  get id(): number {
    return this.#id;
  }

  set id(value: number) {
    this.#id = value;
  }

  get shoppingListId(): number {
    return this.#shoppingListId;
  }

  get productName(): string {
    return this.#productName;
  }

  set productName(value: string) {
    this.#productName = value;
  }

  get quantity(): number {
    return this.#quantity;
  }

  set quantity(value: number) {
    this.#quantity = value;
  }

  get unitLabel(): string {
    return this.#unitLabel;
  }

  get unitPrice(): number {
    return this.#unitPrice;
  }

  set unitPrice(value: number) {
    this.#unitPrice = value;
  }

  get subtotal(): number {
    return this.#subtotal;
  }

  get checked(): boolean {
    return this.#checked;
  }

  set checked(value: boolean) {
    this.#checked = value;
  }
}
