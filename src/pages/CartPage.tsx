// ==========================================
// CART PAGE COMPONENT
// Trang giỏ hàng - xem, sửa, xóa sản phẩm
// ==========================================

import React from 'react';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/helpers';
import '../styles/cart.css';

interface CartPageProps {
  onNavigate: (page: string) => void;
  onViewDetail: (product: any) => void;
}

const CartPage: React.FC<CartPageProps> = ({ onNavigate, onViewDetail }) => {
  const { state, removeItem, updateQuantity, clearCart, totalPrice, totalItems } = useCart();

  const shippingFee = totalPrice >= 500000 ? 0 : 30000;
  const finalTotal = totalPrice + shippingFee;
  const savings = state.items.reduce((sum, item) => {
    const orig = item.product.originalPrice || item.product.price;
    return sum + (orig - item.product.price) * item.quantity;
  }, 0);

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
                  {/* Image */}
                  <img
                    className="cart-item-image"
                    src={item.product.image}
                    alt={item.product.name}
                    onClick={() => onViewDetail(item.product)}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        `https://placehold.co/100x100/BBDEFB/1565C0?text=IMG`;
                    }}
                  />

                  {/* Info */}
                  <div className="cart-item-info">
                    <div
                      className="cart-item-name"
                      onClick={() => onViewDetail(item.product)}
                    >
                      {item.product.name}
                    </div>
                    <div className="cart-item-category">
                      {{
                        electronics: 'Điện tử',
                        fashion: 'Thời trang',
                        home: 'Gia dụng',
                        sports: 'Thể thao',
                        books: 'Sách',
                        beauty: 'Làm đẹp',
                      }[item.product.category] || item.product.category}
                    </div>
                    <div className="cart-item-price">{formatPrice(item.product.price)}</div>
                  </div>

                  {/* Actions */}
                  <div className="cart-item-actions">
                    {/* Quantity control */}
                    <div className="qty-control">
                      <button
                        className="qty-btn"
                        onClick={() =>
                          updateQuantity(item.product.id, item.quantity - 1)
                        }
                      >
                        −
                      </button>
                      <span className="qty-value">{item.quantity}</span>
                      <button
                        className="qty-btn"
                        onClick={() =>
                          updateQuantity(item.product.id, item.quantity + 1)
                        }
                      >
                        +
                      </button>
                    </div>

                    {/* Subtotal */}
                    <div className="cart-item-subtotal">
                      Tạm tính: <strong>{formatPrice(item.product.price * item.quantity)}</strong>
                    </div>

                    {/* Remove */}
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
              <input className="coupon-input" placeholder="Nhập mã giảm giá" />
              <button className="coupon-btn">Áp dụng</button>
            </div>

            <div className="summary-line">
              <span>Tạm tính ({totalItems} sản phẩm)</span>
              <span>{formatPrice(totalPrice)}</span>
            </div>

            {savings > 0 && (
              <div className="summary-line">
                <span>Tiết kiệm được</span>
                <span style={{ color: 'var(--success)' }}>-{formatPrice(savings)}</span>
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

            {totalPrice < 500000 && (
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
                💡 Thêm {formatPrice(500000 - totalPrice)} để được miễn phí vận chuyển!
              </div>
            )}

            <hr className="summary-divider" />

            <div className="summary-total">
              <span>Tổng cộng</span>
              <span>{formatPrice(finalTotal)}</span>
            </div>

            {savings > 0 && (
              <div className="summary-savings">
                🎉 Bạn đang tiết kiệm {formatPrice(savings)} cho đơn hàng này!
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
