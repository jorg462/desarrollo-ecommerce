export interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number; // En centavos (ej: 8500 = $85.00)
  image_url: string | null;
  stock: number;
  created_at?: string;
}

export interface CartItem {
  id: string;
  name: string;
  price: number;
  image_url: string | null;
  quantity: number;
  maxStock: number;
}