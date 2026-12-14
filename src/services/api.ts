// ==============================================================
// API SERVICE - KẾT NỐI FRONTEND VỚI SPRING BOOT BACKEND
// ==============================================================

import type { Product, Category, PaymentMethod } from '../types';
import { products as fallbackProducts, categories as fallbackCategories } from '../data/products';

const API_BASE_URL = 'http://localhost:8080/api';

// Helper lấy JWT Token từ localStorage
const getAuthHeaders = (): HeadersInit => {
  const token = localStorage.getItem('onlineshop_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export interface UserProfile {
  id: number;
  email: string;
  fullName: string;
  phone?: string;
  address?: string;
  role: string;
}

export interface AuthResponseData {
  token: string;
  tokenType: string;
  user: UserProfile;
}

export interface CreateOrderPayload {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  district: string;
  paymentMethod: PaymentMethod;
  items: {
    productId?: number;
    productName: string;
    productImage?: string;
    price: number;
    quantity: number;
  }[];
}

export const api = {
  // 1. Lấy danh sách sản phẩm (có lọc theo danh mục & tìm kiếm)
  async getProducts(category?: string, search?: string): Promise<Product[]> {
    try {
      const params = new URLSearchParams();
      if (category && category !== 'all') params.append('category', category);
      if (search && search.trim()) params.append('search', search.trim());

      const url = `${API_BASE_URL}/products${params.toString() ? `?${params.toString()}` : ''}`;
      const res = await fetch(url, { headers: getAuthHeaders() });

      if (!res.ok) throw new Error('Không thể tải sản phẩm từ backend');
      const json: ApiResponse<Product[]> = await res.json();
      return json.data;
    } catch (err) {
      console.warn('Backend chưa sẵn sàng, sử dụng dữ liệu mặc định:', err);
      // Fallback thông minh để trang web luôn hoạt động
      let list = fallbackProducts;
      if (category && category !== 'all') {
        list = list.filter((p) => p.category === category);
      }
      if (search && search.trim()) {
        const q = search.toLowerCase();
        list = list.filter(
          (p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
        );
      }
      return list;
    }
  },

  // 2. Lấy chi tiết một sản phẩm theo ID
  async getProductById(id: number): Promise<Product | null> {
    try {
      const res = await fetch(`${API_BASE_URL}/products/${id}`, { headers: getAuthHeaders() });
      if (!res.ok) throw new Error('Không tìm thấy sản phẩm');
      const json: ApiResponse<Product> = await res.json();
      return json.data;
    } catch {
      return fallbackProducts.find((p) => p.id === id) || null;
    }
  },

  // 3. Lấy danh sách danh mục
  async getCategories(): Promise<Category[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/categories`, { headers: getAuthHeaders() });
      if (!res.ok) throw new Error('Không thể tải danh mục');
      const json: ApiResponse<Category[]> = await res.json();
      return [{ id: 'all', name: 'Tất cả', icon: '🛍️' }, ...json.data];
    } catch {
      return fallbackCategories;
    }
  },

  // 4. Đăng nhập
  async login(email: string, password: string): Promise<AuthResponseData> {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.message || 'Đăng nhập thất bại!');
    }

    // Lưu token và thông tin user an toàn ở client storage
    localStorage.setItem('onlineshop_token', json.data.token);
    localStorage.setItem('onlineshop_user', JSON.stringify(json.data.user));

    return json.data;
  },

  // 5. Đăng ký tài khoản mới
  async register(data: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
    address?: string;
  }): Promise<AuthResponseData> {
    const res = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.message || 'Đăng ký thất bại!');
    }

    localStorage.setItem('onlineshop_token', json.data.token);
    localStorage.setItem('onlineshop_user', JSON.stringify(json.data.user));

    return json.data;
  },

  // 6. Đăng xuất
  logout() {
    localStorage.removeItem('onlineshop_token');
    localStorage.removeItem('onlineshop_user');
  },

  // 7. Lấy thông tin user hiện tại
  getCurrentUser(): UserProfile | null {
    const raw = localStorage.getItem('onlineshop_user');
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },

  // 8. Tạo đơn hàng mới
  async createOrder(payload: CreateOrderPayload) {
    const res = await fetch(`${API_BASE_URL}/orders`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });

    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.message || 'Không thể tạo đơn hàng!');
    }
    return json.data;
  },

  // 9. Lịch sử đơn hàng
  async getMyOrders(email?: string) {
    const query = email ? `?email=${encodeURIComponent(email)}` : '';
    const res = await fetch(`${API_BASE_URL}/orders/my-orders${query}`, {
      headers: getAuthHeaders(),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.message || 'Không thể lấy lịch sử đơn hàng');
    }
    return json.data;
  },
};
