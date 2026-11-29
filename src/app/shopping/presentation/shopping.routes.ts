import { Routes } from '@angular/router';

const lists = () => import('./views/lists/lists').then((m) => m.Lists);

export const shoppingRoutes: Routes = [{ path: '', loadComponent: lists }];
