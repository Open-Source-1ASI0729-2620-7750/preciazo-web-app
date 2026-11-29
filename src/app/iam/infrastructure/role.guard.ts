import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { IamStore } from '../application/iam.store';
import { Role } from '../domain/model/role';

export const roleGuard =
  (role: Role): CanActivateFn =>
  () => {
    const store = inject(IamStore);
    const router = inject(Router);
    if (!store.isSignedIn()) return router.createUrlTree(['/login']);
    return store.hasRole(role) ? true : router.createUrlTree([store.homeRoute()]);
  };