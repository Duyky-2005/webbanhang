// ==========================================
// CHECKOUT PAGE COMPONENT
// Trang đặt hàng và chọn phương thức thanh toán
// ==========================================

import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../utils/helpers';
import { api } from '../services/api';
import type { PaymentMethod, ShippingInfo } from '../types';
import '../styles/checkout.css';

interface CheckoutPageProps {
  onNavigate: (page: string) => void;
  onViewOrders?: () => void;
}

const paymentMethods = [
  {
    id: 'cod' as PaymentMethod,
    name: 'Thanh toán khi nhận hàng (COD)',
    desc: 'Trả tiền mặt khi nhận hàng',
    icon: '💵',
    logo: null,
    logoColor: null,
  },
  {
    id: 'banking' as PaymentMethod,
    name: 'Chuyển khoản ngân hàng',
    desc: 'VCB, TCB, MB, BIDV, Agribank...',
    icon: '🏦',
    logo: 'BANK',
    logoColor: '#1565C0',
  },
  {
    id: 'momo' as PaymentMethod,
    name: 'Ví MoMo',
    desc: 'Thanh toán qua ví điện tử MoMo',
    icon: '💜',
    logo: 'MoMo',
    logoColor: '#A50064',
  },
  {
    id: 'vnpay' as PaymentMethod,
    name: 'VNPay',
    desc: 'Cổng thanh toán VNPay, hỗ trợ thẻ ATM/VISA',
    icon: '🔵',
    logo: 'VNPay',
    logoColor: '#0064A0',
  },
  {
    id: 'zalopay' as PaymentMethod,
    name: 'ZaloPay',
    desc: 'Thanh toán qua ví ZaloPay',
    icon: '💙',
    logo: 'Zalo',
    logoColor: '#0068FF',
  },
];

