// ==========================================
// TYPES - Định nghĩa kiểu dữ liệu TypeScript
// ==========================================

export interface Product {
  id: number;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  category: string;
  description: string;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  badge?: 'sale' | 'new' | 'hot';
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
}

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  shippingInfo: ShippingInfo;
  paymentMethod: PaymentMethod;
  status: 'pending' | 'confirmed' | 'shipping' | 'delivered';
  createdAt: Date;
}

export interface ShippingInfo {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  district: string;
}

export type PaymentMethod = 'cod' | 'banking' | 'momo' | 'vnpay' | 'zalopay';
