import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Supabase } from '../supabase';

export const guestGuard: CanActivateFn = async (route, state) => {
  const supabaseService = inject(Supabase);
  const router = inject(Router);

  // Preguntamos a Supabase si hay una sesión activa
  const { data: { session } } = await supabaseService.client.auth.getSession();

  if (session) {
    // Si ya está logueado, lo mandamos al home de la app
    return router.parseUrl('/app/markets');
  } else {
    // Si no hay sesión, lo dejamos pasar al login
    return true;
  }
};
