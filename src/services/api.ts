// ==============================================================
// API SERVICE - KẾT NỐI FRONTEND VỚI SPRING BOOT BACKEND
// ==============================================================

import type {
  Product,
  ProductPayload,
  Category,
  PaymentMethod,
  BackendOrder,
  OrderStatus,
  ProductReview,
} from '../types';
import { products as fallbackProducts, categories as fallbackCategories } from '../data/products';

const API_BASE_URL = '/api';

const TOKEN_KEY = 'onlineshop_token';
const USER_KEY = 'onlineshop_user';

const networkError = (err: unknown): Error => {
  if (err instanceof TypeError) {
    return new Error(
      'Không thể kết nối máy chủ! Hãy chắc chắn backend đã chạy: mở terminal, gõ "cd backend" rồi "mvn spring-boot:run".'
    );
  }
  return err instanceof Error ? err : new Error('Có lỗi xảy ra, vui lòng thử lại');
};

export const getStoredToken = (): string | null => {
  return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
};

export const saveAuthSession = (token: string, user: UserProfile, remember = true) => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);

  const storage = remember ? localStorage : sessionStorage;
  storage.setItem(TOKEN_KEY, token);
  storage.setItem(USER_KEY, JSON.stringify(user));
};

export const updateStoredUser = (user: UserProfile) => {
  if (localStorage.getItem(TOKEN_KEY)) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } else if (sessionStorage.getItem(TOKEN_KEY)) {
    sessionStorage.setItem(USER_KEY, JSON.stringify(user));
  }
};

export const clearAuthSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
};

const getAuthHeaders = (): HeadersInit => {
  const token = getStoredToken();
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
  couponCode?: string;
  note?: string;
  items: {
    productId?: number;
    productName: string;
    productImage?: string;
    price: number;
    quantity: number;
  }[];
}

async function parseJsonSafe(res: Response) {
  const text = await res.text();
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return { success: false, message: 'Phản hồi máy chủ không hợp lệ' };
  }
}

