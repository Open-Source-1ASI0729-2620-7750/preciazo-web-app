import { BaseEntity } from '../../../shared/domain/model/base-entity';

export class ShoppingList implements BaseEntity {
  #id: number;
  #ownerId: number;
  #name: string;
  #currency: string;
  #status: string;
  #createdAt: string;

  constructor(props: {
    id: number;
    ownerId: number;
    name: string;
    currency: string;
    status: string;
    createdAt: string;
  }) {
    this.#id = props.id;
    this.#ownerId = props.ownerId;
    this.#name = props.name;
    this.#currency = props.currency;
    this.#status = props.status;
    this.#createdAt = props.createdAt;
  }

  get id(): number {
    return this.#id;
  }

  set id(value: number) {
    this.#id = value;
  }

  get ownerId(): number {
    return this.#ownerId;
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

  get status(): string {
    return this.#status;
  }

  get createdAt(): string {
    return this.#createdAt;
  }
}
