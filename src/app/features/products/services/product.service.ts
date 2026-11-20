import { inject, Service, signal } from '@angular/core';
import { ProductRepository } from '../repositories/product.repository';
import { NotificationService } from '../../../core/services/notification.service';
import { ProductInterface } from '../interfaces/product.interface';

@Service()
export class ProductService {

private productRepository = inject(ProductRepository);
  private notificationService = inject(NotificationService);

  // Signals para el estado de la UI
  public productos = signal<ProductInterface[]>([]);
  public isLoading = signal<boolean>(false);

  // Signals para el contador (Paso 5)
  public totalProductos = signal<number>(0);
  public productosComprados = signal<number>(0);

  /**
   * Carga los productos de una lista y actualiza los contadores
   */
  async cargarProductos(listId: string) {
    this.isLoading.set(true);
    try {
      const { data, error } = await this.productRepository.obtenerProductosPorLista(listId);

      if (error) {
        await this.notificationService.mostrarError('No pudimos cargar los productos.');
        return;
      }

      this.productos.set(data || []);
      this.actualizarContadores();
    } catch (e) {
      await this.notificationService.mostrarError('Error inesperado al cargar productos.');
    } finally {
      this.isLoading.set(false);
    }
  }

  /**
   * Agrega un nuevo producto a la lista actual
   */
  async agregarProducto(listId: string, name: string, quantity: string): Promise<boolean> {
    this.isLoading.set(true);
    try {
      // 1. Insertamos y obtenemos el producto creado
      const { data, error } = await this.productRepository.crearProducto(listId, name, quantity);

      if (error) {
        await this.notificationService.mostrarError('No pudimos agregar el producto.');
        return false;
      }

      // 2. Actualizamos la lista localmente (SIN ir a Supabase de nuevo)
      if (data) {
        this.productos.update(prods => [...prods, data]);
        this.actualizarContadores();
      }

      await this.notificationService.mostrarExito('Producto agregado.');
      return true;

    } catch (e) {
      await this.notificationService.mostrarError('Error inesperado al agregar.');
      return false;
    } finally {
      this.isLoading.set(false);
    }
  }

  /**
   * Cambia el estado de un producto (check / desmarcar)
   */
  async cambiarEstado(productId: string, nuevoEstado: 'pending' | 'purchased', listId: string) {
    try {
      const { error } = await this.productRepository.actualizarEstadoProducto(productId, nuevoEstado);

      if (error) {
        await this.notificationService.mostrarError('No pudimos actualizar el producto.');
        return;
      }

      // Actualizamos el signal localmente para que sea instantáneo (optimistic UI)
      this.productos.update(prods =>
        prods.map(p => p.id === productId ? { ...p, status: nuevoEstado } : p)
      );

      this.actualizarContadores();
    } catch (e) {
      await this.notificationService.mostrarError('Error al actualizar.');
    }
  }

  /**
   * Elimina un producto de la lista
   */
  async eliminarProducto(productId: string, listId: string): Promise<boolean> {
    try {
      const { error } = await this.productRepository.eliminarProducto(productId);

      if (error) {
        await this.notificationService.mostrarError('No pudimos eliminar el producto.');
        return false;
      }

      await this.notificationService.mostrarExito('Producto eliminado.');
      await this.cargarProductos(listId); // Recargamos
      return true;
    } catch (e) {
      return false;
    }
  }

  /**
   * Calcula cuántos productos hay en total y cuántos están comprados
   */
  private actualizarContadores() {
    const prods = this.productos();
    this.totalProductos.set(prods.length);
    this.productosComprados.set(prods.filter(p => p.status === 'purchased').length);
  }

  async editarProducto(productId: string, name: string, quantity: string, listId: string): Promise<boolean> {
    this.isLoading.set(true);
    try {
      const { data, error } = await this.productRepository.actualizarProducto(productId, name, quantity);

      if (error) {
        await this.notificationService.mostrarError('No pudimos actualizar el producto.');
        return false;
      }

      // Actualizamos localmente
      if (data) {
        this.productos.update(prods =>
          prods.map(p => p.id === productId ? { ...p, name: data.name, quantity: data.quantity } : p)
        );
      }

      await this.notificationService.mostrarExito('Producto actualizado.');
      return true;
    } catch (e) {
      return false;
    } finally {
      this.isLoading.set(false);
    }
  }



  /**
   * Traslada un producto a otra tienda (Paso 7 y 8)
   */
  async trasladarProducto(productId: string, nuevoMarketId: string, listIdActual: string): Promise<boolean> {
    this.isLoading.set(true);
    try {
      const { error } = await this.productRepository.trasladarProductoALista(productId, nuevoMarketId);

      if (error) {
        await this.notificationService.mostrarError('No pudimos trasladar el producto. Intenta de nuevo.');
        return false;
      }

      await this.notificationService.mostrarExito('Producto trasladado con éxito.');

      // Recargamos los productos de la lista actual para que el producto desaparezca
      await this.cargarProductos(listIdActual);
      return true;

    } catch (e) {
      await this.notificationService.mostrarError('Error inesperado al trasladar.');
      return false;
    } finally {
      this.isLoading.set(false);
    }
  }

}
