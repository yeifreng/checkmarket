import { inject, Service, signal } from '@angular/core';
import { MarketRepository } from '../repositories/market.repository';
import { NotificationService } from '../../../core/services/notification.service';
import { MarketInterface } from '../interfaces/market.interface';

@Service()
export class MarketService {

  private marketRepository = inject(MarketRepository);
  private notificationService = inject(NotificationService);

  public mercados = signal<MarketInterface[]>([]);
  public isLoading = signal<boolean>(false);

  async cargarMercados() {
    this.isLoading.set(true);
    try {
      const { data, error } = await this.marketRepository.obtenerMercados();

      if (error) {
        console.error('Error al cargar mercados:', error.message);
        await this.notificationService.mostrarError('No pudimos cargar tus mercados.');
        return;
      }

      this.mercados.set(data || []);
    } catch (e) {
      console.error('Error inesperado:', e);
      await this.notificationService.mostrarError('Ocurrió un error inesperado al cargar.');
    } finally {
      this.isLoading.set(false);
    }
  }

  async crearMercado(storeName: string): Promise<boolean> {
    this.isLoading.set(true);
    try {
      // Ya no le pasamos el userId, el repositorio se encarga
      const { error } = await this.marketRepository.crearMercado(storeName);

      if (error) {
        console.error('Error al crear mercado:', error.message);
        await this.notificationService.mostrarError('No pudimos crear el mercado. Intenta de nuevo.');
        return false;
      }

      await this.notificationService.mostrarExito('¡Mercado creado con éxito!');
      await this.cargarMercados();
      return true;

    } catch (e) {
      console.error('Error inesperado:', e);
      await this.notificationService.mostrarError('Ocurrió un error inesperado al crear.');
      return false;
    } finally {
      this.isLoading.set(false);
    }
  }

  async finalizarMercado(marketId: string): Promise<boolean> {
    this.isLoading.set(true);
    try {
      const { error } = await this.marketRepository.actualizarEstadoMercado(marketId, 'completed');

      if (error) {
        console.error('Error al finalizar mercado:', error.message);
        await this.notificationService.mostrarError('No pudimos finalizar el mercado.');
        return false;
      }

      await this.notificationService.mostrarExito('¡Mercado finalizado!');
      await this.cargarMercados();
      return true;

    } catch (e) {
      console.error('Error inesperado:', e);
      return false;
    } finally {
      this.isLoading.set(false);
    }
  }

}
