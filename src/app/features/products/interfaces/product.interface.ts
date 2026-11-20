export interface ProductInterface {
  id: string;
  list_id: string;
  name: string;
  quantity: string; // Aquí va "2 kg", "3 unidades", "1 litro", etc.
  status: 'pending' | 'purchased';
  created_at: string;
}
