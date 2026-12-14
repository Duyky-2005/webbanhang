// ==========================================
// PROFILE PAGE COMPONENT
// Trang hồ sơ cá nhân, đổi mật khẩu, lịch sử & tra cứu đơn hàng
// ==========================================

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { formatPrice } from '../utils/helpers';
import type { BackendOrder, OrderStatus } from '../types';

interface ProfilePageProps {
  initialTab?: 'info' | 'password' | 'orders';
  onNavigate: (page: string) => void;
  onToast: (msg: string) => void;
}

const STATUS_META: Record<OrderStatus, { label: string; bg: string; color: string }> = {
  pending: { label: 'Chờ xác nhận', bg: '#FEF3C7', color: '#B45309' },
  confirmed: { label: 'Đã xác nhận', bg: '#DBEAFE', color: '#1D4ED8' },
  shipping: { label: 'Đang giao hàng', bg: '#E0E7FF', color: '#4338CA' },
  delivered: { label: 'Đã giao hàng', bg: '#DCFCE7', color: '#15803D' },
  cancelled: { label: 'Đã hủy', bg: '#FEE2E2', color: '#B91C1C' },
};

const PAYMENT_LABELS: Record<string, string> = {
  cod: 'Thanh toán khi nhận hàng (COD)',
  banking: 'Chuyển khoản ngân hàng',
  momo: 'Ví MoMo',
  vnpay: 'VNPay',
  zalopay: 'ZaloPay',
};

