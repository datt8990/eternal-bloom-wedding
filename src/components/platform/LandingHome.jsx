import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  Clock,
  MapPin,
  Gift,
  Mail,
  QrCode,
  Heart,
  Eye,
  Wand2,
  ChevronDown,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { useWedding } from '../../context/WeddingContext';
import PlatformNavbar from './PlatformNavbar';
import { DEFAULT_WEDDINGS, TEMPLATE_CATEGORIES } from '../../config/weddings';

const ROTATING_OCCASIONS = ['đám cưới 3D', 'lễ đính hôn', 'báo hỷ', 'ngày trọng đại'];

const FAQS = [
  {
    q: 'Khách mời mở link thiệp có cần đăng nhập hoặc cài app không?',
    a: 'Hoàn toàn không. Khách mời chỉ cần bấm vào đường link riêng bạn gửi qua Zalo, Messenger hoặc quét mã QR là xem được ngay lời mời đích danh kèm phong thư 3D, bản đồ Google Maps và lịch cưới.',
  },
  {
    q: 'Tôi có thể tự đổi ảnh, nhạc MP3, vị trí Google Maps và xuất link từng người không?',
    a: 'Có. Bạn có thể chọn bất kỳ mẫu nào để tự nhập tên cô dâu chú rể, ngày giờ, tải ảnh cưới hoặc nhạc riêng, xuất link riêng cho Bạn A, Bạn B, Bạn C và gắn mã VietQR mừng cưới.',
  },
  {
    q: 'Bản thiệp tôi tạo có bị lẫn sang tài khoản hoặc kho mẫu của người khác không?',
    a: 'Không. Mỗi tài khoản quản lý danh sách thiệp và file nhạc tải lên trong không gian riêng biệt, hoàn toàn tách rời với Kho mẫu chung của hệ thống.',
  },
  {
    q: 'Thiệp cưới 3D mở trên điện thoại và máy tính có mượt không?',
    a: 'Hệ thống WebGL2 tự động tối ưu hiển thị toàn màn hình máy tính lẫn khung di động mượt mà, tương thích tốt mọi trình duyệt hiện đại.',
  },
];

