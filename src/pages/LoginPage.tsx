// ==========================================
// LOGIN PAGE COMPONENT
// Trang đăng nhập / đăng ký
// Tích hợp Spring Boot REST API
// ==========================================

import React, { useState } from 'react';
import { api } from '../services/api';

interface LoginPageProps {
  onNavigate: (page: string) => void;
  onToast: (msg: string) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onNavigate, onToast }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!isLogin && form.password !== form.confirmPassword) {
      setErrorMessage('Mật khẩu xác nhận không khớp!');
      onToast('❌ Mật khẩu xác nhận không khớp!');
      return;
    }

    if (form.password.length < 6) {
      setErrorMessage('Mật khẩu phải có ít nhất 6 ký tự!');
      onToast('❌ Mật khẩu phải có ít nhất 6 ký tự!');
      return;
    }

    setLoading(true);
    try {
      if (isLogin) {
        const data = await api.login(form.email, form.password);
        onToast(`✅ Đăng nhập thành công! Chào mừng ${data.user.fullName}`);
        setTimeout(() => onNavigate('home'), 1000);
      } else {
        const data = await api.register({
          fullName: form.name,
          email: form.email,
          password: form.password,
          phone: form.phone,
          address: form.address,
        });
        onToast(`🎉 Đăng ký thành công! Chào mừng ${data.user.fullName}`);
        setTimeout(() => onNavigate('home'), 1000);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Có lỗi xảy ra, vui lòng thử lại';
      setErrorMessage(msg);
      onToast(`❌ ${msg}`);
    } finally {
      setLoading(false);
    }
  };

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
          maxWidth: '440px',
          boxShadow: 'var(--shadow-xl)',
        }}
      >
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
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
              ? 'Đăng nhập với Spring Boot an toàn'
              : 'Đăng ký để nhận nhiều ưu đãi hấp dẫn'}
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
                padding: '0.5rem',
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
              <label
                style={{
                  display: 'block',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  color: 'var(--gray-700)',
                  marginBottom: '0.375rem',
                }}
              >
                Họ và tên *
              </label>
              <input
                className="form-input"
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
            <label
              style={{
                display: 'block',
                fontSize: '0.875rem',
                fontWeight: 600,
                color: 'var(--gray-700)',
                marginBottom: '0.375rem',
              }}
            >
              Email *
            </label>
            <input
              className="form-input"
              name="email"
              type="email"
              required
              placeholder="user@onlineshop.vn"
              value={form.email}
              onChange={handleChange}
            />
          </div>

          {!isLogin && (
            <div style={{ marginBottom: '1rem' }}>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  color: 'var(--gray-700)',
                  marginBottom: '0.375rem',
                }}
              >
                Số điện thoại
              </label>
              <input
                className="form-input"
                name="phone"
                type="tel"
                placeholder="0912345678"
                value={form.phone}
                onChange={handleChange}
              />
            </div>
          )}

          <div style={{ marginBottom: '1rem' }}>
            <label
              style={{
                display: 'block',
                fontSize: '0.875rem',
                fontWeight: 600,
                color: 'var(--gray-700)',
                marginBottom: '0.375rem',
              }}
            >
              Mật khẩu *
            </label>
            <input
              className="form-input"
              name="password"
              type="password"
              required
              placeholder="••••••••"
              value={form.password}
              onChange={handleChange}
            />
          </div>

          {!isLogin && (
            <div style={{ marginBottom: '1.25rem' }}>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  color: 'var(--gray-700)',
                  marginBottom: '0.375rem',
                }}
              >
                Xác nhận mật khẩu *
              </label>
              <input
                className="form-input"
                name="confirmPassword"
                type="password"
                required
                placeholder="••••••••"
                value={form.confirmPassword}
                onChange={handleChange}
              />
            </div>
          )}

          {isLogin && (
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
                <input type="checkbox" defaultChecked />
                <span>Ghi nhớ đăng nhập</span>
              </label>
              <a href="#" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}>
                Quên mật khẩu?
              </a>
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: '100%', padding: '0.875rem', fontSize: '1rem' }}
          >
            {loading ? '⏳ Đang xử lý...' : isLogin ? '🔐 Đăng nhập' : '✨ Tạo tài khoản'}
          </button>
        </form>

        {/* Demo credentials hint */}
        <div
          style={{
            marginTop: '1.5rem',
            padding: '0.875rem',
            background: 'var(--gray-50)',
            borderRadius: 'var(--radius-md)',
            border: '1px dashed var(--gray-300)',
            fontSize: '0.775rem',
            color: 'var(--gray-600)',
          }}
        >
          <strong>💡 Tài khoản mẫu thử nghiệm:</strong>
          <br />• Admin: <code>admin@onlineshop.vn</code> / <code>123456</code>
          <br />• Khách hàng: <code>user@onlineshop.vn</code> / <code>123456</code>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
