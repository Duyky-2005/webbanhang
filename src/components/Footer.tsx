// ==========================================
// FOOTER COMPONENT
// Footer của website với modal thông tin chính sách thực tế
// ==========================================

import React, { useState } from 'react';

const POLICY_DETAILS: Record<string, { title: string; content: string }> = {
  'Giới thiệu': {
    title: '🏪 Về OnlineShop',
    content:
      'OnlineShop là hệ thống thương mại điện tử đa ngành với 50+ sản phẩm chính hãng từ Điện tử, Gaming, Thời trang đến Gia dụng, Sách và Làm đẹp. Cam kết giá tốt, minh bạch và giao hàng toàn quốc.',
  },
  'Hướng dẫn mua hàng': {
    title: '🛒 Hướng dẫn mua hàng',
    content:
      '1. Chọn sản phẩm bạn thích hoặc tìm kiếm nhanh trên thanh tìm kiếm.\n2. Nhấn "Thêm vào giỏ" hoặc "Mua ngay".\n3. Nhập mã giảm giá GIAM10, SALE50K hoặc FREESHIP tại giỏ hàng.\n4. Điền địa chỉ, chọn phương thức thanh toán (COD, Chuyển khoản, MoMo, VNPay, ZaloPay) và xác nhận đặt hàng.',
  },
  'Chính sách đổi trả': {
    title: '🔄 Chính sách đổi trả 30 ngày',
    content:
      'Miễn phí đổi trả trong vòng 30 ngày kể từ ngày nhận hàng nếu sản phẩm có lỗi từ nhà sản xuất hoặc hư hỏng trong quá trình vận chuyển. Hàng hóa cần giữ nguyên tem mác và phụ kiện đi kèm.',
  },
  'Bảo hành': {
    title: '🛡️ Chính sách bảo hành chính hãng',
    content:
      'Tất cả sản phẩm điện tử, gaming và gia dụng được bảo hành chính hãng 12–24 tháng. Khách hàng có thể tra cứu trạng thái đơn hàng trực tiếp bằng mã đơn #ONS-XXXX.',
  },
  'Chính sách vận chuyển': {
    title: '🚚 Chính sách vận chuyển',
    content:
      'Giao hàng hỏa tốc 2 giờ tại nội thành TP.HCM & Hà Nội, 1–3 ngày toàn quốc. Miễn phí vận chuyển cho đơn từ 500.000₫ hoặc khi áp dụng mã FREESHIP.',
  },
  'Bảo mật thông tin': {
    title: '🔒 Bảo mật thông tin khách hàng',
    content:
      'Mật khẩu tài khoản được mã hóa một chiều BCrypt, phiên đăng nhập bảo vệ bằng JWT (HMAC-SHA256) và hỗ trợ thu hồi token ngay khi đăng xuất.',
  },
};

