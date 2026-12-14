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

export interface ProductPayload {
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  categoryId: string;
  description: string;
  rating?: number;
  reviewCount?: number;
  inStock?: boolean;
  badge?: string;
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

export type OrderStatus = 'pending' | 'confirmed' | 'shipping' | 'delivered' | 'cancelled';

export interface BackendOrderItem {
  id: number;
  productName: string;
  productImage?: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface BackendOrder {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  district: string;
  totalAmount: number;
  shippingFee: number;
  discountAmount?: number;
  couponCode?: string;
  finalAmount: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  note?: string;
  items: BackendOrderItem[];
  createdAt: string;
}

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  shippingInfo: ShippingInfo;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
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

export interface ProductReview {
  id: string;
  productId: number;
  author: string;
  rating: number;
  comment: string;
  createdAt: string;
}
