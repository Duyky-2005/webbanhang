// ==========================================
// PRODUCT DETAIL PAGE COMPONENT
// Trang chi tiết sản phẩm
// ==========================================

import React, { useState } from 'react';
import type { Product } from '../types';
import { useCart } from '../context/CartContext';
import { formatPrice, calcDiscount } from '../utils/helpers';
import { products } from '../data/products';
import ProductCard from '../components/ProductCard';
import '../styles/productdetail.css';

interface ProductDetailPageProps {
  product: Product;
  onNavigate: (page: string) => void;
  onViewDetail: (product: Product) => void;
  onToast: (msg: string) => void;
  onCategoryChange: (cat: string) => void;
}

const categoryNames: Record<string, string> = {
  electronics: 'Điện tử',
  fashion: 'Thời trang',
  home: 'Gia dụng',
  sports: 'Thể thao',
  books: 'Sách',
  beauty: 'Làm đẹp',
};

const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  product,
  onNavigate,
  onViewDetail,
  onToast,
  onCategoryChange,
}) => {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [liked, setLiked] = useState(false);

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addItem(product);
    }
    onToast(`✅ Đã thêm ${quantity} "${product.name}" vào giỏ hàng!`);
  };

  const handleBuyNow = () => {
    for (let i = 0; i < quantity; i++) {
      addItem(product);
    }
    onNavigate('checkout');
  };

  const discount = product.originalPrice
    ? calcDiscount(product.originalPrice, product.price)
    : 0;

  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const renderStars = (rating: number) => {
    return '★'.repeat(Math.floor(rating)) + (rating % 1 >= 0.5 ? '⭐' : '') + '☆'.repeat(5 - Math.ceil(rating));
  };

  return (
    <div className="product-detail-page">
      <div className="container">
        {/* Breadcrumb */}
        <nav className="breadcrumb">
          <button onClick={() => onNavigate('home')}>Trang chủ</button>
          <span>›</span>
          <button onClick={() => { onCategoryChange(product.category); onNavigate('home'); }}>
            {categoryNames[product.category]}
          </button>
          <span>›</span>
          <span style={{ color: 'var(--gray-700)' }}>{product.name}</span>
        </nav>

        {/* Main detail layout */}
        <div className="product-detail-layout">
          {/* Images */}
          <div className="product-detail-images">
            <div className="main-image-wrap">
              <img src={product.image} alt={product.name} />
            </div>
            {/* Thumbnails giả (cùng ảnh) */}
            <div className="thumb-list">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className={`thumb-img ${i === 0 ? 'active' : ''}`}>
                  <img src={product.image} alt="" />
                </div>
              ))}
            </div>
          </div>

          {/* Detail info */}
          <div className="product-detail-info">
            <div>
              <span className="detail-category">{categoryNames[product.category]}</span>
            </div>

            <h1 className="detail-title">{product.name}</h1>

            {/* Rating */}
            <div className="detail-rating-row">
              <div className="detail-rating">
                <span className="stars">{renderStars(product.rating)}</span>
                <strong>{product.rating}/5</strong>
              </div>
              <span className="detail-sold">
                {product.reviewCount.toLocaleString()} đánh giá &nbsp;|&nbsp;
                Đã bán {(product.reviewCount * 3).toLocaleString()}+
              </span>
            </div>

            {/* Price block */}
            <div className="detail-price-block">
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span className="detail-price">{formatPrice(product.price)}</span>
                {product.originalPrice && (
                  <>
                    <span className="detail-original-price">{formatPrice(product.originalPrice)}</span>
                    <span className="detail-discount-badge">-{discount}%</span>
                  </>
                )}
              </div>
              {product.originalPrice && (
                <div className="detail-savings">
                  💰 Tiết kiệm: {formatPrice(product.originalPrice - product.price)}
                </div>
              )}
            </div>

            {/* Stock status */}
            <div className={`stock-status ${product.inStock ? 'in-stock' : 'out-stock'}`}>
              <div className="stock-dot"></div>
              {product.inStock ? 'Còn hàng' : 'Hết hàng'}
            </div>

            {/* Quantity */}
            {product.inStock && (
              <div className="detail-qty-row">
                <span className="detail-qty-label">Số lượng:</span>
                <div className="detail-qty-control">
                  <button
                    className="detail-qty-btn"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  >
                    −
                  </button>
                  <input
                    className="detail-qty-value"
                    type="number"
                    value={quantity}
                    min={1}
                    max={99}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    readOnly
                  />
                  <button
                    className="detail-qty-btn"
                    onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            {/* Action buttons */}
            <div className="detail-action-row">
              <button
                className="btn-detail-cart"
                onClick={handleAddToCart}
                disabled={!product.inStock}
              >
                🛒 Thêm vào giỏ
              </button>
              <button
                className="btn-detail-buy"
                onClick={handleBuyNow}
                disabled={!product.inStock}
              >
                ⚡ Mua ngay
              </button>
            </div>

            {/* Wishlist */}
            <button
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontSize: '0.875rem',
                color: liked ? 'var(--danger)' : 'var(--gray-500)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontWeight: 600,
                marginTop: '-0.5rem',
              }}
              onClick={() => setLiked(!liked)}
            >
              {liked ? '❤️' : '🤍'} {liked ? 'Đã thêm vào yêu thích' : 'Thêm vào yêu thích'}
            </button>

            {/* Shipping info */}
            <div className="detail-shipping-info">
              {[
                { icon: '🚚', text: 'Miễn phí vận chuyển cho đơn từ 500.000₫' },
                { icon: '🔄', text: 'Đổi trả miễn phí trong 30 ngày' },
                { icon: '🛡️', text: 'Bảo hành chính hãng 12 tháng' },
                { icon: '📞', text: 'Hỗ trợ 24/7: 1800-xxxx' },
              ].map((item, i) => (
                <div className="detail-shipping-item" key={i}>
                  <div className="detail-shipping-icon">{item.icon}</div>
                  <span>{item.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="detail-description">
          <h3>📋 Mô tả sản phẩm</h3>
          <p>{product.description}</p>
        </div>

        {/* Related products */}
        {relatedProducts.length > 0 && (
          <div style={{ marginTop: '2.5rem' }}>
            <h2 className="section-title">Sản phẩm liên quan</h2>
            <p className="section-subtitle">Có thể bạn cũng thích</p>
            <div className="grid-products">
              {relatedProducts.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onViewDetail={onViewDetail}
                  onToast={onToast}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetailPage;
