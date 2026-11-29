import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export interface AuthSession {
  id: number;
  email: string;
  fullName: string;
  roles: string[];
  token: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly storageKey = 'preciazo_session';

  readonly session = signal<AuthSession | null>(this.loadSession());

  private loadSession(): AuthSession | null {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.localStorage.getItem(this.storageKey);
      return raw ? (JSON.parse(raw) as AuthSession) : null;
    } catch {
      return null;
    }
  }

  signIn(email: string, password: string): Observable<AuthSession> {
    return this.http
      .post<AuthSession>(`${environment.platformProviderApiBaseUrl}/authentication/sign-in`, { email, password })
      .pipe(tap((session) => this.saveSession(session)));
  }

  signUp(email: string, fullName: string, password: string, roles: string[]): Observable<unknown> {
    return this.http.post(`${environment.platformProviderApiBaseUrl}/authentication/sign-up`, {
      email,
      fullName,
      password,
      roles,
    });
  }

  saveSession(session: AuthSession): void {
    this.session.set(session);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(this.storageKey, JSON.stringify(session));
    }
  }

  logout(): void {
    this.session.set(null);
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(this.storageKey);
    }
  }

  get token(): string | null {
    return this.session()?.token ?? null;
  }

  get initials(): string {
    const name = this.session()?.fullName || 'Carlos Mendoza';
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('');
  }
}
