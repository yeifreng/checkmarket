export interface ShoppingInterface {
  id: string;
  market_id: string;
  user_id: string;
  status: 'active' | 'completed';
  created_at: string;
  completed_at?: string | null;

  // Relación opcional para cuando hagamos JOIN con la tabla de tiendas
  markets?: {
    store_name: string;
  };
}
