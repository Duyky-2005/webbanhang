// ==========================================
// CART PAGE COMPONENT
// Trang giỏ hàng - xem, sửa, xóa sản phẩm & áp dụng mã giảm giá
// ==========================================

import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/helpers';
import { categoryNames, AVAILABLE_COUPONS } from '../data/products';
import type { Product } from '../types';
import '../styles/cart.css';

interface CartPageProps {
  onNavigate: (page: string) => void;
  onViewDetail: (product: Product) => void;
  onToast: (msg: string) => void;
}

const CartPage: React.FC<CartPageProps> = ({ onNavigate, onViewDetail, onToast }) => {
  const {
    state,
    removeItem,
    updateQuantity,
    clearCart,
    totalPrice,
    totalItems,
    couponCode,
    discountAmount,
    shippingFee,
    finalTotal,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [couponInput, setCouponInput] = useState('');

  const productSavings = state.items.reduce((sum, item) => {
    const orig = item.product.originalPrice || item.product.price;
    return sum + Math.max(0, orig - item.product.price) * item.quantity;
  }, 0);
  const totalSavings = productSavings + discountAmount;

  const handleApplyCoupon = (codeToApply?: string) => {
    const result = applyCoupon(codeToApply ?? couponInput);
    onToast(result.ok ? `🎉 ${result.message}` : `❌ ${result.message}`);
    if (result.ok) setCouponInput('');
  };

  if (state.items.length === 0) {
    return (
      <div className="cart-page">
        <div className="container">
          <h1 className="cart-page-title">🛒 Giỏ hàng của bạn</h1>
          <div className="empty-state">
            <div className="icon">🛒</div>
            <h3>Giỏ hàng trống</h3>
            <p>Hãy thêm sản phẩm vào giỏ để tiến hành mua sắm nhé!</p>
            <button
              className="btn btn-primary btn-lg"
              style={{ marginTop: '1.5rem' }}
              onClick={() => onNavigate('home')}
            >
              🛍️ Tiếp tục mua sắm
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="container">
        <h1 className="cart-page-title">
          🛒 Giỏ hàng
          <span
            style={{
              fontSize: '1rem',
              fontWeight: 500,
              color: 'var(--gray-500)',
              marginLeft: '0.5rem',
            }}
          >
            ({totalItems} sản phẩm)
          </span>
        </h1>

        <div className="cart-layout">
          {/* Items list */}
          <div>
            <div className="cart-items">
              <div className="cart-list-header">
                <h3>Sản phẩm đã chọn</h3>
                <button className="cart-clear-btn" onClick={clearCart}>
                  🗑️ Xóa tất cả
                </button>
              </div>

              {state.items.map((item) => (
                <div className="cart-item" key={item.product.id}>
                  <img
                    className="cart-item-image"
                    src={item.product.image}
                    alt={item.product.name}
                    onClick={() => onViewDetail(item.product)}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        'https://placehold.co/100x100/BBDEFB/1565C0?text=IMG';
                    }}
                  />

                  <div className="cart-item-info">
                    <div
                      className="cart-item-name"
                      onClick={() => onViewDetail(item.product)}
                    >
                      {item.product.name}
                    </div>
                    <div className="cart-item-category">
                      {categoryNames[item.product.category] || item.product.category}
                    </div>
                    <div className="cart-item-price">{formatPrice(item.product.price)}</div>
                  </div>

                  <div className="cart-item-actions">
                    <div className="qty-control">
                      <button
                        className="qty-btn"
                        onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                      >
                        −
                      </button>
                      <span className="qty-value">{item.quantity}</span>
                      <button
                        className="qty-btn"
                        onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>

                    <div className="cart-item-subtotal">
                      Tạm tính: <strong>{formatPrice(item.product.price * item.quantity)}</strong>
                    </div>

                    <button
                      className="cart-remove-btn"
                      onClick={() => removeItem(item.product.id)}
                    >
                      🗑️ Xóa
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Summary */}
          <div className="cart-summary">
            <h3>📋 Tóm tắt đơn hàng</h3>

            {/* Coupon */}
            <div className="coupon-box">
              <input
                className="coupon-input"
                placeholder="Nhập mã (GIAM10, SALE50K...)"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleApplyCoupon()}
              />
              <button className="coupon-btn" type="button" onClick={() => handleApplyCoupon()}>
                Áp dụng
              </button>
            </div>

            {/* Available coupon chips */}
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.85rem' }}>
              {AVAILABLE_COUPONS.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => handleApplyCoupon(c.code)}
                  title={c.description}
                  style={{
                    fontSize: '0.72rem',
                    padding: '0.2rem 0.55rem',
                    borderRadius: '999px',
                    border: couponCode === c.code ? '1px solid var(--primary)' : '1px dashed var(--gray-300)',
                    background: couponCode === c.code ? 'var(--accent-light)' : 'var(--gray-50)',
                    color: 'var(--primary-dark)',
                    fontWeight: 700,
                  }}
                >
                  🏷️ {c.code}
                </button>
              ))}
            </div>

            {couponCode && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '0.8rem',
                  background: '#DCFCE7',
                  color: '#15803D',
                  padding: '0.45rem 0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  marginBottom: '0.75rem',
                  fontWeight: 600,
                }}
              >
                <span>✅ Đang dùng mã: {couponCode}</span>
                <button
                  type="button"
                  onClick={() => {
                    removeCoupon();
                    onToast('Đã gỡ mã giảm giá');
                  }}
                  style={{ background: 'none', border: 'none', color: '#B91C1C', fontWeight: 700 }}
                >
                  Gỡ
                </button>
              </div>
            )}

            <div className="summary-line">
              <span>Tạm tính ({totalItems} sản phẩm)</span>
              <span>{formatPrice(totalPrice)}</span>
            </div>

            {discountAmount > 0 && (
              <div className="summary-line">
                <span>Giảm giá ({couponCode})</span>
                <span style={{ color: 'var(--success)', fontWeight: 700 }}>
                  -{formatPrice(discountAmount)}
                </span>
              </div>
            )}

            <div className="summary-line">
              <span>Phí vận chuyển</span>
              <span>
                {shippingFee === 0 ? (
                  <span style={{ color: 'var(--success)', fontWeight: 700 }}>Miễn phí</span>
                ) : (
                  formatPrice(shippingFee)
                )}
              </span>
            </div>

            {totalPrice < 500000 && couponCode !== 'FREESHIP' && (
              <div
                style={{
                  fontSize: '0.78rem',
                  color: 'var(--primary)',
                  background: 'var(--accent-light)',
                  padding: '0.5rem 0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  marginBottom: '0.625rem',
                }}
              >
                💡 Thêm {formatPrice(500000 - totalPrice)} hoặc dùng mã <strong>FREESHIP</strong> để được miễn phí vận chuyển!
              </div>
            )}

            <hr className="summary-divider" />

            <div className="summary-total">
              <span>Tổng cộng</span>
              <span>{formatPrice(finalTotal)}</span>
            </div>

            {totalSavings > 0 && (
              <div className="summary-savings">
                🎉 Bạn đang tiết kiệm tổng cộng {formatPrice(totalSavings)} cho đơn hàng này!
              </div>
            )}

            <button className="btn-checkout" onClick={() => onNavigate('checkout')}>
              Tiến hành thanh toán →
            </button>

            <button
              className="btn-continue-shopping"
              onClick={() => onNavigate('home')}
            >
              ← Tiếp tục mua sắm
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
