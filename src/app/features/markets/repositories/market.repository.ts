import { inject, Service } from '@angular/core';
import { Supabase } from '../../../core/supabase';
import { MarketInterface } from '../interfaces/market.interface';

@Service()
export class MarketRepository {

  private supabase = inject(Supabase);

  async obtenerMercados() {
    const { data, error } = await this.supabase.client
      .from('markets')
      .select('*')
      .order('created_at', { ascending: false });

    return { data: data as MarketInterface[] | null, error };
  }

  async crearMercado(storeName: string) {
    // 1. Obtenemos el usuario actual aquí mismo
    const { data: { user } } = await this.supabase.client.auth.getUser();
    if (!user) return { data: null, error: { message: 'No hay sesión activa' } };

    // 2. Hacemos la inserción
    const { data, error } = await this.supabase.client
      .from('markets')
      .insert([{ store_name: storeName, user_id: user.id, status: 'pending' }])
      .select()
      .single();

    return { data, error };
  }

  async actualizarEstadoMercado(marketId: string, nuevoEstado: 'pending' | 'completed') {
    const { data, error } = await this.supabase.client
      .from('markets')
      .update({
        status: nuevoEstado,
        completed_at: nuevoEstado === 'completed' ? new Date().toISOString() : null
      })
      .eq('id', marketId)
      .select()
      .single();

    return { data, error };
  }

}
