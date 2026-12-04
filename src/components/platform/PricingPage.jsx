import React from 'react';
import { Check, Minus } from 'lucide-react';
import { useWedding } from '../../context/WeddingContext';
import PlatformNavbar from './PlatformNavbar';

const COMPARISON_ROWS = [
  { label: 'Số lượng ảnh cưới tải lên', free: '10 ảnh', basic: '50 ảnh', pro: '100+ ảnh CDN' },
  { label: 'Mẫu Sắc Cưới Be & Cổ điển', free: true, basic: true, pro: true },
  { label: 'Mẫu 3D WebGL2 & Vườn Hoa 3D', free: false, basic: 'Cơ bản', pro: 'Đầy đủ 3D' },
  { label: 'Xóa watermark bản quyền', free: false, basic: true, pro: true },
  { label: 'Tải nhạc MP3 cá nhân hóa', free: false, basic: true, pro: true },
  { label: 'Hộp mừng cưới VietQR (2 họ)', free: true, basic: true, pro: true },
  { label: 'Gửi Email xác nhận RSVP tự động', free: false, basic: false, pro: true },
  { label: 'Xuất danh sách RSVP Excel/CSV', free: false, basic: true, pro: true },
  { label: 'Thời gian lưu trữ thiệp', free: '6 tháng', basic: '2 năm', pro: '5 năm' },
];

export default function PricingPage() {
  const { platformTheme, openCreatorWithTemplate } = useWedding();
  const isDark = platformTheme === 'dark';

  const bgPage = isDark ? '#0b0a0e' : '#faf8f9';
  const cardBg = isDark ? '#151219' : '#ffffff';
  const textMain = isDark ? '#f8f4f6' : '#1b1517';
  const textMuted = isDark ? '#b4a8ae' : '#665a5e';
  const borderCol = isDark ? 'rgba(255,255,255,0.09)' : 'rgba(24,20,22,0.08)';

  const renderCell = (val) => {
    if (val === true) return <Check size={17} style={{ color: '#e84c61', margin: '0 auto' }} />;
    if (val === false) return <Minus size={16} style={{ color: textMuted, opacity: 0.45, margin: '0 auto' }} />;
    return <span style={{ fontWeight: 600, fontSize: '0.84rem' }}>{val}</span>;
  };

  return (
    <div style={{ minHeight: '100vh', background: bgPage, color: textMain }}>
      <PlatformNavbar />

      <div style={{ maxWidth: 1120, margin: '0 auto', padding: '44px 20px 88px' }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <span
            style={{
              display: 'inline-block',
              padding: '5px 14px',
              borderRadius: 999,
              background: '#fdecee',
              color: '#e84c61',
              fontSize: '0.78rem',
              fontWeight: 700,
              marginBottom: 14,
            }}
          >
            Ưu đãi ra mắt giảm tới 46% · Trải nghiệm miễn phí
          </span>
          <h1 style={{ fontSize: 'clamp(1.9rem, 3.8vw, 2.8rem)', fontWeight: 700 }}>
            Chọn Gói{' '}
            <span className="font-script" style={{ color: '#e84c61', fontSize: '1.3em' }}>
              Dịch Vụ
            </span>{' '}
            Phù Hợp
          </h1>
        </div>

        {/* Pricing Tiers */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20, marginBottom: 56 }}>
          {[
            { name: 'Miễn Phí', price: '0đ', oldPrice: '', badge: '', tpl: 'sac-cuoi-be', highlight: false, desc: 'Phù hợp tạo thử nghiệm và tiệc gia đình nhỏ.' },
            { name: 'Basic', price: '169.000đ', oldPrice: '299.000đ', badge: 'Lựa chọn phổ biến', tpl: 'loi-hen-uoc', highlight: true, desc: 'Đầy đủ mẫu đẹp, VietQR, nhạc MP3 riêng và xuất RSVP.' },
            { name: 'Premium 3D', price: '269.000đ', oldPrice: '499.000đ', badge: 'Gói tốt nhất', tpl: 'minh-anh-quoc-bao', highlight: false, desc: 'Trải nghiệm 3D WebGL2 toàn diện + gửi Email xác nhận tự động.' },
          ].map((t) => (
            <div
              key={t.name}
              style={{
                background: cardBg,
                border: t.highlight ? '2px solid #e84c61' : `1px solid ${borderCol}`,
                borderRadius: 24,
                padding: 28,
                position: 'relative',
              }}
            >
              {t.badge && (
                <span style={{ position: 'absolute', top: -12, right: 20, padding: '4px 12px', borderRadius: 999, background: '#e84c61', color: '#fff', fontSize: '0.72rem', fontWeight: 700 }}>
                  {t.badge}
                </span>
              )}
              <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>{t.name}</h2>
              <p style={{ fontSize: '0.84rem', color: textMuted, marginTop: 4 }}>{t.desc}</p>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, margin: '14px 0 22px' }}>
                <span style={{ fontSize: '2.1rem', fontWeight: 800, color: '#e84c61' }}>{t.price}</span>
                {t.oldPrice && <span style={{ textDecoration: 'line-through', color: textMuted }}>{t.oldPrice}</span>}
              </div>
              <button
                type="button"
                onClick={() => openCreatorWithTemplate(t.tpl)}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: 999,
                  border: t.highlight ? 'none' : `1px solid ${borderCol}`,
                  background: t.highlight ? '#e84c61' : 'transparent',
                  color: t.highlight ? '#fff' : textMain,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Tạo thiệp ngay
              </button>
            </div>
          ))}
        </div>

        {/* Feature Comparison Matrix */}
        <div style={{ background: cardBg, border: `1px solid ${borderCol}`, borderRadius: 24, overflow: 'hidden' }}>
          <div style={{ padding: '20px 24px', borderBottom: `1px solid ${borderCol}` }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Bảng So Sánh Các Gói Dịch Vụ</h2>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${borderCol}`, textAlign: 'center', fontSize: '0.88rem' }}>
                  <th style={{ padding: '14px 20px', textAlign: 'left' }}>Tính năng</th>
                  <th style={{ padding: '14px 16px' }}>Miễn Phí</th>
                  <th style={{ padding: '14px 16px', color: '#e84c61' }}>Basic</th>
                  <th style={{ padding: '14px 16px' }}>Premium 3D</th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON_ROWS.map((r) => (
                  <tr key={r.label} style={{ borderBottom: `1px solid ${borderCol}`, fontSize: '0.86rem' }}>
                    <td style={{ padding: '13px 20px', color: textMain }}>{r.label}</td>
                    <td style={{ padding: '13px 16px', textAlign: 'center' }}>{renderCell(r.free)}</td>
                    <td style={{ padding: '13px 16px', textAlign: 'center' }}>{renderCell(r.basic)}</td>
                    <td style={{ padding: '13px 16px', textAlign: 'center' }}>{renderCell(r.pro)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
