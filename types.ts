
export enum UserRole {
  ADMIN = 'admin',
  CUSTOMER = 'customer'
}

export interface User {
  id: number;
  email: string; // Changed from username to email
  password?: string;
  role: UserRole;
  emailVerified: boolean; // Added for verification status
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stock_quantity: number;
  image_url: string;
  category: string;
}

export interface Review {
  id: number;
  product_id: number;
  user_id: number;
  email: string; // Changed from username to email
  rating: number;
  comment: string;
  date: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  product_name: string;
  quantity: number;
  price_at_purchase: number;
}

export interface Order {
  id: number;
  user_id: number;
  total_price: number;
  order_date: string;
  items: OrderItem[];
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface SalesAnalytics {
  product_id: number;
  product_name: string;
  total_sold: number;
  revenue: number;
}
