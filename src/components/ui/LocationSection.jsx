import React, { useState } from 'react';
import { MapPin, Navigation, ExternalLink, Car, Compass, Globe } from 'lucide-react';
import { useWedding } from '../../context/WeddingContext';

export default function LocationSection() {
  const { wedding } = useWedding();
  const [showLiveEmbed, setShowLiveEmbed] = useState(false);

  const hasCoords = Boolean(wedding.venue.lat && wedding.venue.lng);
  const googleMapsUrl = hasCoords
    ? `https://www.google.com/maps/search/?api=1&query=${wedding.venue.lat},${wedding.venue.lng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${wedding.venue.receptionName} ${wedding.venue.receptionAddress}`
      )}`;

  const googleEmbedSrc = hasCoords
    ? `https://maps.google.com/maps?q=${wedding.venue.lat},${wedding.venue.lng}&z=16&output=embed`
    : `https://maps.google.com/maps?q=${encodeURIComponent(
        `${wedding.venue.receptionName} ${wedding.venue.receptionAddress}`
      )}&z=16&output=embed`;

  return (
    <section id="location" className="wedding-section">
      <div style={{ textAlign: 'center', marginBottom: 44 }}>
        <span className="section-kicker">Location</span>
        <h2 className="section-heading">Địa Điểm Tổ Chức Tiệc Cưới</h2>
      </div>

      <div
        className="glass-panel ornate-border"
        style={{
          borderRadius: 28,
          padding: 'clamp(20px, 3.5vw, 38px)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
          gap: 'clamp(22px, 4vw, 38px)',
          alignItems: 'center',
        }}
      >
        {/* Venue Photo & Address */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="photo-film-frame" style={{ aspectRatio: '16 / 9' }}>
            <img src={wedding.venue.photo} alt={wedding.venue.receptionName} loading="lazy" />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--accent-gold-bright)', marginBottom: 6 }}>
              <MapPin size={17} />
              <span style={{ fontSize: '0.74rem', letterSpacing: '0.2em', textTransform: 'uppercase', fontWeight: 600 }}>
                Không gian tổ chức
              </span>
            </div>
            <h3 className="font-display" style={{ fontSize: 'clamp(1.6rem, 2.6vw, 2.15rem)', color: 'var(--text-on-dark)', lineHeight: 1.2 }}>
              {wedding.venue.receptionName}
            </h3>
            <p style={{ color: 'var(--text-muted-dark)', fontSize: '0.94rem', marginTop: 6 }}>
              {wedding.venue.receptionAddress}
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 10,
              padding: '12px 14px',
              borderRadius: 14,
              background: 'rgba(212, 175, 114, 0.09)',
              border: '1px solid var(--border-gold)',
              fontSize: '0.84rem',
              color: 'var(--text-muted-dark)',
            }}
          >
            <Car size={17} style={{ color: 'var(--accent-gold-bright)', marginTop: 2, flexShrink: 0 }} />
            <span>{wedding.venue.directionsNote}</span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold-shimmer"
              style={{ textDecoration: 'none' }}
            >
              <Navigation size={16} />
              <span>Mở Google Maps</span>
              <ExternalLink size={14} />
            </a>

            <button
              type="button"
              onClick={() => setShowLiveEmbed((v) => !v)}
              className="btn-glass-outline"
              style={{ padding: '12px 18px', fontSize: '0.82rem' }}
            >
              <Globe size={15} />
              <span>{showLiveEmbed ? 'Xem sơ đồ nghệ thuật' : 'Xem Google Maps tại đây'}</span>
            </button>
          </div>
        </div>

        {/* Map Display: Luxury Cartography + Live Google Maps Toggle */}
        <div
          style={{
            borderRadius: 22,
            overflow: 'hidden',
            border: '1px solid var(--border-gold)',
            height: '100%',
            minHeight: 370,
            background: 'radial-gradient(circle at 50% 42%, rgba(56, 36, 46, 0.94), rgba(18, 12, 16, 0.98))',
            position: 'relative',
          }}
        >
          {showLiveEmbed ? (
            <iframe
              title={`Google Maps - ${wedding.venue.receptionName}`}
              src={googleEmbedSrc}
              style={{ width: '100%', height: '100%', minHeight: 370, border: 0 }}
              loading="lazy"
            />
          ) : (
            <div style={{ position: 'relative', width: '100%', height: 370 }}>
              <svg
                viewBox="0 0 420 400"
                preserveAspectRatio="xMidYMid slice"
                style={{ width: '100%', height: '100%', display: 'block' }}
              >
                <defs>
                  <linearGradient id="riverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="rgba(120, 145, 185, 0.22)" />
                    <stop offset="100%" stopColor="rgba(85, 105, 145, 0.1)" />
                  </linearGradient>
                  <radialGradient id="pinHalo" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="rgba(244, 217, 166, 0.55)" />
                    <stop offset="100%" stopColor="rgba(244, 217, 166, 0)" />
                  </radialGradient>
                </defs>

                {[70, 140, 210, 280, 350].map((x) => (
                  <line key={`vx-${x}`} x1={x} y1="0" x2={x} y2="400" stroke="rgba(212,175,114,0.06)" strokeWidth="1" />
                ))}
                {[65, 130, 195, 260, 325].map((y) => (
                  <line key={`hy-${y}`} x1="0" y1={y} x2="420" y2={y} stroke="rgba(212,175,114,0.06)" strokeWidth="1" />
                ))}

                <path
                  d="M -20 310 C 80 285, 140 205, 205 140 C 260 85, 340 70, 440 48 L 440 120 C 350 140, 285 162, 230 218 C 168 282, 110 348, -20 378 Z"
                  fill="url(#riverGrad)"
                  stroke="rgba(212,175,114,0.22)"
                  strokeWidth="1"
                />

                <path d="M 20 350 Q 190 245 400 175" fill="none" stroke="rgba(244,217,166,0.42)" strokeWidth="4.5" strokeLinecap="round" />
                <path d="M 85 40 L 305 350" fill="none" stroke="rgba(212,175,114,0.24)" strokeWidth="2.5" strokeDasharray="6 6" />
                <path d="M 140 115 Q 260 145 390 295" fill="none" stroke="rgba(212,175,114,0.22)" strokeWidth="2.2" />

                <g transform="translate(215, 200)">
                  <circle cx="0" cy="0" r="64" fill="url(#pinHalo)" />
                  <rect x="-26" y="-17" width="52" height="34" rx="8" fill="rgba(212,175,114,0.24)" stroke="#f4d9a6" strokeWidth="1.5" />
                  <circle cx="0" cy="0" r="9" fill="#f4d9a6" />
                  <circle cx="0" cy="0" r="19" fill="none" stroke="#f4d9a6" strokeWidth="1.5" opacity="0.6" />
                </g>

                {hasCoords && (
                  <text x="215" y="106" textAnchor="middle" fill="rgba(244,217,166,0.75)" fontSize="10.5" letterSpacing="1.5">
                    GPS: {Number(wedding.venue.lat).toFixed(4)}, {Number(wedding.venue.lng).toFixed(4)}
                  </text>
                )}
                <text x="215" y="266" textAnchor="middle" fill="rgba(255,248,243,0.78)" fontSize="11">
                  Trục Đường Chính · Dễ dàng di chuyển
                </text>
                <text x="215" y="162" textAnchor="middle" fill="#fff8f3" fontSize="12" fontWeight="600">
                  ★ Địa Điểm Tiệc Cưới
                </text>
              </svg>

              <div
                className="glass-panel"
                style={{
                  position: 'absolute',
                  top: 14,
                  left: 14,
                  padding: '6px 12px',
                  borderRadius: 999,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: '0.73rem',
                  color: 'var(--accent-gold-bright)',
                }}
              >
                <Compass size={14} />
                <span>Sơ đồ dẫn lối tới sảnh tiệc</span>
              </div>
            </div>
          )}

          <div
            className="glass-panel"
            style={{
              position: 'absolute',
              bottom: 12,
              left: 12,
              right: 12,
              padding: '10px 14px',
              borderRadius: 12,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              fontSize: '0.78rem',
            }}
          >
            <span style={{ color: '#fff', fontWeight: 500 }}>{wedding.venue.receptionName}</span>
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: 'var(--accent-gold-bright)', textDecoration: 'none', fontWeight: 600 }}
            >
              Chỉ đường Google Maps →
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
