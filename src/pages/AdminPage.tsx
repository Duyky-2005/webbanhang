// ==========================================
// ADMIN PAGE COMPONENT
// Giao diện Quản trị viên tách biệt hoàn toàn với giao diện người dùng
// Quản lý: Tổng quan, Mặt hàng, Danh mục, Đơn hàng, Tài khoản, Hồ sơ Admin
// ==========================================

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { api, type UserProfile } from '../services/api';
import { formatPrice } from '../utils/helpers';
import type { Product, Category, BackendOrder, OrderStatus } from '../types';
import '../styles/admin.css';

interface AdminPageProps {
  onNavigate: (page: string) => void;
  onToast: (msg: string) => void;
}

type AdminTab = 'overview' | 'products' | 'categories' | 'orders' | 'users' | 'settings';

const STATUS_META: Record<OrderStatus, { label: string; bg: string; color: string }> = {
  pending: { label: 'Chờ xác nhận', bg: '#FEF3C7', color: '#B45309' },
  confirmed: { label: 'Đã xác nhận', bg: '#DBEAFE', color: '#1D4ED8' },
  shipping: { label: 'Đang giao hàng', bg: '#E0E7FF', color: '#4338CA' },
  delivered: { label: 'Đã giao hàng', bg: '#DCFCE7', color: '#15803D' },
  cancelled: { label: 'Đã hủy', bg: '#FEE2E2', color: '#B91C1C' },
};

const emptyProductForm = {
  name: '',
  price: '',
  originalPrice: '',
  image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop',
  categoryId: 'electronics',
  description: '',
  inStock: true,
  badge: '',
};

const emptyCategoryForm = {
  id: '',
  name: '',
  icon: '🛍️',
};

