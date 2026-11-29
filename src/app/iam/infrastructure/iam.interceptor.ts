import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { IamStore } from '../application/iam.store';

export const iamInterceptor: HttpInterceptorFn = (request, next) => {
  const token = inject(IamStore).currentToken();
  const isPlatformRequest = request.url.startsWith(environment.platformProviderApiBaseUrl);
  const handledRequest =
    token && isPlatformRequest
      ? request.clone({ headers: request.headers.set('Authorization', `Bearer ${token}`) })
      : request;
  return next(handledRequest);
};