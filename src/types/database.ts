export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  compare_at_price: number | null;
  category: string;
  brand: string;
  image_url: string;
  specs: Record<string, string>;
  stock: number;
  in_stock: boolean;
  is_featured: boolean;
  created_at: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderItem {
  product_id: string;
  name: string;
  price: number;
  quantity: number;
  image_url: string;
}

export type OrderStatus =
  | "pendiente"
  | "verificado"
  | "enviado"
  | "completado"
  | "cancelado";

export interface Order {
  id: string;
  order_code: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  shipping_notes: string | null;
  items: OrderItem[];
  total: number;
  receipt_url: string | null;
  status: OrderStatus;
  created_at: string;
}