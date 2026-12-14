// ==========================================
// NAVBAR COMPONENT
// Thanh điều hướng chính của website
// ==========================================

import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { api, type UserProfile } from '../services/api';
import { categories } from '../data/products';
import '../styles/navbar.css';

interface NavbarProps {
  currentPage: string;
  selectedCategory: string;
  searchQuery: string;
  onNavigate: (page: string) => void;
  onCategoryChange: (cat: string) => void;
  onSearch: (query: string) => void;
}

const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  selectedCategory,
  searchQuery,
  onNavigate,
  onCategoryChange,
  onSearch,
}) => {
  const { totalItems } = useCart();
  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    setCurrentUser(api.getCurrentUser());
  }, [currentPage]);

  const handleLogout = () => {
    api.logout();
    setCurrentUser(null);
    onNavigate('home');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(localSearch);
    onNavigate('home');
  };

  return (
    <header className="navbar">
      {/* Top bar thông báo */}
      <div className="navbar-top">
        🎉 Miễn phí vận chuyển cho đơn hàng trên 500.000₫ &nbsp;|&nbsp; Giao hàng nhanh toàn quốc
      </div>

      {/* Main navbar */}
      <nav className="navbar-main">
        <div className="container">
          <div className="navbar-inner">
            {/* Logo */}
            <button
              className="navbar-logo"
              onClick={() => onNavigate('home')}
              style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}
            >
              <div className="navbar-logo-icon">🛒</div>
              <span className="navbar-logo-text">OnlineShop</span>
            </button>

            {/* Search */}
            <form className="navbar-search" onSubmit={handleSearchSubmit}>
              <span className="navbar-search-icon">🔍</span>
              <input
                type="text"
                placeholder="Tìm kiếm sản phẩm..."
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
              />
              <button type="submit" className="navbar-search-btn">Tìm</button>
            </form>

            {/* Actions */}
            <div className="navbar-actions">
              {/* User / Login */}
              {currentUser ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <button
                    className="nav-btn"
                    style={{ color: 'var(--primary)', fontWeight: 600 }}
                    title={currentUser.email}
                  >
                    <span className="nav-icon">👤</span>
                    <span>{currentUser.fullName}</span>
                  </button>
                  <button
                    onClick={handleLogout}
                    style={{
                      padding: '0.35rem 0.65rem',
                      fontSize: '0.75rem',
                      border: '1px solid var(--gray-300)',
                      borderRadius: 'var(--radius-sm)',
                      background: 'white',
                      cursor: 'pointer',
                      color: 'var(--danger, #dc2626)',
                    }}
                    title="Đăng xuất khỏi hệ thống"
                  >
                    Đăng xuất
                  </button>
                </div>
              ) : (
                <button
                  className={`nav-btn ${currentPage === 'login' ? 'active' : ''}`}
                  onClick={() => onNavigate('login')}
                  style={{ color: currentPage === 'login' ? 'var(--primary)' : undefined }}
                >
                  <span className="nav-icon">👤</span>
                  <span>Đăng nhập</span>
                </button>
              )}

              {/* Cart */}
              <button
                className="nav-btn cart-btn"
                onClick={() => onNavigate('cart')}
                style={{ color: currentPage === 'cart' ? 'var(--primary)' : undefined }}
              >
                <span className="nav-icon">🛒</span>
                <span>Giỏ hàng</span>
                {totalItems > 0 && (
                  <span className="cart-badge">{totalItems > 99 ? '99+' : totalItems}</span>
                )}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Category navigation */}
      <div className="navbar-bottom">
        <div className="container">
          <div className="navbar-nav">
            {/* Home link */}
            <button
              className={`nav-link ${currentPage === 'home' && selectedCategory === 'all' ? 'active' : ''}`}
              onClick={() => { onNavigate('home'); onCategoryChange('all'); }}
            >
              🏠 Trang chủ
            </button>

            {/* Category links */}
            {categories.filter(c => c.id !== 'all').map((cat) => (
              <button
                key={cat.id}
                className={`nav-link ${selectedCategory === cat.id ? 'active' : ''}`}
                onClick={() => {
                  onCategoryChange(cat.id);
                  onNavigate('home');
                }}
              >
                {cat.icon} {cat.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
