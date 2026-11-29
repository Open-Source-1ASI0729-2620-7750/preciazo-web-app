export class AddShoppingListItemCommand {
  #productName: string;
  #quantity: number;
  #unitLabel: string;
  #unitPrice: number;

  constructor(props: { productName: string; quantity: number; unitLabel: string; unitPrice: number }) {
    this.#productName = props.productName;
    this.#quantity = props.quantity;
    this.#unitLabel = props.unitLabel;
    this.#unitPrice = props.unitPrice;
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

  set unitLabel(value: string) {
    this.#unitLabel = value;
  }

  get unitPrice(): number {
    return this.#unitPrice;
  }

  set unitPrice(value: number) {
    this.#unitPrice = value;
  }
}
