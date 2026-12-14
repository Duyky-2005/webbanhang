// ==========================================
// FOOTER COMPONENT
// Footer của website
// ==========================================

import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer
      style={{
        background: 'var(--gray-900)',
        color: 'rgba(255,255,255,0.7)',
        padding: '3rem 0 1.5rem',
        marginTop: 'auto',
      }}
    >
      <div className="container">
        {/* Main footer grid */}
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
            <p style={{ fontSize: '0.85rem', lineHeight: 1.7, maxWidth: '240px' }}>
              Mua sắm trực tuyến chất lượng cao, giá tốt nhất thị trường. Giao hàng nhanh toàn quốc.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
              {['📘', '📷', '🐦', '▶️'].map((icon, i) => (
                <button
                  key={i}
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
                  onMouseOver={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.2)')}
                  onMouseOut={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.1)')}
                >
                  {icon}
                </button>
              ))}
            </div>
          </div>

          {/* Links */}
          {[
            {
              title: 'Về chúng tôi',
              links: ['Giới thiệu', 'Tuyển dụng', 'Liên hệ', 'Blog', 'Tin tức'],
            },
            {
              title: 'Hỗ trợ',
              links: ['Trung tâm hỗ trợ', 'Hướng dẫn mua hàng', 'Chính sách đổi trả', 'Bảo hành', 'FAQ'],
            },
            {
              title: 'Chính sách',
              links: ['Bảo mật thông tin', 'Điều khoản sử dụng', 'Chính sách vận chuyển', 'Giải quyết tranh chấp'],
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
                      href="#"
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

          {/* Contact / App */}
          <div>
            <h4 style={{ color: 'white', fontSize: '0.9rem', fontWeight: 700, marginBottom: '1rem' }}>
              Liên hệ
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.85rem' }}>
              {[
                { icon: '📞', text: '1800-xxxx (Miễn phí)' },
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

            {/* Payment icons */}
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

        {/* Bottom bar */}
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
          <p>© 2026 OnlineShop. Được xây dựng với ❤️ bằng React & TypeScript.</p>
          <p>Đồ án môn học - Công nghệ Thông tin - Đại học ...</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
