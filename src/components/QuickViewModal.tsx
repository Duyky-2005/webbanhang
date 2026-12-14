// ==========================================
// QUICK VIEW MODAL COMPONENT
// Xem nhanh thông tin sản phẩm & thêm giỏ hàng ngay không rời trang chủ
// ==========================================

import React, { useState } from 'react';
import type { Product } from '../types';
import { useCart } from '../context/CartContext';
import { formatPrice, calcDiscount, renderStars } from '../utils/helpers';
import { categoryNames } from '../data/products';

interface QuickViewModalProps {
  product: Product;
  onClose: () => void;
  onViewDetail: (product: Product) => void;
  onBuyNow: (product: Product, quantity: number) => void;
  onToast: (msg: string) => void;
}

const QuickViewModal: React.FC<QuickViewModalProps> = ({
  product,
  onClose,
  onViewDetail,
  onBuyNow,
  onToast,
}) => {
  const { addItem, isWishlisted, toggleWishlist } = useCart();
  const [qty, setQty] = useState(1);
  const liked = isWishlisted(product.id);
  const discount = product.originalPrice ? calcDiscount(product.originalPrice, product.price) : 0;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="quick-view-modal" onClick={(e) => e.stopPropagation()}>
        <button className="quick-view-close" onClick={onClose} title="Đóng">
          ✕
        </button>

        <div className="quick-view-grid">
          <div className="quick-view-img-wrap">
            <img
              src={product.image}
              alt={product.name}
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  `https://placehold.co/500x500/BBDEFB/1565C0?text=${encodeURIComponent(product.name.slice(0, 12))}`;
              }}
            />
            {product.badge && (
              <span
                className={`badge badge-${product.badge}`}
                style={{ position: 'absolute', top: '0.85rem', left: '0.85rem' }}
              >
                {product.badge === 'sale' ? '🔥 SALE' : product.badge === 'new' ? '✨ MỚI' : '⚡ HOT'}
              </span>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div>
              <span className="detail-category">{categoryNames[product.category] || product.category}</span>
            </div>

            <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--gray-900)', lineHeight: 1.35 }}>
              {product.name}
            </h2>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
              <span className="stars">{renderStars(product.rating)}</span>
              <strong>{product.rating}</strong>
              <span style={{ color: 'var(--gray-400)' }}>({product.reviewCount.toLocaleString()} đánh giá)</span>
            </div>

            <div style={{ background: 'var(--gray-50)', padding: '0.9rem', borderRadius: 'var(--radius-md)' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.6rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary-dark)' }}>
                  {formatPrice(product.price)}
                </span>
                {product.originalPrice && (
                  <>
                    <span style={{ textDecoration: 'line-through', color: 'var(--gray-400)', fontSize: '0.9rem' }}>
                      {formatPrice(product.originalPrice)}
                    </span>
                    <span className="product-discount">-{discount}%</span>
                  </>
                )}
              </div>
            </div>

            <p style={{ fontSize: '0.875rem', color: 'var(--gray-600)', lineHeight: 1.65 }}>
              {product.description}
            </p>

            <div className={`stock-status ${product.inStock ? 'in-stock' : 'out-stock'}`}>
              <div className="stock-dot" />
              {product.inStock ? 'Còn hàng · Giao nhanh toàn quốc' : 'Tạm hết hàng'}
            </div>

            {product.inStock && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--gray-600)' }}>Số lượng:</span>
                <div className="qty-control">
                  <button className="qty-btn" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                  <span className="qty-value">{qty}</span>
                  <button className="qty-btn" onClick={() => setQty((q) => Math.min(99, q + 1))}>+</button>
                </div>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem', marginTop: '0.25rem' }}>
              <button
                className="btn btn-primary"
                style={{ padding: '0.8rem' }}
                disabled={!product.inStock}
                onClick={() => {
                  addItem(product, qty);
                  onToast(`✅ Đã thêm ${qty} "${product.name}" vào giỏ!`);
                  onClose();
                }}
              >
                🛒 Thêm vào giỏ
              </button>
              <button
                className="btn"
                style={{
                  padding: '0.8rem',
                  background: 'linear-gradient(135deg, #FF6B35, #F97316)',
                  color: 'white',
                }}
                disabled={!product.inStock}
                onClick={() => {
                  onClose();
                  onBuyNow(product, qty);
                }}
              >
                ⚡ Mua ngay
              </button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.25rem' }}>
              <button
                type="button"
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  color: liked ? 'var(--danger)' : 'var(--gray-500)',
                }}
                onClick={() => {
                  const added = toggleWishlist(product.id);
                  onToast(added ? '❤️ Đã lưu vào yêu thích' : '💔 Đã bỏ khỏi yêu thích');
                }}
              >
                {liked ? '❤️ Đã thích' : '🤍 Yêu thích'}
              </button>

              <button
                type="button"
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  color: 'var(--primary)',
                }}
                onClick={() => {
                  onClose();
                  onViewDetail(product);
                }}
              >
                Xem chi tiết đầy đủ →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuickViewModal;
