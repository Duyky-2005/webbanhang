// ==========================================
// APP.TSX - File gốc của ứng dụng
// Quản lý điều hướng (routing) giữa các trang
// ==========================================

import { useState } from 'react';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import LoginPage from './pages/LoginPage';
import type { Product } from './types';
import './styles/global.css';

// Toast notification component
function Toast({ message, onDone }: { message: string; onDone: () => void }) {
  setTimeout(onDone, 2600);
  return <div className="toast">{message}</div>;
}

function App() {
  // Trang hiện tại: 'home' | 'product' | 'cart' | 'checkout' | 'login'
  const [currentPage, setCurrentPage] = useState('home');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg: string) => setToastMessage(msg);
  const hideToast = () => setToastMessage('');

  const handleNavigate = (page: string) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewDetail = (product: Product) => {
    setSelectedProduct(product);
    handleNavigate('product');
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setSelectedCategory('all');
    handleNavigate('home');
  };

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    setSearchQuery('');
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return (
          <HomePage
            selectedCategory={selectedCategory}
            searchQuery={searchQuery}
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
          />
        );

      case 'checkout':
        return <CheckoutPage onNavigate={handleNavigate} />;

      case 'login':
        return <LoginPage onNavigate={handleNavigate} onToast={showToast} />;

      default:
        return null;
    }
  };

  return (
    <CartProvider>
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        {/* Navigation */}
        <Navbar
          currentPage={currentPage}
          selectedCategory={selectedCategory}
          searchQuery={searchQuery}
          onNavigate={handleNavigate}
          onCategoryChange={handleCategoryChange}
          onSearch={handleSearch}
        />

        {/* Page content */}
        <div style={{ flex: 1 }}>
          {renderPage()}
        </div>

        {/* Footer */}
        <Footer />

        {/* Toast notification */}
        {toastMessage && (
          <Toast message={toastMessage} onDone={hideToast} />
        )}
      </div>
    </CartProvider>
  );
}

export default App;
