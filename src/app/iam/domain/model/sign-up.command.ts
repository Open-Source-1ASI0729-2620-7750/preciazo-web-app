export class SignUpCommand {
  #email: string;
  #fullName: string;
  #password: string;
  #roles: string[];

  constructor(props: { email: string; fullName: string; password: string; roles: string[] }) {
    this.#email = props.email;
    this.#fullName = props.fullName;
    this.#password = props.password;
    this.#roles = props.roles;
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

  get password(): string {
    return this.#password;
  }

  set password(value: string) {
    this.#password = value;
  }

  get roles(): string[] {
    return this.#roles;
  }

  set roles(value: string[]) {
    this.#roles = value;
  }
}