const AdminPage: React.FC<AdminPageProps> = ({ onNavigate, onToast }) => {
  const { user, isAdmin, logout, updateProfile } = useAuth();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<BackendOrder[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(false);

  // Bộ lọc mặt hàng
  const [prodSearch, setProdSearch] = useState('');
  const [prodCategoryFilter, setProdCategoryFilter] = useState('all');
  const [prodStockFilter, setProdStockFilter] = useState<'all' | 'in' | 'out'>('all');

  // Bộ lọc đơn hàng
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<BackendOrder | null>(null);

  // Modal Mặt hàng
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [productForm, setProductForm] = useState(emptyProductForm);
  const [savingProduct, setSavingProduct] = useState(false);

  // Modal Danh mục
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [categoryForm, setCategoryForm] = useState(emptyCategoryForm);
  const [savingCategory, setSavingCategory] = useState(false);

  // Cài đặt Admin
  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });
  const [passForm, setPassForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [prods, cats, ords, usrs] = await Promise.all([
        api.getProducts(),
        api.getCategories(),
        api.getAllOrders().catch(() => []),
        api.getAllUsers().catch(() => []),
      ]);
      setProducts(prods);
      setCategories(cats.filter((c) => c.id !== 'all'));
      setOrders(ords);
      setUsers(usrs);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) {
      loadData();
    }
  }, [isAdmin, loadData]);

  useEffect(() => {
    if (user) {
      setProfileForm({
        fullName: user.fullName || '',
        phone: user.phone || '',
        address: user.address || '',
      });
    }
  }, [user]);

  const categoryMap = useMemo(() => {
    const map: Record<string, Category> = {};
    categories.forEach((c) => {
      map[c.id] = c;
    });
    return map;
  }, [categories]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (prodCategoryFilter !== 'all' && p.category !== prodCategoryFilter) return false;
      if (prodStockFilter === 'in' && !p.inStock) return false;
      if (prodStockFilter === 'out' && p.inStock) return false;
      if (prodSearch.trim()) {
        const q = prodSearch.toLowerCase();
        if (!p.name.toLowerCase().includes(q) && !p.description.toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [products, prodCategoryFilter, prodStockFilter, prodSearch]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (orderStatusFilter !== 'all' && o.status !== orderStatusFilter) return false;
      if (orderSearch.trim()) {
        const q = orderSearch.toLowerCase();
        if (
          !o.id.toLowerCase().includes(q) &&
          !o.fullName.toLowerCase().includes(q) &&
          !o.phone.toLowerCase().includes(q) &&
          !o.email.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [orders, orderStatusFilter, orderSearch]);

  if (!isAdmin) {
    return (
      <div className="container" style={{ padding: '4rem 1rem', textAlign: 'center' }}>
        <h2>🔒 Khu vực dành riêng cho Quản trị viên</h2>
        <p style={{ color: 'var(--gray-500)', margin: '0.75rem 0 1.5rem' }}>
          Vui lòng đăng nhập bằng tài khoản Quản trị viên (<code>admin@onlineshop.vn</code>) để truy cập hệ thống quản lý.
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
          <button className="btn btn-primary" onClick={() => onNavigate('login')}>
            🔐 Đăng nhập Quản trị
          </button>
          <button className="btn btn-outline" onClick={() => onNavigate('home')}>
            🏠 Về trang cửa hàng
          </button>
        </div>
      </div>
    );
  }

  // === Handlers Mặt hàng ===
  const openAddProduct = () => {
    setEditingProductId(null);
    setProductForm({
      ...emptyProductForm,
      categoryId: categories[0]?.id || 'electronics',
    });
    setShowProductModal(true);
  };

  const openEditProduct = (p: Product) => {
    setEditingProductId(p.id);
    setProductForm({
      name: p.name,
      price: String(p.price),
      originalPrice: p.originalPrice ? String(p.originalPrice) : '',
      image: p.image,
      categoryId: p.category,
      description: p.description,
      inStock: p.inStock,
      badge: p.badge || '',
    });
    setShowProductModal(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const price = Number(productForm.price);
    const originalPrice = productForm.originalPrice ? Number(productForm.originalPrice) : undefined;
    if (!price || price <= 0) {
      onToast('❌ Giá bán phải lớn hơn 0');
      return;
    }

    setSavingProduct(true);
    try {
      const payload = {
        name: productForm.name.trim(),
        price,
        originalPrice,
        image: productForm.image.trim(),
        categoryId: productForm.categoryId,
        description: productForm.description.trim(),
        inStock: productForm.inStock,
        badge: productForm.badge || undefined,
      };
      if (editingProductId) {
        await api.updateProduct(editingProductId, payload);
        onToast('✅ Cập nhật mặt hàng thành công!');
      } else {
        await api.createProduct(payload);
        onToast('✅ Thêm mặt hàng mới thành công!');
      }
      setShowProductModal(false);
      loadData();
    } catch (err: unknown) {
      onToast(`❌ ${err instanceof Error ? err.message : 'Lỗi lưu mặt hàng'}`);
    } finally {
      setSavingProduct(false);
    }
  };

  const handleToggleStock = async (p: Product) => {
    try {
      await api.updateProduct(p.id, {
        name: p.name,
        price: p.price,
        originalPrice: p.originalPrice,
        image: p.image,
        categoryId: p.category,
        description: p.description,
        rating: p.rating,
        reviewCount: p.reviewCount,
        inStock: !p.inStock,
        badge: p.badge,
      });
      onToast(!p.inStock ? `✅ Đã mở bán "${p.name}"` : `⏸️ Đã tạm ngưng bán "${p.name}"`);
      loadData();
    } catch (err: unknown) {
      onToast(`❌ ${err instanceof Error ? err.message : 'Không thể cập nhật trạng thái'}`);
    }
  };

  const handleDeleteProduct = async (p: Product) => {
    if (!window.confirm(`Bạn có chắc muốn xóa mặt hàng "${p.name}"?`)) return;
    try {
      await api.deleteProduct(p.id);
      onToast('🗑️ Đã xóa mặt hàng');
      loadData();
    } catch (err: unknown) {
      onToast(`❌ ${err instanceof Error ? err.message : 'Không thể xóa mặt hàng'}`);
    }
  };

  // === Handlers Danh mục ===
  const openAddCategory = () => {
    setEditingCategoryId(null);
    setCategoryForm(emptyCategoryForm);
    setShowCategoryModal(true);
  };

  const openEditCategory = (c: Category) => {
    setEditingCategoryId(c.id);
    setCategoryForm({ id: c.id, name: c.name, icon: c.icon });
    setShowCategoryModal(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCategory(true);
    try {
      if (editingCategoryId) {
        await api.updateCategory(editingCategoryId, {
          name: categoryForm.name.trim(),
          icon: categoryForm.icon.trim() || '🛍️',
        });
        onToast('✅ Cập nhật danh mục thành công!');
      } else {
        await api.createCategory({
          id: categoryForm.id.trim().toLowerCase(),
          name: categoryForm.name.trim(),
          icon: categoryForm.icon.trim() || '🛍️',
        });
        onToast('✅ Thêm danh mục mới thành công!');
      }
      setShowCategoryModal(false);
      loadData();
    } catch (err: unknown) {
      onToast(`❌ ${err instanceof Error ? err.message : 'Lỗi lưu danh mục'}`);
    } finally {
      setSavingCategory(false);
    }
  };

  const handleDeleteCategory = async (c: Category) => {
    if (!window.confirm(`Xóa danh mục "${c.name}"?`)) return;
    try {
      await api.deleteCategory(c.id);
      onToast('🗑️ Đã xóa danh mục');
      loadData();
    } catch (err: unknown) {
      onToast(`❌ ${err instanceof Error ? err.message : 'Không thể xóa danh mục'}`);
    }
  };

  // === Handlers Đơn hàng & Tài khoản ===
  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    try {
      const updated = await api.updateOrderStatus(orderId, status);
      onToast(`✅ Đã cập nhật đơn #${orderId}`);
      if (selectedOrder?.id === orderId) setSelectedOrder(updated);
      loadData();
    } catch (err: unknown) {
      onToast(`❌ ${err instanceof Error ? err.message : 'Lỗi cập nhật trạng thái'}`);
    }
  };

  const handleRoleChange = async (targetUser: UserProfile, role: 'ROLE_USER' | 'ROLE_ADMIN') => {
    try {
      await api.updateUserRole(targetUser.id, role);
      onToast(`✅ Đã đổi quyền ${targetUser.fullName} thành ${role === 'ROLE_ADMIN' ? 'Quản trị viên' : 'Khách hàng'}`);
      loadData();
    } catch (err: unknown) {
      onToast(`❌ ${err instanceof Error ? err.message : 'Không thể đổi quyền'}`);
    }
  };

  const handleLogout = async () => {
    await logout();
    onToast('👋 Quản trị viên đã đăng xuất!');
    onNavigate('login');
  };

  const totalRevenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.finalAmount, 0);
  const pendingCount = orders.filter((o) => o.status === 'pending').length;
  const inStockCount = products.filter((p) => p.inStock).length;

  const tabTitles: Record<AdminTab, string> = {
    overview: '📊 Tổng quan hệ thống',
    products: '📦 Quản lý Mặt hàng',
    categories: '🗂️ Quản lý Danh mục',
    orders: '🧾 Quản lý Đơn hàng',
    users: '👥 Quản lý Tài khoản',
    settings: '⚙️ Tài khoản Quản trị viên',
  };

  return (
    <div className="admin-shell">
      {/* Sidebar riêng cho Admin */}
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="admin-brand-icon">🛡️</div>
          <div>
            <div className="admin-brand-title">OnlineShop Admin</div>
            <div className="admin-brand-sub">Hệ thống Quản trị</div>
          </div>
        </div>

        <nav className="admin-nav">
          <button
            className={`admin-nav-btn ${tab === 'overview' ? 'active' : ''}`}
            onClick={() => setTab('overview')}
          >
            <span>📊 Tổng quan</span>
          </button>

          <button
            className={`admin-nav-btn ${tab === 'products' ? 'active' : ''}`}
            onClick={() => setTab('products')}
          >
            <span>📦 Quản lý Mặt hàng</span>
            <span className="admin-nav-badge">{products.length}</span>
          </button>

          <button
            className={`admin-nav-btn ${tab === 'categories' ? 'active' : ''}`}
            onClick={() => setTab('categories')}
          >
            <span>🗂️ Danh mục</span>
            <span className="admin-nav-badge">{categories.length}</span>
          </button>

          <button
            className={`admin-nav-btn ${tab === 'orders' ? 'active' : ''}`}
            onClick={() => setTab('orders')}
          >
            <span>🧾 Đơn hàng</span>
            <span className="admin-nav-badge">{orders.length}</span>
          </button>

          <button
            className={`admin-nav-btn ${tab === 'users' ? 'active' : ''}`}
            onClick={() => setTab('users')}
          >
            <span>👥 Tài khoản</span>
            <span className="admin-nav-badge">{users.length}</span>
          </button>

          <button
            className={`admin-nav-btn ${tab === 'settings' ? 'active' : ''}`}
            onClick={() => setTab('settings')}
          >
            <span>⚙️ Hồ sơ Admin</span>
          </button>
        </nav>

        <div className="admin-sidebar-footer">
          <div style={{ padding: '0.4rem 0.5rem', fontSize: '0.78rem', color: '#94A3B8' }}>
            Đang đăng nhập: <strong style={{ color: '#FFFFFF' }}>{user?.fullName}</strong>
          </div>
          <button
            className="admin-nav-btn"
            style={{ background: 'rgba(59,130,246,0.16)', color: '#93C5FD' }}
            onClick={() => onNavigate('home')}
          >
            <span>🛍️ Xem giao diện cửa hàng</span>
          </button>
          <button
            className="admin-nav-btn"
            style={{ background: 'rgba(239,68,68,0.15)', color: '#FCA5A5' }}
            onClick={handleLogout}
          >
            <span>🚪 Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* Vùng làm việc chính */}
      <div className="admin-main">
        <header className="admin-topbar">
          <div>
            <h1 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#0F172A' }}>
              {tabTitles[tab]}
            </h1>
            <p style={{ fontSize: '0.8rem', color: '#64748B' }}>
              Chế độ Quản trị viên · {user?.email}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button className="btn btn-outline btn-sm" onClick={loadData} disabled={loading}>
              🔄 Làm mới dữ liệu
            </button>
            <button className="btn btn-primary btn-sm" onClick={openAddProduct}>
              ➕ Thêm mặt hàng
            </button>
          </div>
        </header>

        <div className="admin-content">
          {/* TAB 1: TỔNG QUAN */}
          {tab === 'overview' && (
            <>
              <div className="admin-kpi-grid">
                <div className="admin-kpi-card">
                  <div className="admin-kpi-icon" style={{ background: '#DCFCE7', color: '#15803D' }}>
                    💰
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: '#64748B' }}>Doanh thu hệ thống</div>
                    <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#15803D' }}>
                      {formatPrice(totalRevenue)}
                    </div>
                  </div>
                </div>

                <div className="admin-kpi-card">
                  <div className="admin-kpi-icon" style={{ background: '#DBEAFE', color: '#1D4ED8' }}>
                    📦
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: '#64748B' }}>Mặt hàng đang bán</div>
                    <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#1D4ED8' }}>
                      {inStockCount} / {products.length}
                    </div>
                  </div>
                </div>

                <div className="admin-kpi-card">
                  <div className="admin-kpi-icon" style={{ background: '#FEF3C7', color: '#B45309' }}>
                    🧾
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: '#64748B' }}>Đơn chờ xác nhận</div>
                    <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#B45309' }}>
                      {pendingCount} / {orders.length}
                    </div>
                  </div>
                </div>

                <div className="admin-kpi-card">
                  <div className="admin-kpi-icon" style={{ background: '#EDE9FE', color: '#6D28D9' }}>
                    👥
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: '#64748B' }}>Người dùng hệ thống</div>
                    <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#6D28D9' }}>
                      {users.length} tài khoản
                    </div>
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                  gap: '1.25rem',
                  marginBottom: '1.5rem',
                }}
              >
                {/* Thống kê theo danh mục */}
                <div className="admin-panel" style={{ padding: '1.25rem' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>
                    🗂️ Phân bổ mặt hàng theo danh mục
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    {categories.map((c) => {
                      const count = products.filter((p) => p.category === c.id).length;
                      const pct = products.length ? Math.round((count / products.length) * 100) : 0;
                      return (
                        <div key={c.id}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: '0.2rem' }}>
                            <span>{c.icon} {c.name}</span>
                            <strong>{count} mặt hàng ({pct}%)</strong>
                          </div>
                          <div style={{ height: '8px', background: '#E2E8F0', borderRadius: '999px', overflow: 'hidden' }}>
                            <div style={{ width: `${pct}%`, height: '100%', background: '#2563EB' }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Thống kê trạng thái đơn hàng */}
                <div className="admin-panel" style={{ padding: '1.25rem' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>
                    📈 Trạng thái đơn hàng
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                    {(Object.keys(STATUS_META) as OrderStatus[]).map((st) => {
                      const count = orders.filter((o) => o.status === st).length;
                      const meta = STATUS_META[st];
                      return (
                        <div
                          key={st}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '0.55rem 0.75rem',
                            borderRadius: '8px',
                            background: '#F8FAFC',
                          }}
                        >
                          <span
                            className="badge"
                            style={{ background: meta.bg, color: meta.color }}
                          >
                            {meta.label}
                          </span>
                          <strong>{count} đơn</strong>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Đơn hàng gần nhất */}
              <div className="admin-panel">
                <div className="admin-panel-header">
                  <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>🧾 Đơn hàng mới nhất</h3>
                  <button className="btn btn-outline btn-sm" onClick={() => setTab('orders')}>
                    Xem tất cả →
                  </button>
                </div>
                <div className="admin-table-wrap">
                  {orders.length === 0 ? (
                    <p style={{ padding: '1.5rem', textAlign: 'center', color: '#64748B' }}>
                      Chưa có đơn hàng nào.
                    </p>
                  ) : (
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Mã đơn</th>
                          <th>Khách hàng</th>
                          <th>Tổng tiền</th>
                          <th>Trạng thái</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.slice(0, 5).map((o) => {
                          const meta = STATUS_META[o.status] || STATUS_META.pending;
                          return (
                            <tr key={o.id}>
                              <td style={{ fontWeight: 700, color: '#2563EB' }}>#{o.id}</td>
                              <td>{o.fullName} · {o.phone}</td>
                              <td style={{ fontWeight: 700 }}>{formatPrice(o.finalAmount)}</td>
                              <td>
                                <span className="badge" style={{ background: meta.bg, color: meta.color }}>
                                  {meta.label}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </>
          )}

          {/* TAB 2: QUẢN LÝ MẶT HÀNG */}
          {tab === 'products' && (
            <div className="admin-panel">
              <div className="admin-panel-header">
                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', flex: 1 }}>
                  <input
                    className="form-input"
                    style={{ minWidth: '220px', flex: 1, maxWidth: '340px' }}
                    placeholder="🔍 Tìm kiếm mặt hàng..."
                    value={prodSearch}
                    onChange={(e) => setProdSearch(e.target.value)}
                  />
                  <select
                    className="form-select"
                    value={prodCategoryFilter}
                    onChange={(e) => setProdCategoryFilter(e.target.value)}
                  >
                    <option value="all">Tất cả danh mục</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.icon} {c.name}
                      </option>
                    ))}
                  </select>
                  <select
                    className="form-select"
                    value={prodStockFilter}
                    onChange={(e) => setProdStockFilter(e.target.value as 'all' | 'in' | 'out')}
                  >
                    <option value="all">Tất cả trạng thái</option>
                    <option value="in">Còn hàng</option>
                    <option value="out">Hết hàng</option>
                  </select>
                </div>
                <button className="btn btn-primary" onClick={openAddProduct}>
                  ➕ Thêm mặt hàng mới
                </button>
              </div>

              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Mặt hàng</th>
                      <th>Danh mục</th>
                      <th>Giá bán</th>
                      <th>Nhãn</th>
                      <th>Tình trạng</th>
                      <th style={{ textAlign: 'right' }}>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((p) => {
                      const cat = categoryMap[p.category];
                      return (
                        <tr key={p.id}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                              <img
                                src={p.image}
                                alt={p.name}
                                style={{ width: '46px', height: '46px', borderRadius: '8px', objectFit: 'cover' }}
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src =
                                    'https://placehold.co/80x80/BBDEFB/1565C0?text=IMG';
                                }}
                              />
                              <div>
                                <div style={{ fontWeight: 700, color: '#0F172A' }}>{p.name}</div>
                                <div style={{ fontSize: '0.75rem', color: '#64748B' }}>
                                  ID #{p.id} · ⭐ {p.rating} ({p.reviewCount})
                                </div>
                              </div>
                            </div>
                          </td>
                          <td>{cat ? `${cat.icon} ${cat.name}` : p.category}</td>
                          <td>
                            <div style={{ fontWeight: 700, color: '#2563EB' }}>{formatPrice(p.price)}</div>
                            {p.originalPrice && (
                              <div style={{ fontSize: '0.75rem', color: '#94A3B8', textDecoration: 'line-through' }}>
                                {formatPrice(p.originalPrice)}
                              </div>
                            )}
                          </td>
                          <td>
                            {p.badge ? (
                              <span className={`badge badge-${p.badge}`}>{p.badge.toUpperCase()}</span>
                            ) : (
                              <span style={{ color: '#94A3B8' }}>—</span>
                            )}
                          </td>
                          <td>
                            <button
                              type="button"
                              onClick={() => handleToggleStock(p)}
                              className="badge"
                              style={{
                                border: 'none',
                                cursor: 'pointer',
                                background: p.inStock ? '#DCFCE7' : '#FEE2E2',
                                color: p.inStock ? '#15803D' : '#B91C1C',
                              }}
                              title="Nhấn để bật/tắt tình trạng kho"
                            >
                              {p.inStock ? '✅ Còn hàng' : '❌ Hết hàng'}
                            </button>
                          </td>
                          <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                            <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                              <button className="btn btn-outline btn-sm" onClick={() => openEditProduct(p)}>
                                ✏️ Sửa
                              </button>
                              <button className="btn btn-danger btn-sm" onClick={() => handleDeleteProduct(p)}>
                                🗑️ Xóa
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: QUẢN LÝ DANH MỤC */}
          {tab === 'categories' && (
            <div className="admin-panel">
              <div className="admin-panel-header">
                <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>
                  Danh sách danh mục sản phẩm ({categories.length})
                </h3>
                <button className="btn btn-primary" onClick={openAddCategory}>
                  ➕ Thêm danh mục
                </button>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Icon</th>
                      <th>Mã danh mục (ID)</th>
                      <th>Tên danh mục</th>
                      <th>Số mặt hàng</th>
                      <th style={{ textAlign: 'right' }}>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map((c) => {
                      const count = products.filter((p) => p.category === c.id).length;
                      return (
                        <tr key={c.id}>
                          <td style={{ fontSize: '1.4rem' }}>{c.icon}</td>
                          <td><code>{c.id}</code></td>
                          <td style={{ fontWeight: 700 }}>{c.name}</td>
                          <td>{count} sản phẩm</td>
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                              <button className="btn btn-outline btn-sm" onClick={() => openEditCategory(c)}>
                                ✏️ Sửa
                              </button>
                              <button
                                className="btn btn-danger btn-sm"
                                onClick={() => handleDeleteCategory(c)}
                                disabled={count > 0}
                                title={count > 0 ? 'Chỉ xóa được danh mục chưa có sản phẩm' : 'Xóa danh mục'}
                              >
                                🗑️ Xóa
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: QUẢN LÝ ĐƠN HÀNG */}
          {tab === 'orders' && (
            <div className="admin-panel">
              <div className="admin-panel-header">
                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', flex: 1 }}>
                  <input
                    className="form-input"
                    style={{ minWidth: '220px', flex: 1, maxWidth: '340px' }}
                    placeholder="🔍 Tìm mã đơn, tên khách, SĐT, email..."
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                  />
                  <select
                    className="form-select"
                    value={orderStatusFilter}
                    onChange={(e) => setOrderStatusFilter(e.target.value)}
                  >
                    <option value="all">Tất cả trạng thái</option>
                    <option value="pending">Chờ xác nhận</option>
                    <option value="confirmed">Đã xác nhận</option>
                    <option value="shipping">Đang giao hàng</option>
                    <option value="delivered">Đã giao hàng</option>
                    <option value="cancelled">Đã hủy</option>
                  </select>
                </div>
              </div>

              <div className="admin-table-wrap">
                {filteredOrders.length === 0 ? (
                  <p style={{ padding: '2rem', textAlign: 'center', color: '#64748B' }}>
                    Không có đơn hàng nào khớp bộ lọc.
                  </p>
                ) : (
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Mã đơn</th>
                        <th>Khách hàng</th>
                        <th>Địa chỉ</th>
                        <th>Tổng thanh toán</th>
                        <th>Cập nhật trạng thái</th>
                        <th style={{ textAlign: 'right' }}>Chi tiết</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredOrders.map((o) => (
                        <tr key={o.id}>
                          <td>
                            <strong style={{ color: '#2563EB' }}>#{o.id}</strong>
                            <div style={{ fontSize: '0.73rem', color: '#64748B' }}>
                              {o.createdAt ? new Date(o.createdAt).toLocaleString('vi-VN') : ''}
                            </div>
                          </td>
                          <td>
                            <div style={{ fontWeight: 600 }}>{o.fullName}</div>
                            <div style={{ fontSize: '0.75rem', color: '#64748B' }}>
                              {o.phone} · {o.email}
                            </div>
                          </td>
                          <td style={{ fontSize: '0.8rem', maxWidth: '220px' }}>
                            {o.address}, {o.district}, {o.city}
                          </td>
                          <td>
                            <strong>{formatPrice(o.finalAmount)}</strong>
                            <div style={{ fontSize: '0.73rem', color: '#64748B', textTransform: 'uppercase' }}>
                              {o.paymentMethod}
                            </div>
                          </td>
                          <td>
                            <select
                              className="form-select"
                              style={{ padding: '0.35rem 0.6rem', fontSize: '0.82rem' }}
                              value={o.status}
                              onChange={(e) => handleStatusChange(o.id, e.target.value as OrderStatus)}
                            >
                              <option value="pending">⏳ Chờ xác nhận</option>
                              <option value="confirmed">✅ Đã xác nhận</option>
                              <option value="shipping">🚚 Đang giao hàng</option>
                              <option value="delivered">📦 Đã giao hàng</option>
                              <option value="cancelled">❌ Đã hủy</option>
                            </select>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <button
                              className="btn btn-outline btn-sm"
                              onClick={() => setSelectedOrder(o)}
                            >
                              👁️ Xem
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* TAB 5: QUẢN LÝ TÀI KHOẢN */}
          {tab === 'users' && (
            <div className="admin-panel">
              <div className="admin-panel-header">
                <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>
                  Danh sách tài khoản người dùng ({users.length})
                </h3>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Họ tên & Email</th>
                      <th>SĐT & Địa chỉ</th>
                      <th>Vai trò</th>
                      <th style={{ textAlign: 'right' }}>Phân quyền</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => {
                      const isSelf = u.id === user?.id;
                      const isAdm = u.role === 'ROLE_ADMIN';
                      return (
                        <tr key={u.id}>
                          <td>#{u.id}</td>
                          <td>
                            <div style={{ fontWeight: 700 }}>{u.fullName} {isSelf && '(Bạn)'}</div>
                            <div style={{ fontSize: '0.78rem', color: '#64748B' }}>{u.email}</div>
                          </td>
                          <td style={{ fontSize: '0.8rem' }}>
                            <div>{u.phone || 'Chưa có SĐT'}</div>
                            <div style={{ color: '#64748B' }}>{u.address || 'Chưa có địa chỉ'}</div>
                          </td>
                          <td>
                            <span
                              className="badge"
                              style={{
                                background: isAdm ? '#EDE9FE' : '#DBEAFE',
                                color: isAdm ? '#6D28D9' : '#1D4ED8',
                              }}
                            >
                              {isAdm ? '🛡️ Quản trị viên' : '👤 Khách hàng'}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <select
                              className="form-select"
                              style={{ padding: '0.35rem 0.6rem', fontSize: '0.8rem' }}
                              value={u.role}
                              disabled={isSelf}
                              onChange={(e) =>
                                handleRoleChange(u, e.target.value as 'ROLE_USER' | 'ROLE_ADMIN')
                              }
                            >
                              <option value="ROLE_USER">Khách hàng</option>
                              <option value="ROLE_ADMIN">Quản trị viên</option>
                            </select>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 6: CÀI ĐẶT TÀI KHOẢN ADMIN */}
          {tab === 'settings' && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: '1.25rem',
              }}
            >
              <div className="admin-panel" style={{ padding: '1.5rem' }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1rem' }}>
                  👤 Thông tin Quản trị viên
                </h3>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                      await updateProfile(profileForm);
                      onToast('✅ Đã cập nhật thông tin Admin!');
                    } catch (err: unknown) {
                      onToast(`❌ ${err instanceof Error ? err.message : 'Lỗi cập nhật'}`);
                    }
                  }}
                >
                  <div className="form-group">
                    <label className="form-label">Email</label>
                    <input className="form-input" value={user?.email || ''} disabled />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Họ và tên *</label>
                    <input
                      className="form-input"
                      required
                      value={profileForm.fullName}
                      onChange={(e) => setProfileForm((p) => ({ ...p, fullName: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Số điện thoại</label>
                    <input
                      className="form-input"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Địa chỉ</label>
                    <input
                      className="form-input"
                      value={profileForm.address}
                      onChange={(e) => setProfileForm((p) => ({ ...p, address: e.target.value }))}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary">
                    💾 Lưu thông tin
                  </button>
                </form>
              </div>

              <div className="admin-panel" style={{ padding: '1.5rem' }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1rem' }}>
                  🔒 Đổi mật khẩu Admin
                </h3>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (passForm.newPassword.length < 6) {
                      onToast('❌ Mật khẩu mới phải từ 6 ký tự');
                      return;
                    }
                    if (passForm.newPassword !== passForm.confirmPassword) {
                      onToast('❌ Mật khẩu xác nhận không khớp');
                      return;
                    }
                    try {
                      await api.changePassword(passForm.currentPassword, passForm.newPassword);
                      setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
                      onToast('✅ Đổi mật khẩu thành công!');
                    } catch (err: unknown) {
                      onToast(`❌ ${err instanceof Error ? err.message : 'Lỗi đổi mật khẩu'}`);
                    }
                  }}
                >
                  <div className="form-group">
                    <label className="form-label">Mật khẩu hiện tại *</label>
                    <input
                      type="password"
                      className="form-input"
                      required
                      value={passForm.currentPassword}
                      onChange={(e) => setPassForm((p) => ({ ...p, currentPassword: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Mật khẩu mới *</label>
                    <input
                      type="password"
                      className="form-input"
                      required
                      value={passForm.newPassword}
                      onChange={(e) => setPassForm((p) => ({ ...p, newPassword: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Xác nhận mật khẩu mới *</label>
                    <input
                      type="password"
                      className="form-input"
                      required
                      value={passForm.confirmPassword}
                      onChange={(e) => setPassForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary">
                    🔑 Cập nhật mật khẩu
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal Thêm / Sửa Mặt hàng */}
      {showProductModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2000,
            padding: '1rem',
          }}
          onClick={() => setShowProductModal(false)}
        >
          <div
            style={{
              background: 'white',
              borderRadius: 'var(--radius-lg)',
              padding: '1.75rem',
              width: '100%',
              maxWidth: '540px',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: 'var(--shadow-xl)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '1rem' }}>
              {editingProductId ? '✏️ Chỉnh sửa mặt hàng' : '➕ Thêm mặt hàng mới'}
            </h3>
            <form onSubmit={handleSaveProduct}>
              <div className="form-group">
                <label className="form-label">Tên mặt hàng *</label>
                <input
                  className="form-input"
                  required
                  value={productForm.name}
                  onChange={(e) => setProductForm((f) => ({ ...f, name: e.target.value }))}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="form-group">
                  <label className="form-label">Giá bán (VNĐ) *</label>
                  <input
                    type="number"
                    className="form-input"
                    required
                    min={1000}
                    value={productForm.price}
                    onChange={(e) => setProductForm((f) => ({ ...f, price: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Giá gốc (VNĐ)</label>
                  <input
                    type="number"
                    className="form-input"
                    min={0}
                    value={productForm.originalPrice}
                    onChange={(e) => setProductForm((f) => ({ ...f, originalPrice: e.target.value }))}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="form-group">
                  <label className="form-label">Danh mục *</label>
                  <select
                    className="form-select"
                    value={productForm.categoryId}
                    onChange={(e) => setProductForm((f) => ({ ...f, categoryId: e.target.value }))}
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.icon} {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Nhãn nổi bật</label>
                  <select
                    className="form-select"
                    value={productForm.badge}
                    onChange={(e) => setProductForm((f) => ({ ...f, badge: e.target.value }))}
                  >
                    <option value="">Không có</option>
                    <option value="sale">🔥 SALE</option>
                    <option value="hot">⚡ HOT</option>
                    <option value="new">✨ MỚI</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">URL hình ảnh *</label>
                <input
                  className="form-input"
                  required
                  value={productForm.image}
                  onChange={(e) => setProductForm((f) => ({ ...f, image: e.target.value }))}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Mô tả chi tiết</label>
                <textarea
                  className="form-input"
                  rows={3}
                  value={productForm.description}
                  onChange={(e) => setProductForm((f) => ({ ...f, description: e.target.value }))}
                />
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={productForm.inStock}
                  onChange={(e) => setProductForm((f) => ({ ...f, inStock: e.target.checked }))}
                />
                <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Còn hàng (đang mở bán)</span>
              </label>

              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowProductModal(false)}>
                  Hủy
                </button>
                <button type="submit" className="btn btn-primary" disabled={savingProduct}>
                  {savingProduct ? '⏳ Đang lưu...' : editingProductId ? 'Lưu thay đổi' : 'Thêm mặt hàng'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Thêm / Sửa Danh mục */}
      {showCategoryModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2000,
            padding: '1rem',
          }}
          onClick={() => setShowCategoryModal(false)}
        >
          <div
            style={{
              background: 'white',
              borderRadius: 'var(--radius-lg)',
              padding: '1.75rem',
              width: '100%',
              maxWidth: '420px',
              boxShadow: 'var(--shadow-xl)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '1rem' }}>
              {editingCategoryId ? '✏️ Chỉnh sửa danh mục' : '➕ Thêm danh mục mới'}
            </h3>
            <form onSubmit={handleSaveCategory}>
              <div className="form-group">
                <label className="form-label">Mã danh mục (chữ thường, không dấu) *</label>
                <input
                  className="form-input"
                  required
                  disabled={Boolean(editingCategoryId)}
                  placeholder="vd: accessories"
                  value={categoryForm.id}
                  onChange={(e) => setCategoryForm((c) => ({ ...c, id: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Tên danh mục *</label>
                <input
                  className="form-input"
                  required
                  placeholder="vd: Phụ kiện"
                  value={categoryForm.name}
                  onChange={(e) => setCategoryForm((c) => ({ ...c, name: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Biểu tượng (Emoji)</label>
                <input
                  className="form-input"
                  placeholder="🎧"
                  value={categoryForm.icon}
                  onChange={(e) => setCategoryForm((c) => ({ ...c, icon: e.target.value }))}
                />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowCategoryModal(false)}>
                  Hủy
                </button>
                <button type="submit" className="btn btn-primary" disabled={savingCategory}>
                  {savingCategory ? '⏳ Đang lưu...' : 'Lưu danh mục'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Chi tiết Đơn hàng */}
      {selectedOrder && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2000,
            padding: '1rem',
          }}
          onClick={() => setSelectedOrder(null)}
        >
          <div
            style={{
              background: 'white',
              borderRadius: 'var(--radius-lg)',
              padding: '1.75rem',
              width: '100%',
              maxWidth: '540px',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: 'var(--shadow-xl)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                🧾 Chi tiết đơn hàng #{selectedOrder.id}
              </h3>
              <button className="btn btn-outline btn-sm" onClick={() => setSelectedOrder(null)}>
                Đóng
              </button>
            </div>
            <div style={{ fontSize: '0.875rem', marginBottom: '1rem', lineHeight: 1.7 }}>
              <div><strong>Khách hàng:</strong> {selectedOrder.fullName} ({selectedOrder.phone})</div>
              <div><strong>Email:</strong> {selectedOrder.email}</div>
              <div><strong>Địa chỉ:</strong> {selectedOrder.address}, {selectedOrder.district}, {selectedOrder.city}</div>
              {selectedOrder.note && <div><strong>Ghi chú:</strong> {selectedOrder.note}</div>}
              {selectedOrder.couponCode && <div><strong>Mã giảm giá:</strong> {selectedOrder.couponCode}</div>}
            </div>
            <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '0.75rem', marginBottom: '1rem' }}>
              {selectedOrder.items?.map((item) => (
                <div
                  key={item.id}
                  style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.45rem', fontSize: '0.875rem' }}
                >
                  <span>{item.productName} x{item.quantity}</span>
                  <strong>{formatPrice(item.subtotal)}</strong>
                </div>
              ))}
            </div>
            <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '0.75rem', textAlign: 'right' }}>
              <div>Phí vận chuyển: {formatPrice(selectedOrder.shippingFee)}</div>
              {selectedOrder.discountAmount ? (
                <div style={{ color: '#15803D' }}>Giảm giá: -{formatPrice(selectedOrder.discountAmount)}</div>
              ) : null}
              <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#2563EB', marginTop: '0.25rem' }}>
                Tổng thanh toán: {formatPrice(selectedOrder.finalAmount)}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPage;
