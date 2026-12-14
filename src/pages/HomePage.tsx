// ==========================================
// HOME PAGE COMPONENT
// Trang chủ - Hero, Flash Sale Countdown, Bộ lọc giá, Quick View & Sản phẩm vừa xem
// ==========================================

import React, { useState, useEffect, useMemo } from 'react';
import ProductCard from '../components/ProductCard';
import QuickViewModal from '../components/QuickViewModal';
import { useCart } from '../context/CartContext';
import { api } from '../services/api';
import { categories as fallbackCategories } from '../data/products';
import type { Product, Category } from '../types';
import '../styles/home.css';

interface HomePageProps {
  selectedCategory: string;
  searchQuery: string;
  initialQuickFilter?: 'all' | 'sale' | 'hot' | 'new' | 'wishlist' | 'inStock';
  onCategoryChange: (cat: string) => void;
  onViewDetail: (product: Product) => void;
  onNavigate: (page: string) => void;
  onToast: (msg: string) => void;
}

const PAGE_SIZE = 12;
const RECENT_STORAGE_KEY = 'onlineshop_recent';

function getSecondsUntilMidnight() {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(23, 59, 59, 999);
  return Math.max(0, Math.floor((midnight.getTime() - now.getTime()) / 1000));
}

const HomePage: React.FC<HomePageProps> = ({
  selectedCategory,
  searchQuery,
  initialQuickFilter = 'all',
  onCategoryChange,
  onViewDetail,
  onNavigate,
  onToast,
}) => {
  const { wishlistIds, addItem } = useCart();
  const [productList, setProductList] = useState<Product[]>([]);
  const [allProductsForRecent, setAllProductsForRecent] = useState<Product[]>([]);
  const [categoryList, setCategoryList] = useState<Category[]>(fallbackCategories);
  const [isLoading, setIsLoading] = useState(false);
  const [sortBy, setSortBy] = useState('default');
  const [quickFilter, setQuickFilter] = useState<'all' | 'sale' | 'hot' | 'new' | 'wishlist' | 'inStock'>(initialQuickFilter);
  const [priceRange, setPriceRange] = useState<'all' | 'under-500k' | '500k-2m' | '2m-10m' | 'over-10m'>('all');
  const [currentPageNum, setCurrentPageNum] = useState(1);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [countdownSec, setCountdownSec] = useState(getSecondsUntilMidnight);

  useEffect(() => {
    setQuickFilter(initialQuickFilter);
  }, [initialQuickFilter]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdownSec(getSecondsUntilMidnight());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let isMounted = true;
    api.getCategories().then((cats) => {
      if (isMounted) setCategoryList(cats);
    });
    api.getProducts().then((all) => {
      if (isMounted) setAllProductsForRecent(all);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setCurrentPageNum(1);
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

  const flashSaleProducts = useMemo(() => {
    return allProductsForRecent
      .filter((p) => p.badge === 'sale' && p.inStock && p.originalPrice)
      .slice(0, 4);
  }, [allProductsForRecent]);

  const recentlyViewedProducts = useMemo(() => {
    try {
      const raw = localStorage.getItem(RECENT_STORAGE_KEY);
      const ids: number[] = raw ? JSON.parse(raw) : [];
      return ids
        .map((id) => allProductsForRecent.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p))
        .slice(0, 4);
    } catch {
      return [];
    }
  }, [allProductsForRecent]);

  const filteredProducts = useMemo(() => {
    let list = [...productList];

    switch (quickFilter) {
      case 'sale':
        list = list.filter((p) => p.badge === 'sale');
        break;
      case 'hot':
        list = list.filter((p) => p.badge === 'hot');
        break;
      case 'new':
        list = list.filter((p) => p.badge === 'new');
        break;
      case 'wishlist':
        list = list.filter((p) => wishlistIds.includes(p.id));
        break;
      case 'inStock':
        list = list.filter((p) => p.inStock);
        break;
      default:
        break;
    }

    switch (priceRange) {
      case 'under-500k':
        list = list.filter((p) => p.price < 500000);
        break;
      case '500k-2m':
        list = list.filter((p) => p.price >= 500000 && p.price <= 2000000);
        break;
      case '2m-10m':
        list = list.filter((p) => p.price > 2000000 && p.price <= 10000000);
        break;
      case 'over-10m':
        list = list.filter((p) => p.price > 10000000);
        break;
      default:
        break;
    }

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
  }, [productList, sortBy, quickFilter, priceRange, wishlistIds]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const paginatedProducts = filteredProducts.slice(
    (currentPageNum - 1) * PAGE_SIZE,
    currentPageNum * PAGE_SIZE
  );

  const currentCategoryName =
    categoryList.find((c) => c.id === selectedCategory)?.name || 'Tất cả sản phẩm';

  const isFiltered = selectedCategory !== 'all' || searchQuery.trim() !== '' || quickFilter !== 'all' || priceRange !== 'all';

  const scrollToProducts = () => {
    document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const hh = String(Math.floor(countdownSec / 3600)).padStart(2, '0');
  const mm = String(Math.floor((countdownSec % 3600) / 60)).padStart(2, '0');
  const ss = String(countdownSec % 60).padStart(2, '0');

  return (
    <main>
      {/* Hero banner */}
      {!isFiltered && (
        <section className="hero">
          <div className="container">
            <div className="hero-inner">
              <div className="hero-content">
                <div className="hero-badge">
                  🔥 Flash Sale hôm nay · 50 mặt hàng chính hãng giảm sốc
                </div>

                <h1>
                  Mua sắm <span>thông minh</span>,<br />
                  Tiết kiệm tối đa
                </h1>

                <p className="hero-desc">
                  Khám phá 50+ sản phẩm chính hãng đa dạng từ Điện tử, Gaming, Thời trang đến
                  Gia dụng, Thể thao, Sách và Làm đẹp. Giao nhanh 2h, đổi trả 30 ngày.
                </p>

                <div className="hero-actions">
                  <button className="btn btn-hero btn-hero-primary" onClick={scrollToProducts}>
                    🛍️ Khám phá ngay
                  </button>
                  <button
                    className="btn btn-hero btn-hero-outline"
                    onClick={() => {
                      setQuickFilter('sale');
                      scrollToProducts();
                    }}
                  >
                    🔥 Săn Flash Sale
                  </button>
                </div>

                <div className="hero-stats">
                  <div className="hero-stat-item">
                    <div className="hero-stat-number">{allProductsForRecent.length || 50}+</div>
                    <div className="hero-stat-label">Mặt hàng hot</div>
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
                { icon: '💳', text: 'QR Bank / MoMo / VNPay / COD' },
                { icon: '🏷️', text: 'Mã GIAM10 · SALE50K · FREESHIP' },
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

      {/* Flash Sale Showcase */}
      {!isFiltered && flashSaleProducts.length > 0 && (
        <section className="flash-sale-section">
          <div className="container">
            <div className="flash-sale-box">
              <div className="flash-sale-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#9F1239' }}>
                    ⚡ FLASH SALE HÔM NAY
                  </h2>
                  <div className="countdown-group">
                    <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>Kết thúc sau:</span>
                    <span className="countdown-box">{hh}</span>:
                    <span className="countdown-box">{mm}</span>:
                    <span className="countdown-box">{ss}</span>
                  </div>
                </div>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => {
                    setQuickFilter('sale');
                    scrollToProducts();
                  }}
                >
                  Xem tất cả deal sốc →
                </button>
              </div>

              <div className="flash-scroll">
                {flashSaleProducts.map((p) => (
                  <ProductCard
                    key={`flash-${p.id}`}
                    product={p}
                    onViewDetail={onViewDetail}
                    onQuickView={setQuickViewProduct}
                    onToast={onToast}
                  />
                ))}
              </div>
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
                { icon: '🔒', title: 'Thanh toán an toàn', desc: 'Bảo mật JWT & đa dạng phương thức thanh toán' },
                { icon: '🎁', title: 'Ưu đãi mỗi ngày', desc: 'Nhập mã GIAM10, SALE50K hoặc FREESHIP' },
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
      <section className="products-section" id="products-section">
        <div className="container">
          <div className="products-header">
            <div>
              <h2 className="section-title">
                {searchQuery.trim()
                  ? `Kết quả tìm kiếm: "${searchQuery}"`
                  : quickFilter === 'wishlist'
                  ? '❤️ Danh sách yêu thích của bạn'
                  : currentCategoryName}
              </h2>
              <p className="section-subtitle">
                {isLoading ? (
                  <span>Đang tải sản phẩm...</span>
                ) : (
                  <span>
                    Hiển thị <strong>{paginatedProducts.length}</strong> / <strong>{filteredProducts.length}</strong> sản phẩm
                  </span>
                )}
              </p>
            </div>

            <div className="filter-sort" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <select
                className="filter-select"
                value={quickFilter}
                onChange={(e) => {
                  setQuickFilter(e.target.value as typeof quickFilter);
                  setCurrentPageNum(1);
                }}
              >
                <option value="all">Nhãn: Tất cả</option>
                <option value="sale">🔥 Đang giảm giá</option>
                <option value="hot">⚡ Bán chạy (HOT)</option>
                <option value="new">✨ Hàng mới</option>
                <option value="inStock">✅ Chỉ còn hàng</option>
                <option value="wishlist">❤️ Yêu thích ({wishlistIds.length})</option>
              </select>

              <select
                className="filter-select"
                value={priceRange}
                onChange={(e) => {
                  setPriceRange(e.target.value as typeof priceRange);
                  setCurrentPageNum(1);
                }}
              >
                <option value="all">Mức giá: Tất cả</option>
                <option value="under-500k">Dưới 500.000₫</option>
                <option value="500k-2m">500.000₫ – 2 triệu</option>
                <option value="2m-10m">2 triệu – 10 triệu</option>
                <option value="over-10m">Trên 10 triệu</option>
              </select>

              <select
                className="filter-select"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setCurrentPageNum(1);
                }}
              >
                <option value="default">Sắp xếp: Mặc định</option>
                <option value="price-asc">Giá: Thấp đến cao</option>
                <option value="price-desc">Giá: Cao đến thấp</option>
                <option value="rating">Đánh giá cao nhất</option>
                <option value="popular">Phổ biến nhất</option>
              </select>
            </div>
          </div>

          {isLoading ? (
            <div className="grid-products">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div className="skeleton-card" key={idx}>
                  <div className="skeleton-shimmer" style={{ aspectRatio: '1', marginBottom: '0.75rem' }} />
                  <div style={{ padding: '0 1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <div className="skeleton-shimmer" style={{ height: '12px', width: '40%', borderRadius: '4px' }} />
                    <div className="skeleton-shimmer" style={{ height: '18px', width: '90%', borderRadius: '4px' }} />
                    <div className="skeleton-shimmer" style={{ height: '20px', width: '55%', borderRadius: '4px' }} />
                    <div className="skeleton-shimmer" style={{ height: '36px', width: '100%', borderRadius: '6px', marginTop: '0.35rem' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : paginatedProducts.length === 0 ? (
            <div className="empty-state">
              <div className="icon">😕</div>
              <h3>Không tìm thấy sản phẩm phù hợp</h3>
              <p>Thử đổi mức giá, bộ lọc hoặc xem tất cả sản phẩm đang bán</p>
              <button
                className="btn btn-primary"
                style={{ marginTop: '1rem' }}
                onClick={() => {
                  setQuickFilter('all');
                  setPriceRange('all');
                  onCategoryChange('all');
                }}
              >
                Xem tất cả sản phẩm
              </button>
            </div>
          ) : (
            <>
              <div className="grid-products">
                {paginatedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onViewDetail={onViewDetail}
                    onQuickView={setQuickViewProduct}
                    onToast={onToast}
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    gap: '0.5rem',
                    marginTop: '2.25rem',
                    flexWrap: 'wrap',
                  }}
                >
                  <button
                    className="btn btn-outline btn-sm"
                    disabled={currentPageNum === 1}
                    onClick={() => {
                      setCurrentPageNum((p) => p - 1);
                      scrollToProducts();
                    }}
                  >
                    ← Trước
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                    <button
                      key={pageNum}
                      className={`btn btn-sm ${pageNum === currentPageNum ? 'btn-primary' : 'btn-outline'}`}
                      onClick={() => {
                        setCurrentPageNum(pageNum);
                        scrollToProducts();
                      }}
                    >
                      {pageNum}
                    </button>
                  ))}

                  <button
                    className="btn btn-outline btn-sm"
                    disabled={currentPageNum === totalPages}
                    onClick={() => {
                      setCurrentPageNum((p) => p + 1);
                      scrollToProducts();
                    }}
                  >
                    Sau →
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Sản phẩm vừa xem */}
      {recentlyViewedProducts.length > 0 && (
        <section style={{ padding: '0 0 3.5rem' }}>
          <div className="container">
            <h2 className="section-title" style={{ fontSize: '1.35rem' }}>
              👀 Sản phẩm bạn vừa xem
            </h2>
            <p className="section-subtitle" style={{ marginBottom: '1.25rem' }}>
              Tiếp tục khám phá những sản phẩm bạn đã quan tâm
            </p>
            <div className="grid-products">
              {recentlyViewedProducts.map((p) => (
                <ProductCard
                  key={`recent-${p.id}`}
                  product={p}
                  onViewDetail={onViewDetail}
                  onQuickView={setQuickViewProduct}
                  onToast={onToast}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Quick View Modal */}
      {quickViewProduct && (
        <QuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
          onViewDetail={onViewDetail}
          onBuyNow={(p, q) => {
            addItem(p, q);
            onNavigate('checkout');
          }}
          onToast={onToast}
        />
      )}
    </main>
  );
};

export default HomePage;
