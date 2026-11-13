import { inject, Service } from '@angular/core';
import { Supabase } from '../../../core/supabase';

@Service()
export class AuthRepository {

  private supabase = inject(Supabase);

  /**
   * Envía un código OTP al correo electrónico indicado
   */
  async enviarOtp(email: string) {
    // shouldCreateUser: true significa que si el usuario no existe, lo crea
    const { data, error } = await this.supabase.client.auth.signInWithOtp({
      email: email,
      options: {
        shouldCreateUser: true
      }
    });
    return { data, error };
  }

  /**
   * Verifica el código OTP ingresado por el usuario
   */
  async verificarOtp(email: string, token: string) {
    const { data, error } = await this.supabase.client.auth.verifyOtp({
      email: email,
      token: token,
      type: 'email'
    });
    return { data, error };
  }

}
