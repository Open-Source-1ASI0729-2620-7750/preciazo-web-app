import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';
import { I18nService } from './i18n.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const i18n = inject(I18nService);
  const headers: Record<string, string> = {
    'Accept-Language': i18n.locale() === 'es_419' ? 'es' : 'en',
  };
  if (auth.token) {
    headers['Authorization'] = `Bearer ${auth.token}`;
  }
  return next(req.clone({ setHeaders: headers }));
};