const CheckoutPage: React.FC<CheckoutPageProps> = ({ onNavigate, onViewOrders }) => {
  const {
    state,
    totalPrice,
    totalItems,
    couponCode,
    discountAmount,
    shippingFee,
    finalTotal,
    clearCart,
  } = useCart();
  const { user } = useAuth();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [showSuccess, setShowSuccess] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [errors, setErrors] = useState<Partial<ShippingInfo>>({});
  const [note, setNote] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [form, setForm] = useState<ShippingInfo>({
    fullName: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    district: '',
  });

  // Tự động điền thông tin từ tài khoản đang đăng nhập
  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        fullName: prev.fullName || user.fullName || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
        address: prev.address || user.address || '',
      }));
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrorMessage('');
    if (errors[name as keyof ShippingInfo]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = (): boolean => {
    const newErrors: Partial<ShippingInfo> = {};
    if (!form.fullName.trim()) newErrors.fullName = 'Vui lòng nhập họ tên';
    if (!form.phone.trim() || !/^(0[3-9])\d{8}$/.test(form.phone))
      newErrors.phone = 'Số điện thoại không hợp lệ (10 chữ số)';
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email))
      newErrors.email = 'Email không hợp lệ';
    if (!form.address.trim()) newErrors.address = 'Vui lòng nhập địa chỉ';
    if (!form.city) newErrors.city = 'Vui lòng chọn tỉnh/thành phố';
    if (!form.district.trim()) newErrors.district = 'Vui lòng nhập quận/huyện';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePlaceOrder = async () => {
    if (!validate()) return;
    if (state.items.length === 0) {
      setErrorMessage('Giỏ hàng của bạn đang trống!');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const order = await api.createOrder({
        fullName: form.fullName,
        phone: form.phone,
        email: form.email,
        address: form.address,
        city: form.city,
        district: form.district,
        paymentMethod,
        couponCode: couponCode || undefined,
        note: note.trim() || undefined,
        items: state.items.map((item) => ({
          productId: item.product.id,
          productName: item.product.name,
          productImage: item.product.image,
          price: item.product.price,
          quantity: item.quantity,
        })),
      });

      setOrderId(order.id);
      setShowSuccess(true);
      clearCart();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Không thể tạo đơn hàng, vui lòng thử lại';
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const cities = [
    'TP. Hồ Chí Minh', 'Hà Nội', 'Đà Nẵng', 'Cần Thơ', 'Hải Phòng',
    'Bình Dương', 'Đồng Nai', 'An Giang', 'Bà Rịa - Vũng Tàu',
    'Bạc Liêu', 'Bắc Giang', 'Bắc Kạn', 'Bắc Ninh', 'Bến Tre',
    'Bình Định', 'Bình Phước', 'Bình Thuận', 'Cà Mau', 'Cao Bằng',
    'Đắk Lắk', 'Đắk Nông', 'Điện Biên', 'Đồng Tháp', 'Gia Lai',
    'Hà Giang', 'Hà Nam', 'Hà Tĩnh', 'Hải Dương', 'Hậu Giang',
    'Hòa Bình', 'Hưng Yên', 'Khánh Hòa', 'Kiên Giang', 'Kon Tum',
    'Lai Châu', 'Lâm Đồng', 'Lạng Sơn', 'Lào Cai', 'Long An',
    'Nam Định', 'Nghệ An', 'Ninh Bình', 'Ninh Thuận', 'Phú Thọ',
    'Phú Yên', 'Quảng Bình', 'Quảng Nam', 'Quảng Ngãi', 'Quảng Ninh',
    'Quảng Trị', 'Sóc Trăng', 'Sơn La', 'Tây Ninh', 'Thái Bình',
    'Thái Nguyên', 'Thanh Hóa', 'Thừa Thiên Huế', 'Tiền Giang',
    'Trà Vinh', 'Tuyên Quang', 'Vĩnh Long', 'Vĩnh Phúc', 'Yên Bái',
  ];

  if (state.items.length === 0 && !showSuccess) {
    return (
      <div className="checkout-page">
        <div className="container">
          <div className="empty-state">
            <div className="icon">🧾</div>
            <h3>Chưa có sản phẩm để thanh toán</h3>
            <p>Hãy thêm sản phẩm vào giỏ hàng trước khi tiến hành thanh toán.</p>
            <button
              className="btn btn-primary btn-lg"
              style={{ marginTop: '1.25rem' }}
              onClick={() => onNavigate('home')}
            >
              🛍️ Quay lại mua sắm
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="container">
        <h1 className="checkout-page-title">🧾 Thanh toán</h1>

        {/* Steps indicator */}
        <div className="checkout-steps">
          <div className="step-item done">
            <div className="step-number">✓</div>
            <span className="step-label">Giỏ hàng</span>
          </div>
          <div className="step-line"></div>
          <div className="step-item active">
            <div className="step-number">2</div>
            <span className="step-label">Thanh toán</span>
          </div>
          <div className="step-line"></div>
          <div className="step-item">
            <div className="step-number">3</div>
            <span className="step-label">Xác nhận</span>
          </div>
        </div>

        <div className="checkout-layout">
          {/* Left - Form */}
          <div>
            <div className="checkout-section">
              <h3 className="checkout-section-title">📍 Thông tin giao hàng</h3>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Họ và tên *</label>
                  <input
                    className="form-input"
                    name="fullName"
                    placeholder="Nguyễn Văn A"
                    value={form.fullName}
                    onChange={handleChange}
                    style={{ borderColor: errors.fullName ? 'var(--danger)' : '' }}
                  />
                  {errors.fullName && (
                    <span style={{ color: 'var(--danger)', fontSize: '0.78rem' }}>
                      {errors.fullName}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Số điện thoại *</label>
                  <input
                    className="form-input"
                    name="phone"
                    placeholder="0901234567"
                    value={form.phone}
                    onChange={handleChange}
                    style={{ borderColor: errors.phone ? 'var(--danger)' : '' }}
                  />
                  {errors.phone && (
                    <span style={{ color: 'var(--danger)', fontSize: '0.78rem' }}>
                      {errors.phone}
                    </span>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Email *</label>
                <input
                  className="form-input"
                  name="email"
                  type="email"
                  placeholder="example@gmail.com"
                  value={form.email}
                  onChange={handleChange}
                  style={{ borderColor: errors.email ? 'var(--danger)' : '' }}
                />
                {errors.email && (
                  <span style={{ color: 'var(--danger)', fontSize: '0.78rem' }}>
                    {errors.email}
                  </span>
                )}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Tỉnh/Thành phố *</label>
                  <select
                    className="form-select"
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    style={{ borderColor: errors.city ? 'var(--danger)' : '' }}
                  >
                    <option value="">-- Chọn tỉnh/thành --</option>
                    {cities.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  {errors.city && (
                    <span style={{ color: 'var(--danger)', fontSize: '0.78rem' }}>
                      {errors.city}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Quận/Huyện *</label>
                  <input
                    className="form-input"
                    name="district"
                    placeholder="Quận 1"
                    value={form.district}
                    onChange={handleChange}
                    style={{ borderColor: errors.district ? 'var(--danger)' : '' }}
                  />
                  {errors.district && (
                    <span style={{ color: 'var(--danger)', fontSize: '0.78rem' }}>
                      {errors.district}
                    </span>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Địa chỉ cụ thể *</label>
                <input
                  className="form-input"
                  name="address"
                  placeholder="Số nhà, tên đường, phường/xã"
                  value={form.address}
                  onChange={handleChange}
                  style={{ borderColor: errors.address ? 'var(--danger)' : '' }}
                />
                {errors.address && (
                  <span style={{ color: 'var(--danger)', fontSize: '0.78rem' }}>
                    {errors.address}
                  </span>
                )}
              </div>
            </div>

            {/* Payment methods */}
            <div className="checkout-section">
              <h3 className="checkout-section-title">💳 Phương thức thanh toán</h3>
              <div className="payment-options">
                {paymentMethods.map((method) => (
                  <div
                    key={method.id}
                    className={`payment-option ${paymentMethod === method.id ? 'selected' : ''}`}
                    onClick={() => setPaymentMethod(method.id)}
                  >
                    <div className="payment-radio">
                      {paymentMethod === method.id && <div className="payment-radio-dot"></div>}
                    </div>
                    <div className="payment-icon">{method.icon}</div>
                    <div className="payment-info">
                      <div className="payment-name">{method.name}</div>
                      <div className="payment-desc">{method.desc}</div>
                    </div>
                    {method.logo && (
                      <div
                        className="payment-logo"
                        style={{ background: method.logoColor || '#333' }}
                      >
                        {method.logo}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {paymentMethod !== 'cod' && (
                <div
                  style={{
                    marginTop: '1rem',
                    padding: '1rem',
                    background: '#F8FAFC',
                    border: '1px dashed var(--primary)',
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    flexWrap: 'wrap',
                  }}
                >
                  <div
                    style={{
                      width: '76px',
                      height: '76px',
                      background: 'white',
                      border: '1px solid var(--gray-200)',
                      borderRadius: '8px',
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      color: 'var(--primary-dark)',
                      textAlign: 'center',
                      padding: '0.25rem',
                    }}
                  >
                    QR {paymentMethod.toUpperCase()}
                    <br />
                    {formatPrice(finalTotal)}
                  </div>
                  <div style={{ flex: 1, fontSize: '0.84rem', color: 'var(--gray-700)', lineHeight: 1.6 }}>
                    <div style={{ fontWeight: 700, color: 'var(--primary-dark)' }}>
                      Thông tin thanh toán trực tuyến ({paymentMethods.find((m) => m.id === paymentMethod)?.name})
                    </div>
                    <div>• Đơn vị thụ hưởng: <strong>ONLINESHOP VIETNAM</strong></div>
                    <div>• Số tiền cần thanh toán: <strong>{formatPrice(finalTotal)}</strong></div>
                    <div>• Nội dung chuyển khoản sẽ kèm mã đơn <code>#ONS-...</code> sau khi bạn nhấn Đặt hàng.</div>
                  </div>
                </div>
              )}
            </div>

            {/* Note */}
            <div className="checkout-section">
              <h3 className="checkout-section-title">📝 Ghi chú đơn hàng</h3>
              <textarea
                className="form-input"
                rows={3}
                placeholder="Ghi chú cho người bán hoặc shipper (không bắt buộc)..."
                style={{ resize: 'vertical', width: '100%' }}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
          </div>

          {/* Right - Order summary */}
          <div className="checkout-order-summary">
            <h3>📦 Đơn hàng ({totalItems} sản phẩm)</h3>

            <div className="order-item-list">
              {state.items.map((item) => (
                <div className="order-item" key={item.product.id}>
                  <div style={{ position: 'relative' }}>
                    <img
                      className="order-item-img"
                      src={item.product.image}
                      alt={item.product.name}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          'https://placehold.co/80x80/BBDEFB/1565C0?text=IMG';
                      }}
                    />
                    <div className="order-item-qty-badge">{item.quantity}</div>
                  </div>
                  <div className="order-item-info">
                    <div className="order-item-name">{item.product.name}</div>
                    <div className="order-item-price">
                      {formatPrice(item.product.price * item.quantity)}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <hr className="summary-divider" />

            <div className="summary-line">
              <span>Tạm tính</span>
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
              <span>Vận chuyển</span>
              <span>
                {shippingFee === 0 ? (
                  <span style={{ color: 'var(--success)', fontWeight: 700 }}>Miễn phí</span>
                ) : (
                  formatPrice(shippingFee)
                )}
              </span>
            </div>

            <hr className="summary-divider" />

            <div className="summary-total">
              <span>Tổng thanh toán</span>
              <span>{formatPrice(finalTotal)}</span>
            </div>

            <div
              style={{
                fontSize: '0.78rem',
                color: 'var(--gray-500)',
                textAlign: 'center',
                marginTop: '0.5rem',
              }}
            >
              💳 Phương thức:{' '}
              <strong>
                {paymentMethods.find((m) => m.id === paymentMethod)?.name}
              </strong>
            </div>

            {errorMessage && (
              <div
                style={{
                  padding: '0.75rem',
                  background: '#FEE2E2',
                  color: '#DC2626',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.85rem',
                  marginTop: '0.75rem',
                  textAlign: 'center',
                }}
              >
                ⚠️ {errorMessage}
              </div>
            )}

            <button
              className="btn-place-order"
              onClick={handlePlaceOrder}
              disabled={isSubmitting}
            >
              {isSubmitting ? '⏳ Đang xử lý đơn hàng...' : `✅ Đặt hàng ngay (${formatPrice(finalTotal)})`}
            </button>

            <button
              style={{
                width: '100%',
                marginTop: '0.75rem',
                padding: '0.75rem',
                background: 'transparent',
                border: '1.5px solid var(--gray-200)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--gray-600)',
                fontWeight: 600,
                cursor: 'pointer',
                fontSize: '0.875rem',
              }}
              onClick={() => onNavigate('cart')}
            >
              ← Quay lại giỏ hàng
            </button>
          </div>
        </div>
      </div>

      {/* Success modal */}
      {showSuccess && (
        <div className="success-modal-overlay">
          <div className="success-modal">
            <div className="success-icon">🎉</div>
            <h2>Đặt hàng thành công!</h2>
            <p>
              Cảm ơn bạn đã mua sắm tại OnlineShop. Chúng tôi sẽ xử lý đơn hàng và liên hệ
              với bạn sớm nhất.
            </p>
            <div className="order-code">
              Mã đơn hàng của bạn:
              <strong>#{orderId}</strong>
            </div>
            <div
              style={{
                fontSize: '0.82rem',
                color: 'var(--gray-500)',
                marginBottom: '1.5rem',
              }}
            >
              📧 Thông tin đơn hàng đã được lưu cho email <strong>{form.email || 'của bạn'}</strong>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {onViewOrders && (
                <button
                  className="btn btn-outline btn-lg"
                  style={{ width: '100%' }}
                  onClick={() => {
                    setShowSuccess(false);
                    onViewOrders();
                  }}
                >
                  📦 Xem đơn hàng của tôi
                </button>
              )}
              <button
                className="btn btn-primary btn-lg"
                style={{ width: '100%' }}
                onClick={() => {
                  setShowSuccess(false);
                  onNavigate('home');
                }}
              >
                🏠 Về trang chủ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CheckoutPage;
