import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { IamStore } from '../application/iam.store';

export const iamInterceptor: HttpInterceptorFn = (request, next) => {
  const store = inject(IamStore);
  const router = inject(Router);
  const token = store.currentToken();
  const isPlatformRequest = request.url.startsWith(environment.platformProviderApiBaseUrl);
  const handledRequest =
    token && isPlatformRequest
      ? request.clone({ headers: request.headers.set('Authorization', `Bearer ${token}`) })
      : request;
  return next(handledRequest).pipe(
    catchError((error: unknown) => {
      const sessionRejected =
        token && isPlatformRequest && error instanceof HttpErrorResponse && error.status === 401;
      if (sessionRejected) {
        store.signOut();
        router.navigate(['/login']).then();
      }
      return throwError(() => error);
    }),
  );
};