import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../../core/auth.service';
import { TranslatePipe } from '@ngx-translate/core';
import { LanguageSwitcher } from '../../shared/presentation/components/language-switcher/language-switcher';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, TranslatePipe, LanguageSwitcher],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements OnInit {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly auth = inject(AuthService);

  userRole: 'buyer' | 'merchant' = 'buyer';
  email = 'carlos.mendoza@preciazo.pe';
  password = 'Preciazo2026!';
  hidePassword = true;
  loading = false;
  errorMessage = '';
  showTerms = false;

  ngOnInit(): void {
    const roleParam = this.route.snapshot.queryParamMap.get('role');
    if (roleParam === 'merchant') {
      this.selectRole('merchant');
    } else if (roleParam === 'buyer') {
      this.selectRole('buyer');
    }
  }

  selectRole(role: 'buyer' | 'merchant'): void {
    this.userRole = role;
    this.errorMessage = '';
    this.email = role === 'merchant' ? 'alberto.ramos@preciazo.pe' : 'carlos.mendoza@preciazo.pe';
    this.password = 'Preciazo2026!';
  }

  async onLogin(): Promise<void> {
    this.loading = true;
    this.errorMessage = '';
    try {
      const session = await firstValueFrom(this.auth.signIn(this.email.trim(), this.password));
      const isMerchant = session.roles.includes('ROLE_MERCHANT') || this.userRole === 'merchant';
      await this.router.navigate([isMerchant ? '/merchant' : '/home']);
    } catch (err: unknown) {
      const status = (err as { status?: number })?.status;
      if (status === 401) {
        this.errorMessage = 'login.invalidCreds';
      } else {
        // Offline preview fallback if backend is not reachable
        this.auth.saveSession({
          id: this.userRole === 'merchant' ? 2 : 1,
          email: this.email,
          fullName: this.userRole === 'merchant' ? 'Alberto Ramos' : 'Carlos Mendoza',
          roles: [this.userRole === 'merchant' ? 'ROLE_MERCHANT' : 'ROLE_BUYER'],
          token: '',
        });
        await this.router.navigate([this.userRole === 'merchant' ? '/merchant' : '/home']);
      }
    } finally {
      this.loading = false;
    }
  }
}
