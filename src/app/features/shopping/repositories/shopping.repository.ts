import { inject, Service } from '@angular/core';
import { Supabase } from '../../../core/supabase';
import { ShoppingInterface } from '../interfaces/shopping.interface';

@Service()
export class ShoppingRepository {

 private supabase = inject(Supabase);

  /**
   * 1. Obtiene todas las listas activas del usuario, con el nombre de la tienda
   */
  async obtenerListasActivas() {
    const { data, error } = await this.supabase.client
      .from('shopping_lists')
      .select(`
        *,
        markets (
          store_name
        )
      `)
      .eq('status', 'active')
      .order('created_at', { ascending: false });

    return { data: data as ShoppingInterface[] | null, error };
  }

  /**
   * 2. Crea una nueva lista de compras (con validación del Paso 9)
   */
  async crearLista(marketId: string) {
    const { data: { user } } = await this.supabase.client.auth.getUser();
    if (!user) return { data: null, error: { message: 'No hay sesión activa' } };

    // Verificamos si ya existe una lista activa para esta tienda
    const { data: existente } = await this.supabase.client
      .from('shopping_lists')
      .select('id')
      .eq('market_id', marketId)
      .eq('status', 'active')
      .maybeSingle();

    if (existente) {
      return { data: null, error: { message: 'Ya tienes una lista activa con este supermercado.' } };
    }

    const { data, error } = await this.supabase.client
      .from('shopping_lists')
      .insert([{ market_id: marketId, user_id: user.id, status: 'active' }])
      .select()
      .single();

    return { data, error };
  }

  /**
   * 3. Finaliza la compra (Paso 6: elimina la lista y sus productos por CASCADE)
   */
  async finalizarLista(listId: string) {
    // Al borrar la lista, la base de datos borrará los productos automáticamente
    const { error } = await this.supabase.client
      .from('shopping_lists')
      .delete()
      .eq('id', listId);

    return { error };
  }

  /**
   * 4. Busca si existe una lista activa para una tienda específica (Paso 8)
   */
  async buscarListaPorTienda(marketId: string) {
    const { data, error } = await this.supabase.client
      .from('shopping_lists')
      .select('*')
      .eq('market_id', marketId)
      .eq('status', 'active')
      .maybeSingle(); // Devuelve null si no encuentra nada, sin lanzar error

    return { data: data as ShoppingInterface | null, error };
  }






  /**
   * Cambia la tienda de una lista completa.
   * Mueve todos sus productos a la nueva tienda (o a su lista existente) y elimina la lista original.
   */
  async cambiarTiendaDeLista(listIdOrigen: string, nuevoMarketId: string) {
    // 1. Obtener todos los productos de la lista origen
    const { data: productos, error: errorProductos } = await this.supabase.client
      .from('products')
      .select('id')
      .eq('list_id', listIdOrigen);

    if (errorProductos) return { error: errorProductos };
    if (!productos || productos.length === 0) {
      // Si no hay productos, simplemente borramos la lista
      const { error: errorBorrar } = await this.supabase.client
        .from('shopping_lists')
        .delete()
        .eq('id', listIdOrigen);
      return { error: errorBorrar };
    }

    // 2. Trasladar cada producto a la nueva tienda usando la lógica del Paso 8
    // Nota: Aquí importamos el repositorio de productos para reutilizar su lógica
    // Como no podemos inyectarlo fácilmente aquí (por dependencias circulares),
    // vamos a replicar la lógica de buscar/crear lista destino.

    // Buscamos si ya existe una lista para la tienda destino
    const { data: listaExistente, error: errorBusqueda } = await this.supabase.client
      .from('shopping_lists')
      .select('id')
      .eq('market_id', nuevoMarketId)
      .eq('status', 'active')
      .maybeSingle();

    if (errorBusqueda) return { error: errorBusqueda };

    let destinoListId = listaExistente?.id;

    // Si no existe, la creamos
    if (!destinoListId) {
      const { data: { user } } = await this.supabase.client.auth.getUser();
      if (!user) return { error: { message: 'No hay sesión activa' } };

      const { data: nuevaLista, error: errorCreacion } = await this.supabase.client
        .from('shopping_lists')
        .insert([{ market_id: nuevoMarketId, user_id: user.id, status: 'active' }])
        .select()
        .single();

      if (errorCreacion) return { error: errorCreacion };
      destinoListId = nuevaLista.id;
    }

    // 3. Mover todos los productos a la lista destino
    const { error: errorMover } = await this.supabase.client
      .from('products')
      .update({ list_id: destinoListId })
      .eq('list_id', listIdOrigen);

    if (errorMover) return { error: errorMover };

    // 4. Eliminar la lista origen (ya está vacía)
    const { error: errorBorrar } = await this.supabase.client
      .from('shopping_lists')
      .delete()
      .eq('id', listIdOrigen);

    return { error: errorBorrar };
  }

}
