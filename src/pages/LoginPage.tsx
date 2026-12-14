// ==========================================
// LOGIN PAGE COMPONENT
// Trang đăng nhập / đăng ký hoàn chỉnh
// ==========================================

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

interface LoginPageProps {
  onNavigate: (page: string) => void;
  onToast: (msg: string) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onNavigate, onToast }) => {
  const { user, login, register, logout } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [form, setForm] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
    phone: '',
    address: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrorMessage('');
  };

  const handleQuickLogin = async (email: string, password: string) => {
    setErrorMessage('');
    setLoading(true);
    try {
      const loggedUser = await login(email, password, rememberMe);
      const isAdm = loggedUser.role === 'ROLE_ADMIN';
      onToast(
        isAdm
          ? `🛡️ Đăng nhập Quản trị viên thành công! Chào mừng ${loggedUser.fullName}`
          : `✅ Đăng nhập thành công! Chào mừng ${loggedUser.fullName}`
      );
      onNavigate(isAdm ? 'admin' : 'home');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Đăng nhập thất bại';
      setErrorMessage(msg);
      onToast(`❌ ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!isLogin) {
      if (form.name.trim().length < 2) {
        setErrorMessage('Họ và tên phải có ít nhất 2 ký tự!');
        return;
      }
      if (form.password !== form.confirmPassword) {
        setErrorMessage('Mật khẩu xác nhận không khớp!');
        onToast('❌ Mật khẩu xác nhận không khớp!');
        return;
      }
    }

    if (form.password.length < 6) {
      setErrorMessage('Mật khẩu phải có ít nhất 6 ký tự!');
      onToast('❌ Mật khẩu phải có ít nhất 6 ký tự!');
      return;
    }

    setLoading(true);
    try {
      if (isLogin) {
        const loggedUser = await login(form.email, form.password, rememberMe);
        const isAdm = loggedUser.role === 'ROLE_ADMIN';
        onToast(
          isAdm
            ? `🛡️ Đăng nhập Quản trị viên thành công! Chào mừng ${loggedUser.fullName}`
            : `✅ Đăng nhập thành công! Chào mừng ${loggedUser.fullName}`
        );
        onNavigate(isAdm ? 'admin' : 'home');
      } else {
        const newUser = await register(
          {
            fullName: form.name,
            email: form.email,
            password: form.password,
            phone: form.phone,
            address: form.address,
          },
          rememberMe
        );
        onToast(`🎉 Đăng ký thành công! Chào mừng ${newUser.fullName}`);
        onNavigate('home');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Có lỗi xảy ra, vui lòng thử lại';
      setErrorMessage(msg);
      onToast(`❌ ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  // Nếu người dùng đã đăng nhập, hiển thị thẻ trạng thái tài khoản
  if (user) {
    return (
      <div
        style={{
          minHeight: '78vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2rem',
          background: 'linear-gradient(135deg, var(--accent-light) 0%, var(--gray-50) 100%)',
        }}
      >
        <div
          style={{
            background: 'white',
            borderRadius: 'var(--radius-xl)',
            padding: '2.5rem',
            width: '100%',
            maxWidth: '460px',
            boxShadow: 'var(--shadow-xl)',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>👋</div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--gray-900)', marginBottom: '0.35rem' }}>
            Bạn đang đăng nhập
          </h2>
          <p style={{ color: 'var(--gray-600)', marginBottom: '1.25rem' }}>
            Xin chào <strong>{user.fullName}</strong> ({user.email})
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <button className="btn btn-primary" style={{ padding: '0.8rem' }} onClick={() => onNavigate('profile')}>
              👤 Quản lý tài khoản & Đơn hàng
            </button>
            {user.role === 'ROLE_ADMIN' && (
              <button className="btn btn-outline" style={{ padding: '0.8rem' }} onClick={() => onNavigate('admin')}>
                ⚙️ Trang quản trị hệ thống
              </button>
            )}
            <button className="btn btn-outline" style={{ padding: '0.8rem' }} onClick={() => onNavigate('home')}>
              🛍️ Tiếp tục mua sắm
            </button>
            <button
              className="btn btn-danger"
              style={{ padding: '0.8rem' }}
              onClick={async () => {
                await logout();
                onToast('👋 Đã đăng xuất khỏi tài khoản!');
              }}
            >
              🚪 Đăng xuất
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: '80vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
        background: 'linear-gradient(135deg, var(--accent-light) 0%, var(--gray-50) 100%)',
      }}
    >
      <div
        style={{
          background: 'white',
          borderRadius: 'var(--radius-xl)',
          padding: '2.5rem',
          width: '100%',
          maxWidth: '460px',
          boxShadow: 'var(--shadow-xl)',
        }}
      >
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div
            style={{
              width: '60px',
              height: '60px',
              background: 'linear-gradient(135deg, var(--primary), var(--accent))',
              borderRadius: 'var(--radius-lg)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.8rem',
              margin: '0 auto 1rem',
            }}
          >
            🛒
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--gray-900)', marginBottom: '0.25rem' }}>
            {isLogin ? 'Chào mừng trở lại!' : 'Tạo tài khoản mới'}
          </h2>
          <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem' }}>
            {isLogin
              ? 'Đăng nhập bảo mật bằng JWT & Spring Security'
              : 'Đăng ký để theo dõi đơn hàng & nhận nhiều ưu đãi'}
          </p>
        </div>

        {/* Thông báo lỗi nếu có */}
        {errorMessage && (
          <div
            style={{
              padding: '0.75rem 1rem',
              background: '#FEE2E2',
              color: '#DC2626',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.875rem',
              marginBottom: '1rem',
              border: '1px solid #FCA5A5',
            }}
          >
            ⚠️ {errorMessage}
          </div>
        )}

        {/* Tab toggle */}
        <div
          style={{
            display: 'flex',
            background: 'var(--gray-100)',
            borderRadius: 'var(--radius-md)',
            padding: '4px',
            marginBottom: '1.5rem',
          }}
        >
          {['Đăng nhập', 'Đăng ký'].map((label, i) => (
            <button
              key={label}
              type="button"
              onClick={() => {
                setIsLogin(i === 0);
                setErrorMessage('');
              }}
              style={{
                flex: 1,
                padding: '0.55rem',
                border: 'none',
                borderRadius: 'var(--radius-sm)',
                fontWeight: 600,
                fontSize: '0.875rem',
                cursor: 'pointer',
                transition: 'var(--transition)',
                background: (isLogin ? 0 : 1) === i ? 'white' : 'transparent',
                color: (isLogin ? 0 : 1) === i ? 'var(--primary)' : 'var(--gray-500)',
                boxShadow: (isLogin ? 0 : 1) === i ? 'var(--shadow-sm)' : 'none',
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <div style={{ marginBottom: '1rem' }}>
              <label className="form-label" style={{ display: 'block', marginBottom: '0.375rem' }}>
                Họ và tên *
              </label>
              <input
                className="form-input"
                style={{ width: '100%' }}
                name="name"
                type="text"
                required
                placeholder="Nguyễn Văn A"
                value={form.name}
                onChange={handleChange}
              />
            </div>
          )}

          <div style={{ marginBottom: '1rem' }}>
            <label className="form-label" style={{ display: 'block', marginBottom: '0.375rem' }}>
              Email *
            </label>
            <input
              className="form-input"
              style={{ width: '100%' }}
              name="email"
              type="email"
              required
              placeholder="user@onlineshop.vn"
              value={form.email}
              onChange={handleChange}
            />
          </div>

          {!isLogin && (
            <>
              <div style={{ marginBottom: '1rem' }}>
                <label className="form-label" style={{ display: 'block', marginBottom: '0.375rem' }}>
                  Số điện thoại
                </label>
                <input
                  className="form-input"
                  style={{ width: '100%' }}
                  name="phone"
                  type="tel"
                  placeholder="0912345678"
                  value={form.phone}
                  onChange={handleChange}
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label className="form-label" style={{ display: 'block', marginBottom: '0.375rem' }}>
                  Địa chỉ giao hàng mặc định
                </label>
                <input
                  className="form-input"
                  style={{ width: '100%' }}
                  name="address"
                  type="text"
                  placeholder="Số nhà, đường, quận/huyện, thành phố"
                  value={form.address}
                  onChange={handleChange}
                />
              </div>
            </>
          )}

          <div style={{ marginBottom: '1rem' }}>
            <label className="form-label" style={{ display: 'block', marginBottom: '0.375rem' }}>
              Mật khẩu *
            </label>
            <div style={{ position: 'relative' }}>
              <input
                className="form-input"
                style={{ width: '100%', paddingRight: '2.75rem' }}
                name="password"
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                style={{
                  position: 'absolute',
                  right: '0.75rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  fontSize: '1rem',
                  color: 'var(--gray-500)',
                }}
                title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          {!isLogin && (
            <div style={{ marginBottom: '1.25rem' }}>
              <label className="form-label" style={{ display: 'block', marginBottom: '0.375rem' }}>
                Xác nhận mật khẩu *
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  className="form-input"
                  style={{ width: '100%', paddingRight: '2.75rem' }}
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={form.confirmPassword}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((v) => !v)}
                  style={{
                    position: 'absolute',
                    right: '0.75rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    fontSize: '1rem',
                    color: 'var(--gray-500)',
                  }}
                >
                  {showConfirmPassword ? '🙈' : '👁️'}
                </button>
              </div>
            </div>
          )}

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1.25rem',
              fontSize: '0.8125rem',
            }}
          >
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span>Ghi nhớ đăng nhập</span>
            </label>
            {isLogin && (
              <button
                type="button"
                onClick={() => {
                  setForgotEmail(form.email);
                  setForgotSent(false);
                  setShowForgotModal(true);
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--primary)',
                  fontWeight: 600,
                  fontSize: '0.8125rem',
                }}
              >
                Quên mật khẩu?
              </button>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: '100%', padding: '0.875rem', fontSize: '1rem' }}
          >
            {loading ? '⏳ Đang xử lý...' : isLogin ? '🔐 Đăng nhập' : '✨ Tạo tài khoản'}
          </button>
        </form>

        {/* Demo credentials + 1-click login */}
        <div
          style={{
            marginTop: '1.5rem',
            padding: '0.875rem',
            background: 'var(--gray-50)',
            borderRadius: 'var(--radius-md)',
            border: '1px dashed var(--gray-300)',
            fontSize: '0.78rem',
            color: 'var(--gray-600)',
          }}
        >
          <div style={{ fontWeight: 700, marginBottom: '0.5rem' }}>💡 Đăng nhập nhanh tài khoản mẫu:</div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={loading}
              onClick={() => handleQuickLogin('user@onlineshop.vn', '123456')}
            >
              👤 Khách hàng
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={loading}
              onClick={() => handleQuickLogin('admin@onlineshop.vn', '123456')}
            >
              🛡️ Quản trị viên
            </button>
          </div>
          <div>
            • Khách hàng: <code>user@onlineshop.vn</code> / <code>123456</code>
            <br />
            • Admin: <code>admin@onlineshop.vn</code> / <code>123456</code>
          </div>
        </div>
      </div>

      {/* Modal Quên mật khẩu */}
      {showForgotModal && (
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
          onClick={() => setShowForgotModal(false)}
        >
          <div
            style={{
              background: 'white',
              borderRadius: 'var(--radius-lg)',
              padding: '1.75rem',
              width: '100%',
              maxWidth: '400px',
              boxShadow: 'var(--shadow-xl)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.5rem' }}>
              🔑 Khôi phục mật khẩu
            </h3>
            {!forgotSent ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setForgotSent(true);
                  onToast('📧 Đã gửi hướng dẫn đặt lại mật khẩu!');
                }}
              >
                <p style={{ fontSize: '0.85rem', color: 'var(--gray-600)', marginBottom: '1rem' }}>
                  Nhập email tài khoản của bạn để nhận hướng dẫn khôi phục mật khẩu.
                </p>
                <input
                  type="email"
                  required
                  className="form-input"
                  style={{ width: '100%', marginBottom: '1rem' }}
                  placeholder="email@example.com"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                />
                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowForgotModal(false)}>
                    Hủy
                  </button>
                  <button type="submit" className="btn btn-primary btn-sm">
                    Gửi yêu cầu
                  </button>
                </div>
              </form>
            ) : (
              <div>
                <p style={{ fontSize: '0.875rem', color: 'var(--gray-700)', marginBottom: '1rem' }}>
                  ✅ Yêu cầu đã được ghi nhận cho email <strong>{forgotEmail}</strong>. Nếu đang dùng tài khoản mẫu,
                  mật khẩu mặc định là <code>123456</code>. Bạn cũng có thể đổi mật khẩu trực tiếp sau khi đăng nhập
                  tại mục <strong>Hồ sơ cá nhân</strong>.
                </p>
                <button
                  className="btn btn-primary btn-sm"
                  style={{ width: '100%' }}
                  onClick={() => setShowForgotModal(false)}
                >
                  Đóng
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default LoginPage;