export const api = {
  // 1. Lấy danh sách sản phẩm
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

  async getProductReviews(productId: number): Promise<ProductReview[]> {
    let res: Response;
    try {
      res = await fetch(`${API_BASE_URL}/products/${productId}/reviews`, {
        headers: getAuthHeaders(),
      });
    } catch (err) {
      throw networkError(err);
    }

    const json = await parseJsonSafe(res);
    if (!res.ok || !json.success) {
      throw new Error(json.message || 'Không thể tải đánh giá sản phẩm');
    }
    return json.data;
  },

  async createProductReview(
    productId: number,
    payload: { rating: number; comment: string }
  ): Promise<ProductReview> {
    let res: Response;
    try {
      res = await fetch(`${API_BASE_URL}/products/${productId}/reviews`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });
    } catch (err) {
      throw networkError(err);
    }

    const json = await parseJsonSafe(res);
    if (!res.ok || !json.success) {
      throw new Error(json.message || 'Không thể gửi đánh giá');
    }
    return json.data;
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
  async login(email: string, password: string, remember = true): Promise<AuthResponseData> {
    let res: Response;
    try {
      res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
    } catch (err) {
      throw networkError(err);
    }

    const json = await parseJsonSafe(res);
    if (!res.ok || !json.success) {
      throw new Error(json.message || 'Đăng nhập thất bại!');
    }

    saveAuthSession(json.data.token, json.data.user, remember);
    return json.data;
  },

  // 5. Đăng ký tài khoản mới
  async register(
    data: {
      fullName: string;
      email: string;
      password: string;
      phone?: string;
      address?: string;
    },
    remember = true
  ): Promise<AuthResponseData> {
    let res: Response;
    try {
      res = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
    } catch (err) {
      throw networkError(err);
    }

    const json = await parseJsonSafe(res);
    if (!res.ok || !json.success) {
      if (json.data && typeof json.data === 'object') {
        const firstErr = Object.values(json.data)[0];
        if (typeof firstErr === 'string') throw new Error(firstErr);
      }
      throw new Error(json.message || 'Đăng ký thất bại!');
    }

    saveAuthSession(json.data.token, json.data.user, remember);
    return json.data;
  },

  // 6. Đăng xuất (hủy JWT ở server & xóa token ở client)
  async logout(): Promise<void> {
    const token = getStoredToken();
    try {
      if (token) {
        await fetch(`${API_BASE_URL}/auth/logout`, {
          method: 'POST',
          headers: getAuthHeaders(),
        });
      }
    } catch {
      // Vẫn xóa phiên cục bộ ngay cả khi backend không phản hồi
    } finally {
      clearAuthSession();
    }
  },

  // 7. Xác thực token & lấy thông tin user hiện tại từ backend
  async getMe(): Promise<UserProfile | null> {
    const token = getStoredToken();
    if (!token) return null;

    try {
      const res = await fetch(`${API_BASE_URL}/auth/me`, {
        headers: getAuthHeaders(),
      });
      if (res.status === 401 || res.status === 403) {
        clearAuthSession();
        return null;
      }
      if (!res.ok) return this.getCurrentUser();
      const json: ApiResponse<UserProfile> = await res.json();
      if (json.success && json.data) {
        updateStoredUser(json.data);
        return json.data;
      }
      return null;
    } catch {
      return this.getCurrentUser();
    }
  },

  // 8. Cập nhật hồ sơ cá nhân
  async updateProfile(payload: {
    fullName: string;
    phone?: string;
    address?: string;
  }): Promise<UserProfile> {
    let res: Response;
    try {
      res = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });
    } catch (err) {
      throw networkError(err);
    }

    const json = await parseJsonSafe(res);
    if (!res.ok || !json.success) {
      throw new Error(json.message || 'Không thể cập nhật thông tin cá nhân');
    }
    updateStoredUser(json.data);
    return json.data;
  },

  // 9. Đổi mật khẩu
  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    let res: Response;
    try {
      res = await fetch(`${API_BASE_URL}/auth/change-password`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ currentPassword, newPassword }),
      });
    } catch (err) {
      throw networkError(err);
    }

    const json = await parseJsonSafe(res);
    if (!res.ok || !json.success) {
      throw new Error(json.message || 'Không thể đổi mật khẩu');
    }
  },

  // 10. Lấy thông tin user đang lưu ở client storage
  getCurrentUser(): UserProfile | null {
    const raw = localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },

  // 11. Tạo đơn hàng mới
  async createOrder(payload: CreateOrderPayload): Promise<BackendOrder> {
    let res: Response;
    try {
      res = await fetch(`${API_BASE_URL}/orders`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });
    } catch (err) {
      throw networkError(err);
    }

    const json = await parseJsonSafe(res);
    if (!res.ok || !json.success) {
      throw new Error(json.message || 'Không thể tạo đơn hàng!');
    }
    return json.data;
  },

  // 12. Lịch sử đơn hàng của người dùng
  async getMyOrders(email?: string): Promise<BackendOrder[]> {
    let res: Response;
    try {
      const query = email ? `?email=${encodeURIComponent(email)}` : '';
      res = await fetch(`${API_BASE_URL}/orders/my-orders${query}`, {
        headers: getAuthHeaders(),
      });
    } catch (err) {
      throw networkError(err);
    }
    const json = await parseJsonSafe(res);
    if (!res.ok || !json.success) {
      throw new Error(json.message || 'Không thể lấy lịch sử đơn hàng');
    }
    return json.data;
  },

  // 13. Tra cứu đơn hàng theo mã
  async getOrderById(id: string): Promise<BackendOrder> {
    let res: Response;
    try {
      res = await fetch(`${API_BASE_URL}/orders/${encodeURIComponent(id)}`, {
        headers: getAuthHeaders(),
      });
    } catch (err) {
      throw networkError(err);
    }
    const json = await parseJsonSafe(res);
    if (!res.ok || !json.success) {
      throw new Error(json.message || 'Không tìm thấy đơn hàng');
    }
    return json.data;
  },

  // 14. Hủy đơn hàng
  async cancelOrder(id: string): Promise<BackendOrder> {
    let res: Response;
    try {
      res = await fetch(`${API_BASE_URL}/orders/${encodeURIComponent(id)}/cancel`, {
        method: 'POST',
        headers: getAuthHeaders(),
      });
    } catch (err) {
      throw networkError(err);
    }
    const json = await parseJsonSafe(res);
    if (!res.ok || !json.success) {
      throw new Error(json.message || 'Không thể hủy đơn hàng');
    }
    return json.data;
  },

  // === ADMIN APIs ===
  async getAllOrders(): Promise<BackendOrder[]> {
    const res = await fetch(`${API_BASE_URL}/orders`, { headers: getAuthHeaders() });
    const json = await parseJsonSafe(res);
    if (!res.ok || !json.success) {
      throw new Error(json.message || 'Không thể tải danh sách đơn hàng');
    }
    return json.data;
  },

  async updateOrderStatus(id: string, status: OrderStatus): Promise<BackendOrder> {
    const res = await fetch(`${API_BASE_URL}/orders/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status }),
    });
    const json = await parseJsonSafe(res);
    if (!res.ok || !json.success) {
      throw new Error(json.message || 'Không thể cập nhật trạng thái đơn hàng');
    }
    return json.data;
  },

  async createProduct(payload: ProductPayload): Promise<Product> {
    const res = await fetch(`${API_BASE_URL}/products`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    const json = await parseJsonSafe(res);
    if (!res.ok || !json.success) {
      throw new Error(json.message || 'Không thể thêm sản phẩm');
    }
    return json.data;
  },

  async updateProduct(id: number, payload: ProductPayload): Promise<Product> {
    const res = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    const json = await parseJsonSafe(res);
    if (!res.ok || !json.success) {
      throw new Error(json.message || 'Không thể cập nhật sản phẩm');
    }
    return json.data;
  },

  async deleteProduct(id: number): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    const json = await parseJsonSafe(res);
    if (!res.ok || !json.success) {
      throw new Error(json.message || 'Không thể xóa sản phẩm');
    }
  },

  async createCategory(payload: Category): Promise<Category> {
    const res = await fetch(`${API_BASE_URL}/categories`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    const json = await parseJsonSafe(res);
    if (!res.ok || !json.success) {
      throw new Error(json.message || 'Không thể tạo danh mục');
    }
    return json.data;
  },

  async updateCategory(id: string, payload: { name: string; icon: string }): Promise<Category> {
    const res = await fetch(`${API_BASE_URL}/categories/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    const json = await parseJsonSafe(res);
    if (!res.ok || !json.success) {
      throw new Error(json.message || 'Không thể cập nhật danh mục');
    }
    return json.data;
  },

  async deleteCategory(id: string): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/categories/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    const json = await parseJsonSafe(res);
    if (!res.ok || !json.success) {
      throw new Error(json.message || 'Không thể xóa danh mục');
    }
  },

  async getAllUsers(): Promise<UserProfile[]> {
    const res = await fetch(`${API_BASE_URL}/users`, { headers: getAuthHeaders() });
    const json = await parseJsonSafe(res);
    if (!res.ok || !json.success) {
      throw new Error(json.message || 'Không thể tải danh sách người dùng');
    }
    return json.data;
  },

  async updateUserRole(userId: number, role: 'ROLE_USER' | 'ROLE_ADMIN'): Promise<UserProfile> {
    const res = await fetch(`${API_BASE_URL}/users/${userId}/role`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ role }),
    });
    const json = await parseJsonSafe(res);
    if (!res.ok || !json.success) {
      throw new Error(json.message || 'Không thể cập nhật vai trò');
    }
    return json.data;
  },
};
