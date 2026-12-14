// ==========================================
// PRODUCT DETAIL PAGE COMPONENT
// Trang chi tiết sản phẩm, yêu thích, đánh giá & sản phẩm liên quan
// ==========================================

import React, { useState, useEffect } from 'react';
import type { Product, ProductReview } from '../types';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { formatPrice, calcDiscount, renderStars } from '../utils/helpers';
import { categoryNames } from '../data/products';
import ProductCard from '../components/ProductCard';
import '../styles/productdetail.css';

interface ProductDetailPageProps {
  product: Product;
  onNavigate: (page: string) => void;
  onViewDetail: (product: Product) => void;
  onToast: (msg: string) => void;
  onCategoryChange: (cat: string) => void;
}

const REVIEWS_STORAGE_KEY = 'onlineshop_reviews';

const getLegacyReviews = (productId: number): ProductReview[] => {
  try {
    const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
    const all: ProductReview[] = raw ? JSON.parse(raw) : [];
    return all.filter((review) => review.productId === productId);
  } catch {
    return [];
  }
};

const formatReviewDate = (value: string): string => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('vi-VN');
};

const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  product,
  onNavigate,
  onViewDetail,
  onToast,
  onCategoryChange,
}) => {
  const { addItem, isWishlisted, toggleWishlist } = useCart();
  const { user } = useAuth();
  const [quantity, setQuantity] = useState(1);
  const [activeThumb, setActiveThumb] = useState(0);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [reviewError, setReviewError] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');

  const liked = isWishlisted(product.id);

  useEffect(() => {
    setQuantity(1);
    setActiveThumb(0);
    api.getProducts(product.category).then((list) => {
      setRelatedProducts(list.filter((p) => p.id !== product.id).slice(0, 4));
    });

    try {
      const recentRaw = localStorage.getItem('onlineshop_recent');
      const recentIds: number[] = recentRaw ? JSON.parse(recentRaw) : [];
      const updatedRecent = [product.id, ...recentIds.filter((id) => id !== product.id)].slice(0, 8);
      localStorage.setItem('onlineshop_recent', JSON.stringify(updatedRecent));
    } catch {
      // ignore storage errors
    }
  }, [product]);

  useEffect(() => {
    let cancelled = false;
    setReviews([]);
    setReviewError('');
    api.getProductReviews(product.id)
      .then((list) => {
        if (!cancelled) setReviews([...list, ...getLegacyReviews(product.id)]);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setReviews(getLegacyReviews(product.id));
          setReviewError(err instanceof Error ? err.message : 'Không thể tải đánh giá');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [product.id]);

  const handleAddToCart = () => {
    addItem(product, quantity);
    onToast(`✅ Đã thêm ${quantity} "${product.name}" vào giỏ hàng!`);
  };

  const handleBuyNow = () => {
    addItem(product, quantity);
    onNavigate('checkout');
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
      const review = await api.createProductReview(product.id, {
        rating: newRating,
        comment: newComment.trim(),
      });
      setReviews((prev) => [review, ...prev]);
      setNewComment('');
      setReviewError('');
      onToast('⭐ Cảm ơn bạn đã gửi đánh giá!');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Không thể lưu đánh giá';
      setReviewError(message);
      onToast(`❌ ${message}`);
    }
  };

  const discount = product.originalPrice
    ? calcDiscount(product.originalPrice, product.price)
    : 0;

  return (
    <div className="product-detail-page">
      <div className="container">
        {/* Breadcrumb */}
        <nav className="breadcrumb">
          <button onClick={() => onNavigate('home')}>Trang chủ</button>
          <span>›</span>
          <button
            onClick={() => {
              onCategoryChange(product.category);
              onNavigate('home');
            }}
          >
            {categoryNames[product.category] || product.category}
          </button>
          <span>›</span>
          <span style={{ color: 'var(--gray-700)' }}>{product.name}</span>
        </nav>

        {/* Main detail layout */}
        <div className="product-detail-layout">
          {/* Images */}
          <div className="product-detail-images">
            <div className="main-image-wrap">
              <img
                src={product.image}
                alt={product.name}
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    `https://placehold.co/500x500/BBDEFB/1565C0?text=${encodeURIComponent(product.name.slice(0, 12))}`;
                }}
              />
            </div>
            <div className="thumb-list">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className={`thumb-img ${activeThumb === i ? 'active' : ''}`}
                  onClick={() => setActiveThumb(i)}
                >
                  <img
                    src={product.image}
                    alt=""
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        'https://placehold.co/100x100/BBDEFB/1565C0?text=IMG';
                    }}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Detail info */}
          <div className="product-detail-info">
            <div>
              <span className="detail-category">{categoryNames[product.category] || product.category}</span>
            </div>

            <h1 className="detail-title">{product.name}</h1>

            {/* Rating */}
            <div className="detail-rating-row">
              <div className="detail-rating">
                <span className="stars">{renderStars(product.rating)}</span>
                <strong>{product.rating}/5</strong>
              </div>
              <span className="detail-sold">
                {(product.reviewCount + reviews.length).toLocaleString()} đánh giá &nbsp;|&nbsp;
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
              onClick={() => {
                const added = toggleWishlist(product.id);
                onToast(added ? '❤️ Đã thêm vào yêu thích!' : '💔 Đã bỏ khỏi yêu thích');
              }}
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

        {/* Reviews */}
        <div className="detail-description" style={{ marginTop: '1.5rem' }}>
          <h3>⭐ Đánh giá từ khách hàng ({reviews.length})</h3>
          {reviewError && (
            <p role="alert" style={{ color: 'var(--danger)', fontSize: '0.875rem', marginBottom: '0.75rem' }}>
              {reviewError}
            </p>
          )}
          <form onSubmit={handleSubmitReview} style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>Chọn số sao:</span>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setNewRating(star)}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '1.35rem',
                    color: star <= newRating ? '#F59E0B' : 'var(--gray-300)',
                  }}
                >
                  ★
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <input
                className="form-input"
                style={{ flex: 1, minWidth: '220px' }}
                placeholder={user ? `Viết đánh giá với tên ${user.fullName}...` : 'Chia sẻ cảm nhận về sản phẩm...'}
                maxLength={2000}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
              />
              <button type="submit" className="btn btn-primary">
                Gửi đánh giá
              </button>
            </div>
          </form>

          {reviews.length === 0 ? (
            <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem' }}>
              Chưa có bình luận mới. Hãy là người đầu tiên chia sẻ đánh giá cho sản phẩm này!
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  style={{
                    padding: '0.875rem',
                    background: 'var(--gray-50)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--gray-100)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                    <strong>{rev.author}</strong>
                    <span style={{ fontSize: '0.78rem', color: 'var(--gray-500)' }}>
                      {formatReviewDate(rev.createdAt)}
                    </span>
                  </div>
                  <div className="stars" style={{ fontSize: '0.85rem', marginBottom: '0.25rem' }}>
                    {'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}
                  </div>
                  <p style={{ fontSize: '0.875rem', color: 'var(--gray-700)' }}>{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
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
