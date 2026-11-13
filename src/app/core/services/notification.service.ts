import { inject, Service } from '@angular/core';
import { ToastController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { checkmarkCircleOutline, alertCircleOutline } from 'ionicons/icons';

@Service()
export class NotificationService {

   private toastController = inject(ToastController);

     constructor() {
    // Registramos los íconos para que Ionic los reconozca
    addIcons({ checkmarkCircleOutline, alertCircleOutline });
  }

  /**
   * Muestra una notificación de éxito (verde)
   */
  async mostrarExito(mensaje: string) {
    const toast = await this.toastController.create({
      message: mensaje,
      duration: 3000,
      position: 'bottom',
      color: 'success',
      icon: 'checkmark-circle-outline',
      cssClass: 'toast-compacto'
    });
    await toast.present();
  }

  /**
   * Muestra una notificación de error (rojo)
   */
  async mostrarError(mensaje: string) {
    const toast = await this.toastController.create({
      message: mensaje,
      duration: 4000, // Un poco más de tiempo para que el usuario alcance a leer
      position: 'bottom',
      color: 'danger',
      icon: 'alert-circle-outline',
      cssClass: 'toast-compacto'
    });
    await toast.present();
  }

}