const ProfilePage: React.FC<ProfilePageProps> = ({ initialTab = 'info', onNavigate, onToast }) => {
  const { user, isAdmin, updateProfile, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'info' | 'password' | 'orders'>(initialTab);

  // Profile form
  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  // Password form
  const [passForm, setPassForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPass, setSavingPass] = useState(false);

  // Orders
  const [orders, setOrders] = useState<BackendOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [lookupCode, setLookupCode] = useState('');
  const [lookupResult, setLookupResult] = useState<BackendOrder | null>(null);
  const [lookupError, setLookupError] = useState('');

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (user) {
      setProfileForm({
        fullName: user.fullName || '',
        phone: user.phone || '',
        address: user.address || '',
      });
    }
  }, [user]);

  const loadOrders = useCallback(async () => {
    if (!user) return;
    setLoadingOrders(true);
    try {
      const list = await api.getMyOrders();
      setOrders(list);
    } catch {
      setOrders([]);
    } finally {
      setLoadingOrders(false);
    }
  }, [user]);

  useEffect(() => {
    if (activeTab === 'orders' && user) {
      loadOrders();
    }
  }, [activeTab, user, loadOrders]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileForm.fullName.trim()) {
      onToast('❌ Họ và tên không được để trống');
      return;
    }
    setSavingProfile(true);
    try {
      await updateProfile(profileForm);
      onToast('✅ Cập nhật thông tin cá nhân thành công!');
    } catch (err: unknown) {
      onToast(`❌ ${err instanceof Error ? err.message : 'Lỗi cập nhật'}`);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passForm.newPassword.length < 6) {
      onToast('❌ Mật khẩu mới phải có ít nhất 6 ký tự');
      return;
    }
    if (passForm.newPassword !== passForm.confirmPassword) {
      onToast('❌ Mật khẩu xác nhận không khớp');
      return;
    }
    setSavingPass(true);
    try {
      await api.changePassword(passForm.currentPassword, passForm.newPassword);
      setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      onToast('✅ Đổi mật khẩu thành công!');
    } catch (err: unknown) {
      onToast(`❌ ${err instanceof Error ? err.message : 'Không thể đổi mật khẩu'}`);
    } finally {
      setSavingPass(false);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    try {
      await api.cancelOrder(orderId);
      onToast(`✅ Đã hủy đơn hàng #${orderId}`);
      loadOrders();
    } catch (err: unknown) {
      onToast(`❌ ${err instanceof Error ? err.message : 'Không thể hủy đơn'}`);
    }
  };

  const handleLookupOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupCode.trim()) return;
    setLookupError('');
    setLookupResult(null);
    try {
      const order = await api.getOrderById(lookupCode.trim().toUpperCase());
      setLookupResult(order);
    } catch (err: unknown) {
      setLookupError(err instanceof Error ? err.message : 'Không tìm thấy đơn hàng');
    }
  };

  const handleLogout = async () => {
    await logout();
    onToast('👋 Đã đăng xuất khỏi tài khoản!');
    onNavigate('home');
  };

  const renderOrderCard = (order: BackendOrder) => {
    const meta = STATUS_META[order.status] || STATUS_META.pending;
    return (
      <div
        key={order.id}
        style={{
          background: 'white',
          border: '1px solid var(--gray-200)',
          borderRadius: 'var(--radius-md)',
          padding: '1.25rem',
          marginBottom: '1rem',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.5rem',
            paddingBottom: '0.75rem',
            borderBottom: '1px solid var(--gray-100)',
            marginBottom: '0.75rem',
          }}
        >
          <div>
            <strong style={{ color: 'var(--primary)', fontSize: '1rem' }}>#{order.id}</strong>
            <div style={{ fontSize: '0.78rem', color: 'var(--gray-500)' }}>
              {order.createdAt ? new Date(order.createdAt).toLocaleString('vi-VN') : ''} ·{' '}
              {PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span
              style={{
                padding: '0.25rem 0.75rem',
                borderRadius: '999px',
                fontSize: '0.78rem',
                fontWeight: 700,
                background: meta.bg,
                color: meta.color,
              }}
            >
              {meta.label}
            </span>
            {order.status === 'pending' && user && (
              <button
                className="btn btn-danger btn-sm"
                onClick={() => handleCancelOrder(order.id)}
              >
                Hủy đơn
              </button>
            )}
          </div>
        </div>

        {/* Items */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '0.75rem' }}>
          {order.items?.map((item) => (
            <div
              key={item.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                fontSize: '0.875rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                {item.productImage && (
                  <img
                    src={item.productImage}
                    alt={item.productName}
                    style={{ width: '40px', height: '40px', borderRadius: '6px', objectFit: 'cover' }}
                  />
                )}
                <span>
                  {item.productName} <strong style={{ color: 'var(--gray-500)' }}>x{item.quantity}</strong>
                </span>
              </div>
              <span style={{ fontWeight: 600 }}>{formatPrice(item.subtotal)}</span>
            </div>
          ))}
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.5rem',
            paddingTop: '0.75rem',
            borderTop: '1px solid var(--gray-100)',
            fontSize: '0.85rem',
          }}
        >
          <span style={{ color: 'var(--gray-600)' }}>
            📍 {order.address}, {order.district}, {order.city}
          </span>
          <div style={{ textAlign: 'right' }}>
            {order.discountAmount ? (
              <span style={{ color: 'var(--success)', marginRight: '0.75rem' }}>
                Giảm: -{formatPrice(order.discountAmount)}
              </span>
            ) : null}
            <span>
              Tổng thanh toán:{' '}
              <strong style={{ color: 'var(--primary)', fontSize: '1.05rem' }}>
                {formatPrice(order.finalAmount)}
              </strong>
            </span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div style={{ padding: '2rem 0', minHeight: '75vh' }}>
      <div className="container" style={{ maxWidth: '960px' }}>
        {/* Header card */}
        <div
          style={{
            background: 'white',
            borderRadius: 'var(--radius-lg)',
            padding: '1.5rem',
            boxShadow: 'var(--shadow-sm)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '1.5rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--primary), var(--accent))',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.4rem',
                fontWeight: 800,
              }}
            >
              {user ? user.fullName.charAt(0).toUpperCase() : '🔍'}
            </div>
            <div>
              <h1 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--gray-900)' }}>
                {user ? user.fullName : 'Tra cứu đơn hàng'}
              </h1>
              {user ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--gray-500)' }}>{user.email}</span>
                  <span
                    className="badge"
                    style={{
                      background: isAdmin ? '#EDE9FE' : '#DBEAFE',
                      color: isAdmin ? '#6D28D9' : '#1D4ED8',
                    }}
                  >
                    {isAdmin ? 'Quản trị viên' : 'Thành viên'}
                  </span>
                </div>
              ) : (
                <p style={{ fontSize: '0.85rem', color: 'var(--gray-500)' }}>
                  Đăng nhập để quản lý hồ sơ và lịch sử đơn hàng của bạn
                </p>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {isAdmin && (
              <button className="btn btn-outline btn-sm" onClick={() => onNavigate('admin')}>
                ⚙️ Trang quản trị
              </button>
            )}
            {user ? (
              <button className="btn btn-danger btn-sm" onClick={handleLogout}>
                🚪 Đăng xuất
              </button>
            ) : (
              <button className="btn btn-primary btn-sm" onClick={() => onNavigate('login')}>
                🔐 Đăng nhập
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        {user && (
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
            {[
              { id: 'info' as const, label: '👤 Thông tin cá nhân' },
              { id: 'orders' as const, label: '📦 Đơn hàng của tôi' },
              { id: 'password' as const, label: '🔒 Đổi mật khẩu' },
            ].map((tab) => (
              <button
                key={tab.id}
                className={`btn ${activeTab === tab.id ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        {/* Tab content */}
        {user && activeTab === 'info' && (
          <div
            style={{
              background: 'white',
              borderRadius: 'var(--radius-lg)',
              padding: '1.75rem',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '1.25rem' }}>
              Cập nhật thông tin cá nhân
            </h2>
            <form onSubmit={handleSaveProfile} style={{ maxWidth: '520px' }}>
              <div className="form-group">
                <label className="form-label">Email đăng nhập</label>
                <input className="form-input" value={user.email} disabled style={{ background: 'var(--gray-100)' }} />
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
                  placeholder="0912345678"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Địa chỉ mặc định</label>
                <input
                  className="form-input"
                  placeholder="Số nhà, đường, quận/huyện, thành phố"
                  value={profileForm.address}
                  onChange={(e) => setProfileForm((p) => ({ ...p, address: e.target.value }))}
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={savingProfile}>
                {savingProfile ? '⏳ Đang lưu...' : '💾 Lưu thay đổi'}
              </button>
            </form>
          </div>
        )}

        {user && activeTab === 'password' && (
          <div
            style={{
              background: 'white',
              borderRadius: 'var(--radius-lg)',
              padding: '1.75rem',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '1.25rem' }}>
              Đổi mật khẩu tài khoản
            </h2>
            <form onSubmit={handleChangePassword} style={{ maxWidth: '460px' }}>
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
                <label className="form-label">Mật khẩu mới (tối thiểu 6 ký tự) *</label>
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
              <button type="submit" className="btn btn-primary" disabled={savingPass}>
                {savingPass ? '⏳ Đang xử lý...' : '🔑 Cập nhật mật khẩu'}
              </button>
            </form>
          </div>
        )}

        {(!user || activeTab === 'orders') && (
          <div
            style={{
              background: 'white',
              borderRadius: 'var(--radius-lg)',
              padding: '1.75rem',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            {/* Tra cứu nhanh theo mã đơn */}
            <div style={{ marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.75rem' }}>
                🔍 Tra cứu nhanh theo mã đơn hàng
              </h2>
              <form onSubmit={handleLookupOrder} style={{ display: 'flex', gap: '0.5rem', maxWidth: '480px' }}>
                <input
                  className="form-input"
                  style={{ flex: 1 }}
                  placeholder="Nhập mã đơn (vd: ONS-A1B2C3D4)"
                  value={lookupCode}
                  onChange={(e) => setLookupCode(e.target.value)}
                />
                <button type="submit" className="btn btn-primary">
                  Tra cứu
                </button>
              </form>
              {lookupError && (
                <p style={{ color: 'var(--danger)', fontSize: '0.85rem', marginTop: '0.5rem' }}>
                  ⚠️ {lookupError}
                </p>
              )}
              {lookupResult && (
                <div style={{ marginTop: '1rem' }}>{renderOrderCard(lookupResult)}</div>
              )}
            </div>

            {user && (
              <>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '1rem',
                  }}
                >
                  <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>
                    📦 Lịch sử đơn hàng ({orders.length})
                  </h2>
                  <button className="btn btn-outline btn-sm" onClick={loadOrders}>
                    🔄 Làm mới
                  </button>
                </div>

                {loadingOrders ? (
                  <p style={{ color: 'var(--gray-500)', textAlign: 'center', padding: '2rem' }}>
                    ⏳ Đang tải đơn hàng...
                  </p>
                ) : orders.length === 0 ? (
                  <div className="empty-state" style={{ padding: '2rem' }}>
                    <div className="icon">📭</div>
                    <h3>Bạn chưa có đơn hàng nào</h3>
                    <button
                      className="btn btn-primary"
                      style={{ marginTop: '1rem' }}
                      onClick={() => onNavigate('home')}
                    >
                      🛍️ Khám phá sản phẩm
                    </button>
                  </div>
                ) : (
                  orders.map(renderOrderCard)
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
