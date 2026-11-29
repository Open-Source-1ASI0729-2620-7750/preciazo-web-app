export class CreateShoppingListCommand {
  #name: string;
  #currency: string;

  constructor(props: { name: string; currency: string }) {
    this.#name = props.name;
    this.#currency = props.currency;
  }

  get name(): string {
    return this.#name;
  }

  set name(value: string) {
    this.#name = value;
  }

  get currency(): string {
    return this.#currency;
  }

  set currency(value: string) {
    this.#currency = value;
  }
}
