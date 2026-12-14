// ==========================================
// APP.TSX - File gốc của ứng dụng
// Tách biệt giao diện Quản trị viên (Admin Portal) và giao diện Khách hàng (Storefront)
// ==========================================

import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { api } from './services/api';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import LoginPage from './pages/LoginPage';
import ProfilePage from './pages/ProfilePage';
import AdminPage from './pages/AdminPage';
import type { Product } from './types';
import './styles/global.css';

function Toast({ message, onDone }: { message: string; onDone: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onDone, 2800);
    return () => clearTimeout(timer);
  }, [message, onDone]);

  return <div className="toast">{message}</div>;
}

function AppContent() {
  const { isAdmin } = useAuth();
  const [currentPage, setCurrentPage] = useState<string>(() =>
    api.getCurrentUser()?.role === 'ROLE_ADMIN' ? 'admin' : 'home'
  );
  const [profileTab, setProfileTab] = useState<'info' | 'password' | 'orders'>('info');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [homeQuickFilter, setHomeQuickFilter] = useState<'all' | 'sale' | 'hot' | 'new' | 'wishlist' | 'inStock'>('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [toastMessage, setToastMessage] = useState('');
  const [showBackTop, setShowBackTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowBackTop(window.scrollY > 360);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const showToast = (msg: string) => setToastMessage(msg);
  const hideToast = () => setToastMessage('');

  const handleNavigate = (page: string) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateProfileTab = (tab: 'info' | 'password' | 'orders') => {
    setProfileTab(tab);
    handleNavigate('profile');
  };

  const handleOpenWishlist = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setHomeQuickFilter('wishlist');
    setCurrentPage('home');
    setTimeout(() => {
      document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const handleViewDetail = (product: Product) => {
    setSelectedProduct(product);
    handleNavigate('product');
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setSelectedCategory('all');
    setHomeQuickFilter('all');
    handleNavigate('home');
  };

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    setSearchQuery('');
    setHomeQuickFilter('all');
  };

  if (currentPage === 'admin' && isAdmin) {
    return (
      <>
        <AdminPage onNavigate={handleNavigate} onToast={showToast} />
        {toastMessage && <Toast message={toastMessage} onDone={hideToast} />}
      </>
    );
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return (
          <HomePage
            selectedCategory={selectedCategory}
            searchQuery={searchQuery}
            initialQuickFilter={homeQuickFilter}
            onCategoryChange={handleCategoryChange}
            onViewDetail={handleViewDetail}
            onNavigate={handleNavigate}
            onToast={showToast}
          />
        );

      case 'product':
        return selectedProduct ? (
          <ProductDetailPage
            product={selectedProduct}
            onNavigate={handleNavigate}
            onViewDetail={handleViewDetail}
            onToast={showToast}
            onCategoryChange={handleCategoryChange}
          />
        ) : null;

      case 'cart':
        return (
          <CartPage
            onNavigate={handleNavigate}
            onViewDetail={handleViewDetail}
            onToast={showToast}
          />
        );

      case 'checkout':
        return (
          <CheckoutPage
            onNavigate={handleNavigate}
            onViewOrders={() => handleNavigateProfileTab('orders')}
          />
        );

      case 'login':
        return <LoginPage onNavigate={handleNavigate} onToast={showToast} />;

      case 'profile':
        return (
          <ProfilePage
            initialTab={profileTab}
            onNavigate={handleNavigate}
            onToast={showToast}
          />
        );

      case 'admin':
        return <AdminPage onNavigate={handleNavigate} onToast={showToast} />;

      default:
        return null;
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {isAdmin && (
        <div className="admin-preview-banner">
          <span>🛡️ Bạn đang xem trước giao diện Khách hàng với quyền Quản trị viên</span>
          <button
            className="btn btn-sm"
            style={{ background: '#FACC15', color: '#0F172A', fontWeight: 800 }}
            onClick={() => handleNavigate('admin')}
          >
            ⚙️ Quay lại Bảng điều khiển Quản trị
          </button>
        </div>
      )}

      <Navbar
        currentPage={currentPage}
        selectedCategory={selectedCategory}
        searchQuery={searchQuery}
        onNavigate={handleNavigate}
        onNavigateProfileTab={handleNavigateProfileTab}
        onOpenWishlist={handleOpenWishlist}
        onCategoryChange={handleCategoryChange}
        onSearch={handleSearch}
        onToast={showToast}
      />

      <div style={{ flex: 1 }}>{renderPage()}</div>

      <Footer />

      {showBackTop && (
        <button
          className="back-to-top-btn"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          title="Lên đầu trang"
        >
          ↑
        </button>
      )}

      {toastMessage && <Toast message={toastMessage} onDone={hideToast} />}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <AppContent />
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