export default function LandingHome() {
  const { navigateTo, platformTheme, openCreatorWithTemplate } = useWedding();
  const [wordIdx, setWordIdx] = useState(0);
  const [filterCat, setFilterCat] = useState('Tất cả');
  const [openFaq, setOpenFaq] = useState(0);

  const isDark = platformTheme === 'dark';

  useEffect(() => {
    const id = setInterval(() => setWordIdx((i) => (i + 1) % ROTATING_OCCASIONS.length), 2400);
    return () => clearInterval(id);
  }, []);

  const bgPage = isDark ? '#0b0a0e' : '#faf8f9';
  const cardBg = isDark ? '#151219' : '#ffffff';
  const textMain = isDark ? '#f8f4f6' : '#1b1517';
  const textMuted = isDark ? '#b4a8ae' : '#665a5e';
  const borderCol = isDark ? 'rgba(255,255,255,0.09)' : 'rgba(24,20,22,0.08)';

  const templates = Object.values(DEFAULT_WEDDINGS);
  const categories = TEMPLATE_CATEGORIES;
  const filteredTemplates =
    filterCat === 'Tất cả' ? templates : templates.filter((t) => t.category === filterCat);

  return (
    <div style={{ minHeight: '100vh', background: bgPage, color: textMain, transition: 'background 0.3s ease' }}>
      <PlatformNavbar />

      {/* 1. HERO SECTION (ZenLove-Inspired Asymmetric Editorial + Live Template Collage) */}
      <section
        style={{
          maxWidth: 1180,
          margin: '0 auto',
          padding: 'clamp(40px, 6vw, 76px) 20px 56px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))',
          gap: 'clamp(26px, 4vw, 44px)',
          alignItems: 'center',
        }}
      >
        <div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 14px',
              borderRadius: 999,
              background: isDark ? 'rgba(232,76,97,0.14)' : '#fdecee',
              color: '#e84c61',
              fontSize: '0.78rem',
              fontWeight: 600,
              marginBottom: 18,
            }}
          >
            <span>Nền tảng Thiệp Cưới 3D &amp; E-Invite Thế Hệ Mới</span>
          </div>

          <h1
            style={{
              fontSize: 'clamp(2.25rem, 4.6vw, 3.6rem)',
              fontWeight: 700,
              lineHeight: 1.15,
              letterSpacing: '-0.02em',
              marginBottom: 18,
            }}
          >
            Đổi mới cách gửi lời mời{' '}
            <span
              className="font-script"
              style={{
                color: '#e84c61',
                fontSize: '1.15em',
                fontWeight: 700,
                display: 'inline-block',
              }}
            >
              {ROTATING_OCCASIONS[wordIdx]}
            </span>{' '}
            cùng <span style={{ color: '#e84c61' }}>EternalLove.</span>
          </h1>

          <p style={{ fontSize: '1.02rem', color: textMuted, lineHeight: 1.7, maxWidth: 520, marginBottom: 14 }}>
            Giải pháp tạo thiệp cưới tương tác 3D &amp; thiệp giấy mỹ thuật online qua từng đường link Zalo riêng biệt — tích hợp
            Google Maps, đồng hồ đếm ngược, VietQR mừng cưới và xuất URL cá nhân hóa cho từng khách mời.
          </p>

          <p style={{ fontSize: '0.88rem', fontWeight: 500, color: textMain, marginBottom: 26 }}>
            Tạo miễn phí · Mẫu đa dạng từ Be tối giản đến 3D WebGL2 · Đẹp mới thanh toán
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <button
              type="button"
              onClick={() => openCreatorWithTemplate('minh-anh-quoc-bao')}
              style={{
                padding: '14px 30px',
                borderRadius: 999,
                border: 'none',
                background: 'linear-gradient(135deg, #f25e74, #dc3b54)',
                color: '#fff',
                fontSize: '0.94rem',
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: '0 10px 26px rgba(232, 76, 97, 0.34)',
              }}
            >
              Tạo thiệp ngay
            </button>

            <button
              type="button"
              onClick={() => navigateTo('templates')}
              style={{
                padding: '14px 26px',
                borderRadius: 999,
                border: `1px solid ${borderCol}`,
                background: cardBg,
                color: textMain,
                fontSize: '0.94rem',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                cursor: 'pointer',
                boxShadow: '0 6px 18px rgba(0,0,0,0.05)',
              }}
            >
              <span>Xem kho mẫu thực tế</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>

        {/* Right: Staggered Interactive Card Collage */}
        <div
          className="landing-hero-collage"
          style={{
            position: 'relative',
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: 'clamp(8px, 2vw, 14px)',
            transform: 'perspective(1100px) rotateY(-4deg)',
          }}
        >
          {templates.slice(0, 4).map((tpl, idx) => (
            <button
              key={tpl.slug}
              type="button"
              onClick={() => navigateTo('invite', { slug: tpl.slug, preview: true })}
              style={{
                display: 'block',
                width: '100%',
                minWidth: 0,
                padding: 0,
                border: `1px solid ${borderCol}`,
                borderRadius: 18,
                overflow: 'hidden',
                background: cardBg,
                cursor: 'pointer',
                textAlign: 'left',
                transform: idx % 2 === 1 ? 'translateY(18px)' : 'translateY(0)',
                boxShadow: isDark ? '0 20px 44px rgba(0,0,0,0.45)' : '0 18px 40px rgba(30, 18, 22, 0.1)',
                transition: 'transform 0.3s ease',
              }}
            >
              <div style={{ position: 'relative', aspectRatio: '3 / 4' }}>
                <img src={tpl.heroPhoto} alt={tpl.templateName} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%', display: 'block' }} />
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(180deg, transparent 42%, rgba(18, 8, 12, 0.86) 100%)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    padding: 12,
                  }}
                >
                  <span
                    style={{
                      alignSelf: 'flex-start',
                      padding: '4px 10px',
                      borderRadius: 999,
                      background: tpl.tier === 'Miễn phí' ? '#10b981' : '#e84c61',
                      color: '#fff',
                      fontSize: '0.68rem',
                      fontWeight: 600,
                    }}
                  >
                    {tpl.category || 'Cinematic 3D'}
                  </span>
                  <div>
                    <div className="font-script" style={{ color: '#ffd9df', fontSize: '1.15rem', lineHeight: 1.1 }}>
                      {tpl.couple?.bride} &amp; {tpl.couple?.groom}
                    </div>
                    <div style={{ color: '#fff', fontSize: '0.75rem', fontWeight: 500, marginTop: 3 }}>
                      {(tpl.templateName || `${tpl.couple?.bride} & ${tpl.couple?.groom}`).split('—')[0]}
                    </div>
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 2. PAIN POINTS (100+ KHÁCH MỜI) */}
      <section style={{ maxWidth: 1180, margin: '0 auto', padding: '56px 20px' }}>
        <div style={{ textAlign: 'center', marginBottom: 38 }}>
          <h2 style={{ fontSize: 'clamp(1.6rem, 3.2vw, 2.3rem)', fontWeight: 700, lineHeight: 1.25 }}>
            BẠN ĐANG CÓ KẾ HOẠCH MỜI TIỆC{' '}
            <span className="font-script" style={{ color: '#e84c61', fontSize: '1.4em' }}>
              100+
            </span>{' '}
            KHÁCH MỜI?
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>
          {[
            {
              icon: Clock,
              title: 'Mất nhiều thời gian & chi phí',
              desc: 'Không còn cảnh chờ đợi in ấn, viết tay hàng trăm phong bì hay tốn chi phí gửi bưu điện đi tỉnh xa.',
            },
            {
              icon: MapPin,
              title: 'Khách khó tìm đường tới sảnh',
              desc: 'Thiệp giấy không thể bấm chỉ đường trực tiếp. Thiệp online ghim chính xác vị trí sảnh tiệc trên Google Maps.',
            },
            {
              icon: UsersIconPlaceholder,
              title: 'Không biết số lượng khách đi ăn',
              desc: 'Thu thập xác nhận tham dự (RSVP), số người đi cùng và ghi chú thực đơn chay/dị ứng để đặt bàn chuẩn xác.',
            },
          ].map((p, idx) => {
            const Icon = p.icon;
            return (
              <div
                key={idx}
                style={{
                  background: cardBg,
                  border: `1px solid ${borderCol}`,
                  borderRadius: 22,
                  padding: 28,
                  boxShadow: isDark ? 'none' : '0 10px 30px rgba(0,0,0,0.03)',
                }}
              >
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 14,
                    background: isDark ? 'rgba(232,76,97,0.16)' : '#fdecee',
                    color: '#e84c61',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 16,
                  }}
                >
                  <Icon size={22} />
                </div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 8 }}>{p.title}</h3>
                <p style={{ fontSize: '0.9rem', color: textMuted, lineHeight: 1.6 }}>{p.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. CORE FEATURES PILLARS */}
      <section style={{ maxWidth: 1180, margin: '0 auto', padding: '56px 20px' }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <h2 style={{ fontSize: 'clamp(1.6rem, 3.2vw, 2.3rem)', fontWeight: 700 }}>
            TỰ TẠO THIỆP ONLINE VỚI TRẢI NGHIỆM{' '}
            <span className="font-script" style={{ color: '#e84c61', fontSize: '1.35em' }}>
              Độc Bản
            </span>
          </h2>
          <p style={{ color: textMuted, marginTop: 8 }}>
            Kết hợp sự tinh tế của thiệp giấy thủ công cùng hiệu ứng mở phong thư 3D và tiện ích cưới thông minh.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 18 }}>
          {[
            { icon: Wand2, title: 'Mở Phong Thư 3D Dấu Sáp', desc: 'Chạm vỡ con dấu sáp khắc tên viết tắt hai bạn, lướt vào khu vườn cưới 3D.' },
            { icon: Gift, title: 'VietQR & Hộp Quà Mừng Cưới', desc: 'Hiển thị QR ngân hàng Nhà Trai / Nhà Gái và hộp quà chúc phúc trực tuyến.' },
            { icon: Mail, title: 'Xác Nhận RSVP & Gửi Email', desc: 'Thống kê danh sách khách mời tự động và gửi thư xác nhận kèm mã RSVP.' },
            { icon: QrCode, title: 'Xuất Link & Mã QR Gửi Zalo', desc: 'Nhân bản nhanh cho từng khách, xuất mã QR sắc nét in lên thiệp giấy.' },
          ].map((f, idx) => {
            const Icon = f.icon;
            return (
              <div
                key={idx}
                style={{
                  background: cardBg,
                  border: `1px solid ${borderCol}`,
                  borderRadius: 20,
                  padding: 24,
                }}
              >
                <Icon size={24} style={{ color: '#e84c61', marginBottom: 14 }} />
                <h3 style={{ fontSize: '1.02rem', fontWeight: 700, marginBottom: 6 }}>{f.title}</h3>
                <p style={{ fontSize: '0.86rem', color: textMuted, lineHeight: 1.55 }}>{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. TEMPLATE SHOWCASE CATALOG */}
      <section style={{ maxWidth: 1180, margin: '0 auto', padding: '56px 20px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, marginBottom: 28 }}>
          <div>
            <h2 style={{ fontSize: 'clamp(1.6rem, 3.2vw, 2.25rem)', fontWeight: 700 }}>
              CHỌN MẪU &amp; TRẢI NGHIỆM THỰC TẾ
            </h2>
            <p style={{ color: textMuted, marginTop: 4 }}>
              Bấm vào từng mẫu để mở thử trên khung điện thoại hoặc toàn màn hình 3D.
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {categories.map((cat) => {
              const active = filterCat === cat;
              const count = cat === 'Tất cả' ? templates.length : templates.filter((t) => t.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCat(cat)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: 999,
                    border: active ? '1px solid #e84c61' : `1px solid ${borderCol}`,
                    background: active ? '#e84c61' : cardBg,
                    color: active ? '#fff' : textMain,
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 255px), 1fr))', gap: 22 }}>
          {filteredTemplates.map((tpl) => (
            <div
              key={tpl.slug}
              style={{
                background: cardBg,
                border: `1px solid ${borderCol}`,
                borderRadius: 22,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: isDark ? 'none' : '0 12px 32px rgba(24,16,20,0.06)',
              }}
            >
              <div style={{ position: 'relative', aspectRatio: '4 / 5', overflow: 'hidden' }}>
                <img src={tpl.heroPhoto} alt={tpl.templateName} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%', display: 'block' }} />
                <div style={{ position: 'absolute', top: 12, left: 12, right: 12, display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ padding: '4px 10px', borderRadius: 999, background: 'rgba(18,12,15,0.72)', backdropFilter: 'blur(6px)', color: '#fff', fontSize: '0.7rem', fontWeight: 600 }}>
                    {tpl.category || 'Cinematic 3D'}
                  </span>
                  <span style={{ padding: '4px 10px', borderRadius: 999, background: tpl.tier === 'Miễn phí' ? '#10b981' : '#e84c61', color: '#fff', fontSize: '0.7rem', fontWeight: 600 }}>
                    {tpl.tier || 'Premium'}
                  </span>
                </div>
              </div>

              <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>
                  {tpl.templateName || `${tpl.couple?.bride} & ${tpl.couple?.groom}`}
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: '0.76rem', color: textMuted }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Eye size={13} /> {tpl.stats?.views || 600}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Heart size={13} /> {tpl.stats?.likes || 120}
                  </span>
                  <span>{tpl.stats?.uses || 45} lượt dùng</span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 'auto', paddingTop: 6 }}>
                  <button
                    type="button"
                    onClick={() => navigateTo('invite', { slug: tpl.slug, preview: true })}
                    style={{
                      padding: '9px 10px',
                      borderRadius: 12,
                      border: `1px solid ${borderCol}`,
                      background: 'transparent',
                      color: textMain,
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Xem thực tế
                  </button>
                  <button
                    type="button"
                    onClick={() => openCreatorWithTemplate(tpl.slug)}
                    style={{
                      padding: '9px 10px',
                      borderRadius: 12,
                      border: 'none',
                      background: '#e84c61',
                      color: '#fff',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Dùng mẫu này
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. 3-STEP PROCESS */}
      <section id="guide-section" style={{ maxWidth: 1180, margin: '0 auto', padding: '56px 20px' }}>
        <div
          style={{
            background: cardBg,
            border: `1px solid ${borderCol}`,
            borderRadius: 28,
            padding: 'clamp(26px, 4vw, 48px)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
            gap: 36,
            alignItems: 'center',
          }}
        >
          <div>
            <h2 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', fontWeight: 700, marginBottom: 24 }}>
              Tạo thiệp cưới online trong{' '}
              <span className="font-script" style={{ color: '#e84c61', fontSize: '1.35em' }}>
                5 phút
              </span>
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {[
                { step: 'Bước 1', title: 'Chọn mẫu thiệp yêu thích', desc: 'Lựa chọn từ phong cách Be tối giản Hàn Quốc, Nhung Đỏ cổ điển hoặc Vườn Hoa 3D.' },
                { step: 'Bước 2', title: 'Nhập thông tin & hình ảnh', desc: 'Điền tên cô dâu chú rể, ngày cưới (lịch âm/dương), ảnh cưới, Google Maps và VietQR.' },
                { step: 'Bước 3', title: 'Xuất link & gửi cho từng khách', desc: 'Tạo URL riêng cho Bạn A, Bạn B, Bạn C hoặc tải mã QR gửi qua Zalo, Messenger.' },
              ].map((s) => (
                <div key={s.step} style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                  <span
                    style={{
                      padding: '4px 10px',
                      borderRadius: 999,
                      background: '#fdecee',
                      color: '#e84c61',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      flexShrink: 0,
                    }}
                  >
                    {s.step}
                  </span>
                  <div>
                    <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{s.title}</h3>
                    <p style={{ fontSize: '0.88rem', color: textMuted, marginTop: 3 }}>{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              borderRadius: 22,
              overflow: 'hidden',
              border: `1px solid ${borderCol}`,
              position: 'relative',
              aspectRatio: '4 / 3',
            }}
          >
            <img src="/images/venue-pavilion.jpg" alt="Demo Experience" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(180deg, rgba(18,10,14,0.15), rgba(18,10,14,0.78))',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                padding: 24,
                color: '#fff',
              }}
            >
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#ffd9df', fontSize: '0.8rem', marginBottom: 6 }}>
                <Smartphone size={15} /> Trải nghiệm thực tế trên điện thoại &amp; PC
              </div>
              <button
                type="button"
                onClick={() => navigateTo('invite', { slug: 'minh-anh-quoc-bao', preview: true })}
                style={{
                  alignSelf: 'flex-start',
                  padding: '10px 20px',
                  borderRadius: 999,
                  border: 'none',
                  background: '#fff',
                  color: '#1b1517',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Mở thử mẫu Eternal Bloom 3D →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 6. PRICING SUMMARY */}
      <section style={{ maxWidth: 1180, margin: '0 auto', padding: '56px 20px' }}>
        <div style={{ textAlign: 'center', marginBottom: 38 }}>
          <h2 style={{ fontSize: 'clamp(1.6rem, 3.2vw, 2.25rem)', fontWeight: 700 }}>
            Bảng Giá{' '}
            <span className="font-script" style={{ color: '#e84c61', fontSize: '1.35em' }}>
              Dịch Vụ
            </span>
          </h2>
          <p style={{ color: textMuted, marginTop: 6 }}>Tạo thử miễn phí — Chỉ thanh toán khi bạn thực sự ưng ý</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 255px), 1fr))', gap: 20 }}>
          {[
            {
              name: 'Gói Miễn Phí',
              price: '0đ',
              oldPrice: '',
              badge: '',
              features: ['1 mẫu thiệp Be tối giản', 'Tối đa 10 ảnh cưới', 'Xuất link riêng Bạn A, B, C', 'Chỉ đường Google Maps', 'Sổ lưu bút lời chúc'],
              highlight: false,
            },
            {
              name: 'Gói Basic',
              price: '169.000đ',
              oldPrice: '299.000đ',
              badge: 'Phổ biến nhất',
              features: ['Mở khóa toàn bộ 18 mẫu thiết kế', 'Tải tối đa 50 ảnh & nhạc MP3 riêng', 'Tích hợp VietQR Mừng Cưới', 'Xóa watermark bản quyền', 'Xuất link hàng loạt kèm mã QR'],
              highlight: true,
            },
            {
              name: 'Gói Premium 3D',
              price: '269.000đ',
              oldPrice: '499.000đ',
              badge: 'Full WebGL2 3D',
              features: ['Full phong thư dấu sáp 3D & Độc Bản', 'Tải 100 ảnh chất lượng cao CDN', 'Không gian tài khoản quản lý riêng', 'Tùy chỉnh toàn bộ màu sắc & lịch trình', 'Hỗ trợ tên miền riêng & lưu trữ 5 năm'],
              highlight: false,
            },
          ].map((tier) => (
            <div
              key={tier.name}
              style={{
                background: cardBg,
                border: tier.highlight ? '2px solid #e84c61' : `1px solid ${borderCol}`,
                borderRadius: 24,
                padding: 28,
                display: 'flex',
                flexDirection: 'column',
                position: 'relative',
              }}
            >
              {tier.badge && (
                <span
                  style={{
                    position: 'absolute',
                    top: -12,
                    right: 20,
                    padding: '4px 12px',
                    borderRadius: 999,
                    background: '#e84c61',
                    color: '#fff',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                  }}
                >
                  {tier.badge}
                </span>
              )}
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>{tier.name}</h3>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, margin: '10px 0 18px' }}>
                <span style={{ fontSize: '2rem', fontWeight: 800, color: '#e84c61' }}>{tier.price}</span>
                {tier.oldPrice && (
                  <span style={{ fontSize: '0.9rem', color: textMuted, textDecoration: 'line-through' }}>
                    {tier.oldPrice}
                  </span>
                )}
              </div>

              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24, flex: 1 }}>
                {tier.features.map((feat) => (
                  <li key={feat} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem', color: textMuted }}>
                    <Check size={15} style={{ color: '#e84c61', flexShrink: 0 }} />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => openCreatorWithTemplate('minh-anh-quoc-bao')}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: 999,
                  border: tier.highlight ? 'none' : `1px solid ${borderCol}`,
                  background: tier.highlight ? '#e84c61' : 'transparent',
                  color: tier.highlight ? '#fff' : textMain,
                  fontSize: '0.88rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Bắt đầu với gói này
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 7. FAQ ACCORDION */}
      <section style={{ maxWidth: 820, margin: '0 auto', padding: '48px 20px 80px' }}>
        <h2 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.1rem)', fontWeight: 700, textAlign: 'center', marginBottom: 28 }}>
          Câu Hỏi Thường Gặp
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {FAQS.map((item, idx) => {
            const open = openFaq === idx;
            return (
              <div key={idx} style={{ background: cardBg, border: `1px solid ${borderCol}`, borderRadius: 16, overflow: 'hidden' }}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? -1 : idx)}
                  style={{
                    width: '100%',
                    padding: '16px 20px',
                    background: 'none',
                    border: 'none',
                    color: textMain,
                    fontSize: '0.94rem',
                    fontWeight: 600,
                    textAlign: 'left',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <span>{item.q}</span>
                  <ChevronDown size={18} style={{ transform: open ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.2s' }} />
                </button>
                {open && (
                  <div style={{ padding: '0 20px 18px', fontSize: '0.88rem', color: textMuted, lineHeight: 1.65 }}>
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 8. COMMERCIAL FOOTER */}
      <footer style={{ borderTop: `1px solid ${borderCol}`, padding: '36px 20px', textAlign: 'center', color: textMuted, fontSize: '0.84rem' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: textMain, fontWeight: 700 }}>
            <Sparkles size={16} style={{ color: '#e84c61' }} /> EternalLove 3D Studio
          </div>
          <div>Nền tảng thiệp cưới điện tử 3D · 18 Concept Độc Bản · VietQR mừng cưới · Google Maps</div>
        </div>
      </footer>
    </div>
  );
}

function UsersIconPlaceholder({ size }) {
  return <Heart size={size} />;
}
