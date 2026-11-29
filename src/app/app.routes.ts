import { Routes } from '@angular/router';
import { iamRoutes } from './iam/presentation/iam.routes';
import { iamGuard } from './iam/infrastructure/iam.guard';
import { roleGuard } from './iam/infrastructure/role.guard';
import { Home } from './pages/home/home';
import { Compare } from './pages/compare/compare';
import { Route } from './pages/route/route';
import { Verification } from './pages/verification/verification';
import { Merchant } from './pages/merchant/merchant';

const shoppingRoutes = () =>
  import('./shopping/presentation/shopping.routes').then((m) => m.shoppingRoutes);
const buyerGuards = [iamGuard, roleGuard('ROLE_BUYER')];
const merchantGuards = [iamGuard, roleGuard('ROLE_MERCHANT')];

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  ...iamRoutes,
  { path: 'home', component: Home, canActivate: buyerGuards },
  { path: 'lists', loadChildren: shoppingRoutes, canActivate: buyerGuards },  { path: 'compare', component: Compare, canActivate: buyerGuards },
  { path: 'route', component: Route, canActivate: buyerGuards },
  { path: 'verification', component: Verification, canActivate: buyerGuards },
  { path: 'merchant', component: Merchant, canActivate: merchantGuards },
  { path: '**', redirectTo: 'login' },
];