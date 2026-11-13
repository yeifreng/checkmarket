import { inject, Service, signal } from '@angular/core';
import { AuthRepository } from '../repositories/auth.repository';
import { NotificationService } from '../../../core/services/notification.service';

@Service()
export class AuthService {

private authRepository = inject(AuthRepository);
  private notificationService = inject(NotificationService);

  public isLoading = signal<boolean>(false);
  public correoActual = signal<string>('');

  async solicitarCodigo(email: string): Promise<boolean> {
    this.isLoading.set(true);
    try {
      const { error } = await this.authRepository.enviarOtp(email);

      if (error) {
        // Verificamos si el error es de red
        if (error.message.includes('fetch') || error.message.includes('network')) {
          await this.notificationService.mostrarError('Sin conexión a internet. Revisa tu red e intenta de nuevo.');
        } else {
          await this.notificationService.mostrarError('No pudimos enviar el código. Verifica tu correo e intenta de nuevo.');
        }
        return false;
      }

      this.correoActual.set(email);
      await this.notificationService.mostrarExito('¡Código enviado! Revisa tu bandeja de entrada.');
      return true;

    } catch (e: any) {
      // Si Supabase lanza una excepción (no un error controlado), también la atrapamos
      if (e?.message?.includes('fetch') || e?.message?.includes('network')) {
        await this.notificationService.mostrarError('Sin conexión a internet. Revisa tu red e intenta de nuevo.');
      } else {
        await this.notificationService.mostrarError('Ocurrió un error inesperado. Intenta más tarde.');
      }
      return false;
    } finally {
      this.isLoading.set(false);
    }
  }

  async verificarCodigo(codigo: string): Promise<boolean> {
    this.isLoading.set(true);
    try {
      const email = this.correoActual();

      if (!email) {
        await this.notificationService.mostrarError('No encontramos tu correo. Vuelve a iniciar sesión.');
        return false;
      }

      const { error } = await this.authRepository.verificarOtp(email, codigo);

      if (error) {
        if (error.message.includes('fetch') || error.message.includes('network')) {
          await this.notificationService.mostrarError('Sin conexión a internet. Revisa tu red e intenta de nuevo.');
        } else {
          await this.notificationService.mostrarError('El código es incorrecto o ha expirado.');
        }
        return false;
      }

      await this.notificationService.mostrarExito('¡Bienvenido a Checkmarket!');
      return true;

    } catch (e: any) {
      if (e?.message?.includes('fetch') || e?.message?.includes('network')) {
        await this.notificationService.mostrarError('Sin conexión a internet. Revisa tu red e intenta de nuevo.');
      } else {
        await this.notificationService.mostrarError('Ocurrió un error inesperado. Intenta más tarde.');
      }
      return false;
    } finally {
      this.isLoading.set(false);
    }
  }

}