const Footer: React.FC = () => {
  const [modalTopic, setModalTopic] = useState<string | null>(null);

  const openTopic = (e: React.MouseEvent, topic: string) => {
    e.preventDefault();
    setModalTopic(topic);
  };

  const activeInfo = modalTopic
    ? POLICY_DETAILS[modalTopic] || {
        title: `ℹ️ ${modalTopic}`,
        content: `Thông tin chi tiết về "${modalTopic}" đang được cập nhật. Vui lòng liên hệ hotline 1800-8888 hoặc email support@onlineshop.vn để được hỗ trợ 24/7.`,
      }
    : null;

  return (
    <footer
      style={{
        background: 'var(--gray-900)',
        color: 'rgba(255,255,255,0.72)',
        padding: '3rem 0 1.5rem',
        marginTop: 'auto',
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '2rem',
            marginBottom: '2rem',
          }}
        >
          {/* Brand */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  background: 'linear-gradient(135deg, var(--primary), var(--accent))',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.1rem',
                }}
              >
                🛒
              </div>
              <span style={{ fontSize: '1.2rem', fontWeight: 800, color: 'white' }}>OnlineShop</span>
            </div>
            <p style={{ fontSize: '0.85rem', lineHeight: 1.7, maxWidth: '250px' }}>
              Mua sắm trực tuyến chất lượng cao với 50+ sản phẩm chính hãng, giá tốt và giao hàng nhanh toàn quốc.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
              {[
                { icon: '📘', label: 'Facebook' },
                { icon: '📷', label: 'Instagram' },
                { icon: '💬', label: 'Zalo OA' },
                { icon: '▶️', label: 'YouTube' },
              ].map((s) => (
                <button
                  key={s.label}
                  title={s.label}
                  onClick={(e) => openTopic(e, `Kênh ${s.label}`)}
                  style={{
                    width: '36px',
                    height: '36px',
                    background: 'rgba(255,255,255,0.1)',
                    border: 'none',
                    borderRadius: '50%',
                    color: 'white',
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'background 0.2s',
                  }}
                  onMouseOver={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.22)')}
                  onMouseOut={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.1)')}
                >
                  {s.icon}
                </button>
              ))}
            </div>
          </div>

          {/* Links */}
          {[
            {
              title: 'Về chúng tôi',
              links: ['Giới thiệu', 'Tuyển dụng', 'Liên hệ', 'Blog công nghệ'],
            },
            {
              title: 'Hỗ trợ khách hàng',
              links: ['Hướng dẫn mua hàng', 'Chính sách đổi trả', 'Bảo hành', 'Câu hỏi thường gặp'],
            },
            {
              title: 'Chính sách',
              links: ['Bảo mật thông tin', 'Điều khoản sử dụng', 'Chính sách vận chuyển', 'Thanh toán an toàn'],
            },
          ].map((col) => (
            <div key={col.title}>
              <h4
                style={{
                  color: 'white',
                  fontSize: '0.9rem',
                  fontWeight: 700,
                  marginBottom: '1rem',
                }}
              >
                {col.title}
              </h4>
              <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {col.links.map((link) => (
                  <li key={link}>
                    <a
                      href={`#${encodeURIComponent(link)}`}
                      onClick={(e) => openTopic(e, link)}
                      style={{
                        fontSize: '0.85rem',
                        color: 'rgba(255,255,255,0.65)',
                        transition: 'color 0.2s',
                      }}
                      onMouseOver={(e) => (e.currentTarget.style.color = 'white')}
                      onMouseOut={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.65)')}
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Contact */}
          <div>
            <h4 style={{ color: 'white', fontSize: '0.9rem', fontWeight: 700, marginBottom: '1rem' }}>
              Liên hệ
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.85rem' }}>
              {[
                { icon: '📞', text: '1800-8888 (Miễn phí)' },
                { icon: '✉️', text: 'support@onlineshop.vn' },
                { icon: '📍', text: 'TP. Hồ Chí Minh, Việt Nam' },
                { icon: '⏰', text: 'Hỗ trợ 7:00 - 22:00' },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span>{item.icon}</span>
                  <span>{item.text}</span>
                </div>
              ))}
            </div>

            <div style={{ marginTop: '1.25rem' }}>
              <p style={{ fontSize: '0.78rem', marginBottom: '0.5rem' }}>Chấp nhận thanh toán:</p>
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                {['COD', 'ATM', 'VISA', 'MoMo', 'ZaloPay', 'VNPay'].map((m) => (
                  <span
                    key={m}
                    style={{
                      background: 'rgba(255,255,255,0.12)',
                      padding: '0.25rem 0.5rem',
                      borderRadius: '4px',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      color: 'white',
                    }}
                  >
                    {m}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            borderTop: '1px solid rgba(255,255,255,0.1)',
            paddingTop: '1.25rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
            fontSize: '0.8rem',
          }}
        >
          <p>© 2026 OnlineShop. Hệ thống thương mại điện tử React & Spring Boot.</p>
          <p>Bảo mật JWT · Thanh toán đa phương thức</p>
        </div>
      </div>

      {/* Modal chính sách */}
      {activeInfo && (
        <div className="modal-backdrop" onClick={() => setModalTopic(null)}>
          <div
            style={{
              background: 'white',
              color: 'var(--gray-800)',
              borderRadius: 'var(--radius-lg)',
              padding: '1.75rem',
              width: '100%',
              maxWidth: '460px',
              boxShadow: 'var(--shadow-xl)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '0.75rem' }}>
              {activeInfo.title}
            </h3>
            <p style={{ fontSize: '0.9rem', lineHeight: 1.7, whiteSpace: 'pre-line', color: 'var(--gray-600)' }}>
              {activeInfo.content}
            </p>
            <button
              className="btn btn-primary btn-sm"
              style={{ marginTop: '1.25rem', width: '100%' }}
              onClick={() => setModalTopic(null)}
            >
              Đã hiểu
            </button>
          </div>
        </div>
      )}
    </footer>
  );
};

export default Footer;
