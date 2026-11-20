import { inject, Service, signal } from '@angular/core';
import { ShoppingInterface } from '../interfaces/shopping.interface';
import { ShoppingRepository } from '../repositories/shopping.repository';
import { NotificationService } from '../../../core/services/notification.service';

@Service()
export class ShoppingService {

private shoppingRepository = inject(ShoppingRepository);
  private notificationService = inject(NotificationService);

  // Signals para el estado de la UI
  public listas = signal<ShoppingInterface[]>([]);
  public isLoading = signal<boolean>(false);

  /**
   * Carga las listas activas del usuario
   */
  async cargarListas() {
    this.isLoading.set(true);
    try {
      const { data, error } = await this.shoppingRepository.obtenerListasActivas();

      if (error) {
        await this.notificationService.mostrarError('No pudimos cargar tus listas de compras.');
        return;
      }

      this.listas.set(data || []);
    } catch (e) {
      await this.notificationService.mostrarError('Ocurrió un error inesperado al cargar.');
    } finally {
      this.isLoading.set(false);
    }
  }

  /**
   * Crea una nueva lista para una tienda (valida que no exista otra)
   */
  async crearLista(marketId: string): Promise<boolean> {
    this.isLoading.set(true);
    try {
      const { error } = await this.shoppingRepository.crearLista(marketId);

      if (error) {
        // Si el error es porque ya existe una lista para esa tienda (Paso 9)
        if (error.message.includes('Ya tienes una lista activa')) {
          await this.notificationService.mostrarError(error.message);
        } else {
          await this.notificationService.mostrarError('No pudimos crear la lista. Intenta de nuevo.');
        }
        return false;
      }

      await this.notificationService.mostrarExito('¡Lista de compras creada!');
      await this.cargarListas(); // Refrescamos la lista
      return true;

    } catch (e) {
      await this.notificationService.mostrarError('Ocurrió un error inesperado al crear.');
      return false;
    } finally {
      this.isLoading.set(false);
    }
  }

  /**
   * Finaliza y elimina una lista de compras
   */
  async finalizarLista(listId: string): Promise<boolean> {
    this.isLoading.set(true);
    try {
      const { error } = await this.shoppingRepository.finalizarLista(listId);

      if (error) {
        await this.notificationService.mostrarError('No pudimos finalizar la compra.');
        return false;
      }

      await this.notificationService.mostrarExito('¡Compra finalizada con éxito!');
      await this.cargarListas();
      return true;

    } catch (e) {
      return false;
    } finally {
      this.isLoading.set(false);
    }
  }





   /**
   * Cambia la tienda de una lista completa (mueve todos sus productos)
   */
  async cambiarTiendaDeLista(listIdOrigen: string, nuevoMarketId: string): Promise<boolean> {
    this.isLoading.set(true);
    try {
      const { error } = await this.shoppingRepository.cambiarTiendaDeLista(listIdOrigen, nuevoMarketId);

      if (error) {
        await this.notificationService.mostrarError('No pudimos cambiar la tienda de la lista.');
        return false;
      }

      await this.notificationService.mostrarExito('Tienda cambiada y productos trasladados con éxito.');
      await this.cargarListas(); // Recargamos para reflejar los cambios
      return true;

    } catch (e) {
      await this.notificationService.mostrarError('Error inesperado al cambiar la tienda.');
      return false;
    } finally {
      this.isLoading.set(false);
    }
  }

}
