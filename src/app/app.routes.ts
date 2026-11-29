import type { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';
import { guestGuard } from './core/guards/guest-guard';

export const routes: Routes = [
{
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/pages/login/login.page'),
  },
  {
    path: 'verify-otp',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/pages/verify-otp/verify-otp.page'),
  },
  {
    // Ruta padre de las Tabs
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () => import('./shared/pages/tabs/tabs.page'),
    children: [
      {
        path: '',
        redirectTo: 'markets',
        pathMatch: 'full',
      },
      {
        path: 'markets',
        loadComponent: () => import('./features/markets/pages/market/market.page'),
      },
      {
        path: 'shopping-list',
        loadComponent: () => import('./features/shopping/pages/shopping-list/shopping-list.page'),
      },
      // La página de productos NO va aquí, porque queremos que ocupe toda la pantalla
      // sin las tabs abajo.
    ]
  },
  {
    // Ruta de productos (pantalla completa, sin tabs)
    path: 'products/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./features/products/pages/product/product.page'),
  },
  {
    // Cualquier ruta desconocida redirige al login
    path: '**',
    redirectTo: 'login',
  }
];
