import { inject, Service } from '@angular/core';
import { Supabase } from '../../../core/supabase';
import { MarketInterface } from '../interfaces/market.interface';

@Service()
export class MarketRepository {

 private supabase = inject(Supabase);

  // Obtener todas las tiendas del usuario
  async obtenerTiendas() {
    const { data, error } = await this.supabase.client
      .from('markets')
      .select('*')
      .order('created_at', { ascending: false });

    return { data: data as MarketInterface[] | null, error };
  }

  // Crear una nueva tienda
  async crearTienda(storeName: string) {
    const { data: { user } } = await this.supabase.client.auth.getUser();
    if (!user) return { data: null, error: { message: 'No hay sesión activa' } };

    const { data, error } = await this.supabase.client
      .from('markets')
      .insert([{ store_name: storeName, user_id: user.id }]) // Ya no enviamos status aquí
      .select()
      .single();

    return { data, error };
  }

  // Actualizar el nombre de la tienda
  async actualizarNombreTienda(tiendaId: string, nuevoNombre: string) {
    const { data, error } = await this.supabase.client
      .from('markets')
      .update({ store_name: nuevoNombre })
      .eq('id', tiendaId)
      .select()
      .single();
    return { data, error };
  }

  // Eliminar una tienda
  async eliminarTienda(tiendaId: string) {
    const { error } = await this.supabase.client
      .from('markets')
      .delete()
      .eq('id', tiendaId);
    return { error };
  }


  async verificarListaActiva(marketId: string) {
    const { data, error } = await this.supabase.client
      .from('shopping_lists')
      .select('id')
      .eq('market_id', marketId)
      .eq('status', 'active')
      .maybeSingle();

    return { data, error };
  }

}
