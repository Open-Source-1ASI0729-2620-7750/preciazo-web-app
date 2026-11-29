import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const translate = inject(TranslateService);
  const headers: Record<string, string> = {
    'Accept-Language': translate.getCurrentLang() === 'es' ? 'es' : 'en',
  };
  if (auth.token) {
    headers['Authorization'] = `Bearer ${auth.token}`;
  }
  return next(req.clone({ setHeaders: headers }));
};