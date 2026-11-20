import { inject, Service, signal } from '@angular/core';
import { MarketRepository } from '../repositories/market.repository';
import { NotificationService } from '../../../core/services/notification.service';
import { MarketInterface } from '../interfaces/market.interface';

@Service()
export class MarketService {

 private marketRepository = inject(MarketRepository);
  private notificationService = inject(NotificationService);

  public tiendas = signal<MarketInterface[]>([]);
  public isLoading = signal<boolean>(false);

  // Cargar tiendas
  async cargarTiendas() {
    this.isLoading.set(true);
    try {
      const { data, error } = await this.marketRepository.obtenerTiendas();
      if (error) {
        await this.notificationService.mostrarError('No pudimos cargar tus tiendas.');
        return;
      }
      this.tiendas.set(data || []);
    } catch (e) {
      await this.notificationService.mostrarError('Error inesperado al cargar.');
    } finally {
      this.isLoading.set(false);
    }
  }

  // Crear tienda
  async crearTienda(storeName: string): Promise<boolean> {
    this.isLoading.set(true);
    try {
      const { error } = await this.marketRepository.crearTienda(storeName);
      if (error) {
        await this.notificationService.mostrarError('No pudimos guardar la tienda.');
        return false;
      }
      await this.notificationService.mostrarExito('¡Tienda guardada con éxito!');
      await this.cargarTiendas();
      return true;
    } catch (e) {
      await this.notificationService.mostrarError('Error inesperado al crear.');
      return false;
    } finally {
      this.isLoading.set(false);
    }
  }

  // Editar tienda
  async editarTienda(tiendaId: string, nuevoNombre: string): Promise<boolean> {
    this.isLoading.set(true);
    try {
      const { error } = await this.marketRepository.actualizarNombreTienda(tiendaId, nuevoNombre);
      if (error) {
        await this.notificationService.mostrarError('No pudimos actualizar el nombre.');
        return false;
      }
      await this.notificationService.mostrarExito('Nombre actualizado.');
      await this.cargarTiendas();
      return true;
    } catch (e) {
      return false;
    } finally {
      this.isLoading.set(false);
    }
  }

  // Eliminar tienda
  async eliminarTienda(tiendaId: string): Promise<boolean> {
    this.isLoading.set(true);
    try {
      const { error } = await this.marketRepository.eliminarTienda(tiendaId);
      if (error) {
        await this.notificationService.mostrarError('No pudimos eliminar la tienda.');
        return false;
      }
      await this.notificationService.mostrarExito('Tienda eliminada.');
      await this.cargarTiendas();
      return true;
    } catch (e) {
      return false;
    } finally {
      this.isLoading.set(false);
    }
  }


  async verificarListaActiva(tiendaId: string): Promise<boolean> {
    const { data } = await this.marketRepository.verificarListaActiva(tiendaId);
    return !!data; // Devuelve true si hay una lista activa, false si no
  }

}
