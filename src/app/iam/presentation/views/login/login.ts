import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { IamStore } from '../../../application/iam.store';
import { SignInCommand } from '../../../domain/model/sign-in.command';
import { ApiError } from '../../../../shared/infrastructure/api-error';
import { LanguageSwitcher } from '../../../../shared/presentation/components/language-switcher/language-switcher';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, TranslatePipe, LanguageSwitcher],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements OnInit {
  readonly #router = inject(Router);
  readonly #route = inject(ActivatedRoute);
  readonly #iamStore = inject(IamStore);

  userRole: 'buyer' | 'merchant' = 'buyer';
  email = '';
  password = '';
  hidePassword = true;
  showTerms = false;
  readonly loading = signal(false);
  readonly errorMessage = signal('');

  ngOnInit(): void {
    const roleParam = this.#route.snapshot.queryParamMap.get('role');
    if (roleParam === 'merchant' || roleParam === 'buyer') {
      this.selectRole(roleParam);
    }
  }

  selectRole(role: 'buyer' | 'merchant'): void {
    this.userRole = role;
    this.errorMessage.set('');
  }

  onLogin(): void {
    if (!this.email.trim() || !this.password) {
      this.errorMessage.set('login.invalidCreds');
      return;
    }
    this.loading.set(true);
    this.errorMessage.set('');
    const command = new SignInCommand({ email: this.email.trim(), password: this.password });
    this.#iamStore.signIn(command).subscribe({
      next: () => {
        this.loading.set(false);
        this.#router.navigate([this.#iamStore.homeRoute()]).then();
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.errorMessage.set(
          error instanceof ApiError && error.status === 401
            ? 'login.invalidCreds'
            : 'login.serverError',
        );
      },
    });
  }
}