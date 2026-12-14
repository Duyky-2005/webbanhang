// ==========================================
// HOME PAGE COMPONENT
// Trang chủ - Banner, tính năng, sản phẩm
// Tích hợp gọi REST API Spring Boot Backend
// ==========================================

import React, { useState, useEffect, useMemo } from 'react';
import ProductCard from '../components/ProductCard';
import { api } from '../services/api';
import type { Product, Category } from '../types';
import '../styles/home.css';

interface HomePageProps {
  selectedCategory: string;
  searchQuery: string;
  onCategoryChange: (cat: string) => void;
  onViewDetail: (product: Product) => void;
  onNavigate: (page: string) => void;
  onToast: (msg: string) => void;
}

const HomePage: React.FC<HomePageProps> = ({
  selectedCategory,
  searchQuery,
  onCategoryChange,
  onViewDetail,
  onNavigate,
  onToast,
}) => {
  const [productList, setProductList] = useState<Product[]>([]);
  const [categoryList, setCategoryList] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sortBy, setSortBy] = useState('default');

  // Nạp danh mục từ API Spring Boot
  useEffect(() => {
    let isMounted = true;
    api.getCategories().then((cats) => {
      if (isMounted) setCategoryList(cats);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  // Nạp sản phẩm từ API Spring Boot khi filter/search thay đổi
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    api.getProducts(selectedCategory, searchQuery)
      .then((data) => {
        if (isMounted) setProductList(data);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [selectedCategory, searchQuery]);

  // Sắp xếp sản phẩm
  const filteredProducts = useMemo(() => {
    const list = [...productList];
    switch (sortBy) {
      case 'price-asc':
        list.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        list.sort((a, b) => b.rating - a.rating);
        break;
      case 'popular':
        list.sort((a, b) => b.reviewCount - a.reviewCount);
        break;
      default:
        break;
    }
    return list;
  }, [productList, sortBy]);

  const currentCategoryName =
    categoryList.find((c) => c.id === selectedCategory)?.name || 'Tất cả sản phẩm';

  const isFiltered = selectedCategory !== 'all' || searchQuery.trim() !== '';

  return (
    <main>
      {/* Hero banner - chỉ hiện khi không lọc */}
      {!isFiltered && (
        <section className="hero">
          <div className="container">
            <div className="hero-inner">
              {/* Text content */}
              <div className="hero-content">
                <div className="hero-badge">
                  🔥 Flash Sale hôm nay - Giảm đến 50%
                </div>

                <h1>
                  Mua sắm <span>thông minh</span>,<br />
                  Tiết kiệm tối đa
                </h1>

                <p className="hero-desc">
                  Khám phá hàng nghìn sản phẩm chất lượng cao từ các thương hiệu hàng đầu.
                  Giao hàng nhanh, đổi trả dễ dàng, thanh toán an toàn.
                </p>

                <div className="hero-actions">
                  <button
                    className="btn btn-hero btn-hero-primary"
                    onClick={() => onNavigate('home')}
                  >
                    🛍️ Mua sắm ngay
                  </button>
                  <button
                    className="btn btn-hero btn-hero-outline"
                    onClick={() => onCategoryChange('electronics')}
                  >
                    📱 Xem ưu đãi
                  </button>
                </div>

                <div className="hero-stats">
                  <div className="hero-stat-item">
                    <div className="hero-stat-number">10K+</div>
                    <div className="hero-stat-label">Sản phẩm</div>
                  </div>
                  <div className="hero-stat-item">
                    <div className="hero-stat-number">50K+</div>
                    <div className="hero-stat-label">Khách hàng</div>
                  </div>
                  <div className="hero-stat-item">
                    <div className="hero-stat-number">99%</div>
                    <div className="hero-stat-label">Hài lòng</div>
                  </div>
                </div>
              </div>

              {/* Visual */}
              <div className="hero-image-container">
                <div className="hero-image-bg">
                  <div className="hero-image-inner">🛒</div>
                </div>
                <div className="hero-floating-card">
                  <span>📦</span> Giao hàng nhanh 2h
                </div>
                <div className="hero-floating-card">
                  <span>🛡️</span> Bảo hành chính hãng
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Promo strip */}
      {!isFiltered && (
        <section className="promo-strip">
          <div className="container">
            <div className="promo-strip-inner">
              {[
                { icon: '🚚', text: 'Miễn phí vận chuyển từ 500K' },
                { icon: '🔄', text: 'Đổi trả trong 30 ngày' },
                { icon: '🛡️', text: 'Bảo hành chính hãng' },
                { icon: '💳', text: 'Thanh toán đa dạng' },
                { icon: '📞', text: 'Hỗ trợ 24/7' },
              ].map((item, i) => (
                <div className="promo-item" key={i}>
                  <span className="promo-icon">{item.icon}</span>
                  {item.text}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Feature cards */}
      {!isFiltered && (
        <section className="features">
          <div className="container">
            <div className="features-grid">
              {[
                { icon: '🚀', title: 'Giao hàng siêu tốc', desc: 'Giao hàng trong 2 giờ tại TP.HCM và Hà Nội' },
                { icon: '🔒', title: 'Thanh toán an toàn', desc: 'Bảo mật SSL 256-bit, hỗ trợ đa phương thức' },
                { icon: '🎁', title: 'Ưu đãi mỗi ngày', desc: 'Flash sale, voucher và quà tặng hấp dẫn' },
                { icon: '⭐', title: 'Chất lượng đảm bảo', desc: '100% hàng chính hãng, có bảo hành đầy đủ' },
              ].map((f, i) => (
                <div className="feature-card" key={i}>
                  <div className="feature-icon">{f.icon}</div>
                  <div className="feature-title">{f.title}</div>
                  <div className="feature-desc">{f.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Category quick filter */}
      <section className="category-links">
        <div className="container">
          <div className="category-scroll">
            {categoryList.map((cat) => (
              <button
                key={cat.id}
                className={`category-chip ${selectedCategory === cat.id ? 'active' : ''}`}
                onClick={() => onCategoryChange(cat.id)}
              >
                {cat.icon} {cat.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Products */}
      <section className="products-section">
        <div className="container">
          <div className="products-header">
            <div>
              <h2 className="section-title">
                {searchQuery.trim()
                  ? `Kết quả tìm kiếm: "${searchQuery}"`
                  : currentCategoryName}
              </h2>
              <p className="section-subtitle">
                {isLoading ? (
                  <span>Đang tải sản phẩm...</span>
                ) : (
                  <span>Tìm thấy <strong>{filteredProducts.length}</strong> sản phẩm</span>
                )}
              </p>
            </div>

            <div className="filter-sort">
              <select
                className="filter-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="default">Mặc định</option>
                <option value="price-asc">Giá: Thấp đến cao</option>
                <option value="price-desc">Giá: Cao đến thấp</option>
                <option value="rating">Đánh giá cao nhất</option>
                <option value="popular">Phổ biến nhất</option>
              </select>
            </div>
          </div>

          {isLoading ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--gray-500)' }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>⏳</div>
              <p>Đang tải dữ liệu từ máy chủ...</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="empty-state">
              <div className="icon">😕</div>
              <h3>Không tìm thấy sản phẩm</h3>
              <p>Thử tìm kiếm với từ khóa khác hoặc xem tất cả sản phẩm</p>
              <button
                className="btn btn-primary"
                style={{ marginTop: '1rem' }}
                onClick={() => { onCategoryChange('all'); }}
              >
                Xem tất cả sản phẩm
              </button>
            </div>
          ) : (
            <div className="grid-products">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onViewDetail={onViewDetail}
                  onToast={onToast}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
};

export default HomePage;
