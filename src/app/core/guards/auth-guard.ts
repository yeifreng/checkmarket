import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Supabase } from '../supabase';

export const authGuard: CanActivateFn = async (route, state) => {
  const supabaseService = inject(Supabase);
  const router = inject(Router);

  // Preguntamos a Supabase si hay una sesión activa guardada en el dispositivo
  const { data: { session } } = await supabaseService.client.auth.getSession();

  if (session) {
    return true; // Hay sesión, dejamos pasar
  } else {
    return router.parseUrl('/login'); // No hay sesión, al Login
  }
};
