import { BaseEntity } from '../../../shared/domain/model/base-entity';
import { Role } from './role';


export class User implements BaseEntity {
  #id: number;
  #email: string;
  #fullName: string;
  #roles: string[];

  constructor(props: { id: number; email: string; fullName: string; roles: string[] }) {
    this.#id = props.id;
    this.#email = props.email;
    this.#fullName = props.fullName;
    this.#roles = props.roles;
  }

  get id(): number {
    return this.#id;
  }

  set id(value: number) {
    this.#id = value;
  }

  get email(): string {
    return this.#email;
  }

  set email(value: string) {
    this.#email = value;
  }

  get fullName(): string {
    return this.#fullName;
  }

  set fullName(value: string) {
    this.#fullName = value;
  }

  get roles(): string[] {
    return this.#roles;
  }

  set roles(value: string[]) {
    this.#roles = value;
  }

  get initials(): string {
    return this.#fullName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('');
  }

  hasRole(role: Role): boolean {
    return this.#roles.includes(role);
  }
}