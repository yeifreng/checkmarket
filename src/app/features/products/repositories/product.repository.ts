import { inject, Service } from '@angular/core';
import { Supabase } from '../../../core/supabase';
import { ProductInterface } from '../interfaces/product.interface';

@Service()
export class ProductRepository {

private supabase = inject(Supabase);

  /**
   * 1. Obtiene todos los productos de una lista específica
   */
  async obtenerProductosPorLista(listId: string) {
    const { data, error } = await this.supabase.client
      .from('products')
      .select('*')
      .eq('list_id', listId)
      .order('created_at', { ascending: true });

    return { data: data as ProductInterface[] | null, error };
  }

  /**
   * 2. Crea un nuevo producto en una lista
   */
  async crearProducto(listId: string, name: string, quantity: string) {
    const { data, error } = await this.supabase.client
      .from('products')
      .insert([{
        list_id: listId,
        name: name,
        quantity: quantity,
        status: 'pending'
      }])
      .select()
      .single();

    return { data, error };
  }

  /**
   * 3. Actualiza el estado de un producto (pending / purchased)
   */
  async actualizarEstadoProducto(productId: string, nuevoEstado: 'pending' | 'purchased') {
    const { data, error } = await this.supabase.client
      .from('products')
      .update({ status: nuevoEstado })
      .eq('id', productId)
      .select()
      .single();

    return { data, error };
  }

  /**
   * 4. Elimina un producto
   */
  async eliminarProducto(productId: string) {
    const { error } = await this.supabase.client
      .from('products')
      .delete()
      .eq('id', productId);

    return { error };
  }

  async actualizarProducto(productId: string, name: string, quantity: string) {
    const { data, error } = await this.supabase.client
      .from('products')
      .update({ name: name, quantity: quantity })
      .eq('id', productId)
      .select()
      .single();
    return { data, error };
  }



  /**
   * Traslada un producto a una nueva lista (o a una existente si la tienda ya tiene una)
   * Cumple los Pasos 7 y 8
   */
  async trasladarProductoALista(productId: string, nuevoMarketId: string) {
    // 1. Buscamos si el usuario ya tiene una lista activa para la tienda destino
    const { data: listaExistente, error: errorBusqueda } = await this.supabase.client
      .from('shopping_lists')
      .select('id')
      .eq('market_id', nuevoMarketId)
      .eq('status', 'active')
      .maybeSingle();

    if (errorBusqueda) return { data: null, error: errorBusqueda };

    let destinoListId = listaExistente?.id;

    // 2. Si no existe la lista, la creamos
    if (!destinoListId) {
      const { data: { user } } = await this.supabase.client.auth.getUser();
      if (!user) return { data: null, error: { message: 'No hay sesión activa' } };

      const { data: nuevaLista, error: errorCreacion } = await this.supabase.client
        .from('shopping_lists')
        .insert([{ market_id: nuevoMarketId, user_id: user.id, status: 'active' }])
        .select()
        .single();

      if (errorCreacion) return { data: null, error: errorCreacion };
      destinoListId = nuevaLista.id;
    }

    // 3. Movemos el producto a la lista destino
    const { data: productoMovido, error: errorMover } = await this.supabase.client
      .from('products')
      .update({ list_id: destinoListId, status: 'pending' }) // Lo ponemos como pendiente en la nueva lista
      .eq('id', productId)
      .select()
      .single();

    return { data: productoMovido, error: errorMover };
  }

}
