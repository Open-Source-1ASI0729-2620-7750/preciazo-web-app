import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, map, tap } from 'rxjs';
import { Role } from '../domain/model/role';
import { SignInCommand } from '../domain/model/sign-in.command';
import { SignUpCommand } from '../domain/model/sign-up.command';
import { User } from '../domain/model/user.entity';
import { IamApi } from '../infrastructure/iam-api';
import { SignInResource } from '../infrastructure/sign-in-response';

const SESSION_STORAGE_KEY = 'preciazo_session';

@Injectable({ providedIn: 'root' })
export class IamStore {
  readonly #iamApi = inject(IamApi);
  readonly #currentUserSignal = signal<User | null>(null);
  readonly #currentTokenSignal = signal<string | null>(null);

  readonly currentUser = this.#currentUserSignal.asReadonly();

  readonly currentToken = this.#currentTokenSignal.asReadonly();

  readonly isSignedIn = computed(() => this.currentUser() !== null && this.currentToken() !== null);

  readonly isMerchant = computed(() => this.currentUser()?.hasRole('ROLE_MERCHANT') ?? false);

  readonly homeRoute = computed(() => {
    const user = this.currentUser();
    if (user?.hasRole('ROLE_MERCHANT')) return '/merchant';
    if (user?.hasRole('ROLE_BUYER')) return '/home';
    return '/login';
  });

  constructor() {
    this.#restoreSession();
  }

  signIn(signInCommand: SignInCommand): Observable<User> {
    return this.#iamApi.signIn(signInCommand).pipe(
      tap((resource) => this.#saveSession(resource)),
      map((resource) => this.#toUser(resource)),
    );
  }

  signUp(signUpCommand: SignUpCommand): Observable<void> {
    return this.#iamApi.signUp(signUpCommand).pipe(map(() => undefined));
  }

  signOut(): void {
    this.#currentUserSignal.set(null);
    this.#currentTokenSignal.set(null);
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
    }
  }

  hasRole(role: Role): boolean {
    return this.currentUser()?.hasRole(role) ?? false;
  }

  #toUser(resource: SignInResource): User {
    return new User({
      id: resource.id,
      email: resource.email,
      fullName: resource.fullName,
      roles: resource.roles,
    });
  }

  #saveSession(resource: SignInResource): void {
    this.#currentUserSignal.set(this.#toUser(resource));
    this.#currentTokenSignal.set(resource.token);
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(resource));
    } catch {
    }
  }

  #restoreSession(): void {
    try {
      const raw = localStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) return;
      const resource = JSON.parse(raw) as Partial<SignInResource>;
      const isValid =
        typeof resource.id === 'number' &&
        typeof resource.email === 'string' &&
        typeof resource.fullName === 'string' &&
        typeof resource.token === 'string' &&
        resource.token.length > 0 &&
        Array.isArray(resource.roles);
      if (!isValid) {
        localStorage.removeItem(SESSION_STORAGE_KEY);
        return;
      }
      this.#currentUserSignal.set(this.#toUser(resource as SignInResource));
      this.#currentTokenSignal.set(resource.token as string);
    } catch {
    }
  }
}