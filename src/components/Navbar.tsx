// ==========================================
// NAVBAR COMPONENT
// Thanh điều hướng chính của website với menu tài khoản & đăng xuất
// ==========================================

import React, { useState, useEffect, useRef } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { categories as fallbackCategories } from '../data/products';
import { api } from '../services/api';
import type { Category } from '../types';
import '../styles/navbar.css';

interface NavbarProps {
  currentPage: string;
  selectedCategory: string;
  searchQuery: string;
  onNavigate: (page: string) => void;
  onNavigateProfileTab?: (tab: 'info' | 'password' | 'orders') => void;
  onOpenWishlist?: () => void;
  onCategoryChange: (cat: string) => void;
  onSearch: (query: string) => void;
  onToast: (msg: string) => void;
}

const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  selectedCategory,
  searchQuery,
  onNavigate,
  onNavigateProfileTab,
  onOpenWishlist,
  onCategoryChange,
  onSearch,
  onToast,
}) => {
  const { totalItems, wishlistIds } = useCart();
  const { user, isAdmin, logout } = useAuth();
  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [categoryList, setCategoryList] = useState<Category[]>(fallbackCategories);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLocalSearch(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    api.getCategories().then(setCategoryList).catch(() => {});
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    onToast('👋 Đã đăng xuất khỏi tài khoản!');
    onNavigate('home');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(localSearch);
    onNavigate('home');
  };

  const goToOrders = () => {
    setMenuOpen(false);
    if (onNavigateProfileTab) {
      onNavigateProfileTab('orders');
    } else {
      onNavigate('profile');
    }
  };

  const goToProfile = () => {
    setMenuOpen(false);
    if (onNavigateProfileTab) {
      onNavigateProfileTab('info');
    } else {
      onNavigate('profile');
    }
  };

  return (
    <header className="navbar">
      {/* Top bar thông báo */}
      <div className="navbar-top">
        🎉 Miễn phí vận chuyển cho đơn từ 500.000₫ &nbsp;|&nbsp; Mã giảm giá: <strong>GIAM10</strong>, <strong>SALE50K</strong>, <strong>FREESHIP</strong>
      </div>

      {/* Main navbar */}
      <nav className="navbar-main">
        <div className="container">
          <div className="navbar-inner">
            {/* Logo */}
            <button
              className="navbar-logo"
              onClick={() => {
                onCategoryChange('all');
                onNavigate('home');
              }}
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
                placeholder="Tìm kiếm sản phẩm, thương hiệu..."
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
              />
              <button type="submit" className="navbar-search-btn">Tìm</button>
            </form>

            {/* Actions */}
            <div className="navbar-actions">
              {/* Wishlist quick button */}
              {onOpenWishlist && (
                <button
                  className="nav-btn cart-btn"
                  onClick={onOpenWishlist}
                  title="Sản phẩm yêu thích"
                >
                  <span className="nav-icon">❤️</span>
                  <span>Yêu thích</span>
                  {wishlistIds.length > 0 && (
                    <span className="cart-badge" style={{ background: '#EC4899' }}>
                      {wishlistIds.length}
                    </span>
                  )}
                </button>
              )}

              {/* Orders quick button */}
              <button
                className={`nav-btn ${currentPage === 'profile' ? 'active' : ''}`}
                onClick={goToOrders}
                style={{ color: currentPage === 'profile' ? 'var(--primary)' : undefined }}
                title="Theo dõi và tra cứu đơn hàng"
              >
                <span className="nav-icon">📦</span>
                <span>Đơn hàng</span>
              </button>

              {/* User / Login */}
              {user ? (
                <div className="user-menu-wrap" ref={menuRef}>
                  <button
                    className="nav-btn user-trigger-btn"
                    onClick={() => setMenuOpen((o) => !o)}
                    style={{ color: 'var(--primary)', fontWeight: 700 }}
                    title={user.email}
                  >
                    <span className="nav-icon">👤</span>
                    <span className="user-name-label">{user.fullName} ▾</span>
                  </button>

                  {menuOpen && (
                    <div className="user-dropdown">
                      <div className="user-dropdown-header">
                        <div style={{ fontWeight: 700, color: 'var(--gray-900)' }}>{user.fullName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>{user.email}</div>
                      </div>
                      <button className="user-dropdown-item" onClick={goToProfile}>
                        👤 Hồ sơ cá nhân
                      </button>
                      <button className="user-dropdown-item" onClick={goToOrders}>
                        📦 Đơn hàng của tôi
                      </button>
                      {isAdmin && (
                        <button
                          className="user-dropdown-item"
                          onClick={() => {
                            setMenuOpen(false);
                            onNavigate('admin');
                          }}
                        >
                          ⚙️ Quản trị hệ thống
                        </button>
                      )}
                      <div className="user-dropdown-divider" />
                      <button className="user-dropdown-item danger" onClick={handleLogout}>
                        🚪 Đăng xuất
                      </button>
                    </div>
                  )}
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

          {/* Mobile search bar */}
          <form className="navbar-search-mobile" onSubmit={handleSearchSubmit}>
            <span className="navbar-search-icon">🔍</span>
            <input
              type="text"
              placeholder="Tìm kiếm sản phẩm..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
            />
            <button type="submit" className="navbar-search-btn">Tìm</button>
          </form>
        </div>
      </nav>

      {/* Category navigation */}
      <div className="navbar-bottom">
        <div className="container">
          <div className="navbar-nav">
            <button
              className={`nav-link ${currentPage === 'home' && selectedCategory === 'all' ? 'active' : ''}`}
              onClick={() => {
                onCategoryChange('all');
                onNavigate('home');
              }}
            >
              🏠 Trang chủ
            </button>

            {categoryList
              .filter((c) => c.id !== 'all')
              .map((cat) => (
                <button
                  key={cat.id}
                  className={`nav-link ${currentPage === 'home' && selectedCategory === cat.id ? 'active' : ''}`}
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
