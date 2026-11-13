import type { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/pages/login/login.page'),
  },
  {
    path: 'verify-otp',
    loadComponent: () => import('./features/auth/pages/verify-otp/verify-otp.page'),
  },
  {
    path: 'markets',
    canActivate: [authGuard], // Protegemos la ruta
    loadComponent: () => import('./features/markets/pages/market/market.page'),
  }
];
