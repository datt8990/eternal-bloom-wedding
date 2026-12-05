import React from 'react';
import { Heart, Wine, Shirt, Clock, MapPin } from 'lucide-react';
import { useWedding } from '../../context/WeddingContext';

export default function DetailsScheduleSection() {
  const { wedding, scrollToSection } = useWedding();

  return (
    <section id="details" className="wedding-section">
      <div style={{ textAlign: 'center', marginBottom: 48 }}>
        <span className="section-kicker">Wedding Details</span>
        <h2 className="section-heading">Nghi Lễ &amp; Dạ Tiệc Thành Hôn</h2>
        <p style={{ color: 'var(--text-muted-dark)', maxWidth: 580, margin: '12px auto 0', fontSize: '0.95rem' }}>
          Khoảnh khắc thiêng liêng nơi những lời hứa được cất lên dưới ánh đèn lồng và cánh hoa rơi.
        </p>
      </div>

      {/* Ceremony & Reception Luxury Glass Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
          gap: 24,
          marginBottom: 40,
        }}
      >
        <div
          className="glass-panel ornate-border"
          style={{ borderRadius: 24, padding: 'clamp(24px, 3vw, 36px)' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                background: 'rgba(212, 175, 114, 0.16)',
                border: '1px solid var(--border-gold)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--accent-gold-bright)',
              }}
            >
              <Heart size={18} />
            </div>
            <div>
              <span style={{ fontSize: '0.72rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--accent-gold-bright)' }}>
                Wedding Ceremony
              </span>
              <h3 className="font-display" style={{ fontSize: '1.65rem', fontWeight: 500 }}>
                Lễ Vu Quy &amp; Thành Hôn
              </h3>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, color: 'var(--text-muted-dark)', fontSize: '0.92rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Clock size={15} style={{ color: 'var(--accent-gold-bright)' }} />
              <span>{wedding.date.ceremonyTime} · {wedding.date.dayOfWeek}, {wedding.date.display}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              <MapPin size={15} style={{ color: 'var(--accent-gold-bright)', marginTop: 3, flexShrink: 0 }} />
              <div>
                <strong style={{ color: 'var(--text-on-dark)', display: 'block' }}>{wedding.venue.ceremonyName}</strong>
                <span>{wedding.venue.ceremonyAddress}</span>
              </div>
            </div>
          </div>
        </div>

        <div
          className="glass-panel ornate-border"
          style={{ borderRadius: 24, padding: 'clamp(24px, 3vw, 36px)' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                background: 'rgba(232, 168, 180, 0.18)',
                border: '1px solid var(--border-gold)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--accent-blush)',
              }}
            >
              <Wine size={20} />
            </div>
            <div>
              <span style={{ fontSize: '0.72rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--accent-gold-bright)' }}>
                Evening Reception
              </span>
              <h3 className="font-display" style={{ fontSize: '1.65rem', fontWeight: 500 }}>
                Tiệc Mừng Dạ Tiệc
              </h3>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, color: 'var(--text-muted-dark)', fontSize: '0.92rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Clock size={15} style={{ color: 'var(--accent-gold-bright)' }} />
              <span>{wedding.date.receptionTime} ({wedding.date.receptionWelcome})</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              <MapPin size={15} style={{ color: 'var(--accent-gold-bright)', marginTop: 3, flexShrink: 0 }} />
              <div>
                <strong style={{ color: 'var(--text-on-dark)', display: 'block' }}>{wedding.venue.receptionName}</strong>
                <span>{wedding.venue.receptionAddress}</span>
              </div>
            </div>
          </div>

          <div style={{ marginTop: 16 }}>
            <button
              type="button"
              onClick={() => scrollToSection('location')}
              className="btn-glass-outline"
              style={{ padding: '8px 16px', fontSize: '0.78rem' }}
            >
              <MapPin size={14} />
              <span>Xem bản đồ địa điểm</span>
            </button>
          </div>
        </div>
      </div>

      {/* Wedding Schedule & Dress Code Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
          gap: 24,
        }}
      >
        {/* Schedule */}
        <div className="glass-panel" style={{ borderRadius: 24, padding: 'clamp(22px, 3vw, 32px)' }}>
          <h3 className="font-display" style={{ fontSize: '1.55rem', marginBottom: 20, color: 'var(--accent-gold-bright)' }}>
            Lịch Trình Đêm Tiệc
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {wedding.schedule.map((item, idx) => (
              <div
                key={idx}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '64px 1fr',
                  gap: 14,
                  alignItems: 'start',
                  paddingBottom: idx < wedding.schedule.length - 1 ? 16 : 0,
                  borderBottom: idx < wedding.schedule.length - 1 ? '1px dashed rgba(212,175,114,0.28)' : 'none',
                }}
              >
                <span
                  className="font-display"
                  style={{
                    fontSize: '1.15rem',
                    fontWeight: 600,
                    color: 'var(--accent-gold-bright)',
                  }}
                >
                  {item.time}
                </span>
                <div>
                  <h4 style={{ fontSize: '0.96rem', fontWeight: 600, color: 'var(--text-on-dark)' }}>{item.title}</h4>
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-muted-dark)', marginTop: 3 }}>
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Dress Code */}
        {wedding.visibleSections?.dressCode !== false && (
          <div
            className="glass-panel"
            style={{
              borderRadius: 24,
              padding: 'clamp(22px, 3vw, 32px)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <Shirt size={20} style={{ color: 'var(--accent-gold-bright)' }} />
              <span style={{ fontSize: '0.72rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--accent-gold-bright)' }}>
                Dress Code
              </span>
            </div>
            <h3 className="font-display" style={{ fontSize: '1.65rem', marginBottom: 8 }}>
              {wedding.dressCode.title}
            </h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted-dark)', marginBottom: 24 }}>
              {wedding.dressCode.note}
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
            {wedding.dressCode.colors.map((c) => (
              <div
                key={c.name}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    background: c.hex,
                    border: '2px solid rgba(255,255,255,0.65)',
                    boxShadow: '0 8px 20px rgba(0,0,0,0.3)',
                  }}
                />
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted-dark)' }}>{c.name}</span>
              </div>
            ))}
          </div>
        </div>
        )}
      </div>
    </section>
  );
}
