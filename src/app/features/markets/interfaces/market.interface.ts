export interface MarketInterface {
  id: string;
  user_id: string;
  store_name: string;
  status: 'pending' | 'completed';
  created_at: string;
  completed_at?: string | null;
}
