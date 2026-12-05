import React, { useEffect, useState } from 'react';
import { Calendar, Heart, ArrowRight, Disc3, Play, Pause, Film, Plane, Sparkles } from 'lucide-react';
import { useWedding } from '../../context/WeddingContext';

const LANDSCAPE_HERO_PHOTOS = new Set([
  '/images/golden-cinema.jpg',
  '/images/vinyl-lounge.jpg',
  '/images/seaside-azure.jpg',
  '/images/moonlit-lavender.jpg',
  '/images/venue-pavilion.jpg',
  '/images/wedding-details.jpg',
  '/images/story-garden.jpg',
]);

function computeTimeLeft(isoDate) {
  const target = new Date(isoDate).getTime();
  const diff = Math.max(0, (Number.isNaN(target) ? Date.now() : target) - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / 1000 / 60) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

function CountdownStrip({ timeBlocks, isLight, mode = 'glass' }) {
  if (mode === 'korean-hairline') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, padding: '14px 0', borderTop: '1px solid var(--border-gold)', borderBottom: '1px solid var(--border-gold)', marginBottom: 24 }}>
        {timeBlocks.map((b) => (
          <div key={b.label} style={{ textAlign: 'center', minWidth: 42 }}>
            <div className="font-display" style={{ fontSize: '1.55rem', fontWeight: 500, color: 'var(--text-primary)', lineHeight: 1 }}>
              {String(b.value).padStart(2, '0')}
            </div>
            <div style={{ fontSize: '0.6rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--text-secondary)', marginTop: 4 }}>
              {b.label}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (mode === 'heritage-tiles') {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 22 }}>
        {timeBlocks.map((b) => (
          <div
            key={b.label}
            style={{
              padding: '12px 6px',
              borderRadius: 6,
              border: '1.5px solid var(--accent-gold)',
              background: isLight ? 'rgba(255,252,245,0.9)' : 'rgba(62, 7, 13, 0.72)',
              boxShadow: 'inset 0 0 0 2px rgba(223,174,86,0.16)',
              textAlign: 'center',
            }}
          >
            <div className="font-display" style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--accent-gold-bright)' }}>
              {String(b.value).padStart(2, '0')}
            </div>
            <div style={{ fontSize: '0.62rem', letterSpacing: '0.16em', textTransform: 'uppercase', color: isLight ? 'var(--text-secondary)' : 'var(--text-muted-dark)' }}>
              {b.label}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (mode === 'botanical-pills') {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 24 }}>
        {timeBlocks.map((b) => (
          <div
            key={b.label}
            style={{
              minWidth: 66,
              padding: '10px 12px',
              borderRadius: 999,
              background: 'var(--bg-card)',
              border: '1px solid var(--border-gold)',
              textAlign: 'center',
              boxShadow: '0 6px 16px rgba(30,24,20,0.06)',
            }}
          >
            <div className="font-display" style={{ fontSize: '1.4rem', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1 }}>
              {String(b.value).padStart(2, '0')}
            </div>
            <div style={{ fontSize: '0.6rem', color: 'var(--accent-rose)', textTransform: 'uppercase', letterSpacing: '0.14em', marginTop: 3 }}>
              {b.label}
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      className={isLight ? 'glass-ivory-card' : 'glass-panel'}
      style={{
        borderRadius: mode === 'editorial-table' ? 4 : 18,
        padding: '16px 18px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-around',
        marginBottom: 24,
      }}
    >
      {timeBlocks.map((b, idx) => (
        <React.Fragment key={b.label}>
          <div style={{ textAlign: 'center', minWidth: 46 }}>
            <div className="font-display" style={{ fontSize: '1.65rem', fontWeight: 600, lineHeight: 1, color: isLight ? 'var(--text-primary)' : 'var(--text-on-dark)' }}>
              {String(b.value).padStart(2, '0')}
            </div>
            <div style={{ fontSize: '0.64rem', color: isLight ? 'var(--text-secondary)' : 'var(--text-muted-dark)', marginTop: 4, textTransform: 'uppercase', letterSpacing: '0.14em' }}>
              {b.label}
            </div>
          </div>
          {idx < timeBlocks.length - 1 && <div style={{ width: 1, height: 26, background: 'var(--border-gold)' }} />}
        </React.Fragment>
      ))}
    </div>
  );
}

function GuestInviteBadge({ guestName }) {
  if (!guestName) return null;
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '6px 14px',
        borderRadius: 999,
        border: '1px solid var(--border-gold)',
        background: 'rgba(212, 175, 114, 0.14)',
        color: 'var(--accent-rose)',
        fontSize: '0.82rem',
        fontWeight: 700,
        marginBottom: 12,
      }}
    >
      <span>Kính mời: {guestName}</span>
    </div>
  );
}

function ParentsGrid({ wedding, flat = false }) {
  const showOrder = Boolean(wedding.couple.showFamilyOrder);
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
        gap: 12,
        padding: '14px 16px',
        borderRadius: flat ? 6 : 14,
        background: flat ? 'transparent' : 'rgba(212, 175, 114, 0.09)',
        border: '1px solid var(--border-gold)',
        marginBottom: 22,
        fontSize: '0.78rem',
        color: 'var(--text-secondary)',
      }}
    >
      <div>
        <strong style={{ display: 'block', color: 'var(--text-primary)', marginBottom: 2 }}>
          Nhà Gái{showOrder && wedding.couple.brideTitle ? ` · ${wedding.couple.brideTitle}` : ''}
        </strong>
        <span>{wedding.couple.brideParents}</span>
      </div>
      <div>
        <strong style={{ display: 'block', color: 'var(--text-primary)', marginBottom: 2 }}>
          Nhà Trai{showOrder && wedding.couple.groomTitle ? ` · ${wedding.couple.groomTitle}` : ''}
        </strong>
        <span>{wedding.couple.groomParents}</span>
      </div>
    </div>
  );
}

function HeroActions({ onStory }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>
      <button
        type="button"
        onClick={onStory}
        className="btn-gold-shimmer"
      >
        <span>Câu chuyện của chúng tôi</span>
        <ArrowRight size={15} />
      </button>
    </div>
  );
}

export default function HeroSection() {
  const { wedding, theme, scrollToSection, isTemplatePreview, desktopViewportMode, guestName, isPlaying, toggleMusic, trackIndex } = useWedding();
  const [countdown, setCountdown] = useState(() => computeTimeLeft(wedding.date.iso));

  useEffect(() => {
    setCountdown(computeTimeLeft(wedding.date.iso));
    const timer = setInterval(() => setCountdown(computeTimeLeft(wedding.date.iso)), 1000);
    return () => clearInterval(timer);
  }, [wedding.date.iso]);

  const timeBlocks = [
    { label: 'Ngày', value: countdown.days },
    { label: 'Giờ', value: countdown.hours },
    { label: 'Phút', value: countdown.minutes },
    { label: 'Giây', value: countdown.seconds },
  ];

  const variant = theme.layoutVariant || 'cinematic-3d';
  const isLight = theme.paperTone === 'light-beige';
  const isPhoneLayout = isTemplatePreview && desktopViewportMode === 'mobile-frame';
  const fadeBg = theme.cssVars['--bg-deep'];
  const showCountdown = wedding.visibleSections?.countdown !== false;
  const activeTrack = wedding.music?.[trackIndex] || wedding.music?.[0];
  const heroMobileClass = LANDSCAPE_HERO_PHOTOS.has(wedding.heroPhoto) ? 'hero-landscape-wide' : 'hero-portrait-tall';

  // CONCEPT F: 35MM CINEMA PREMIERE TICKET / COASTAL BOARDING PASS
  if (variant === 'cinema-ticket') {
    const isBoarding = theme.id === 'coastal-boarding';
    return (
      <section id="hero" style={{ width: '100%' }}>
        <div className="wedding-section" style={{ paddingTop: 22, paddingBottom: 32, maxWidth: isPhoneLayout ? 440 : 880 }}>
          {/* Perforated Header Strip */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 8,
              padding: '10px 14px',
              borderRadius: '12px 12px 0 0',
              background: isBoarding ? '#1c538a' : '#2d1510',
              color: isBoarding ? '#f7fbff' : '#ffcf94',
              fontSize: '0.68rem',
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              fontWeight: 700,
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              {isBoarding ? <Plane size={13} /> : <Film size={13} />}
              {isBoarding ? 'BOARDING PASS · LOVE FLIGHT 2027' : 'PREMIERE 35MM · ADMIT ONE'}
            </span>
            <span>{isBoarding ? 'HANOI ✈ FOREVER' : `SHOWTIME · ${wedding.date.display}`}</span>
          </div>

          {/* 35mm Sprocket Film Rail Frame */}
          <div
            style={{
              background: isBoarding ? '#ffffff' : '#180d0b',
              padding: '12px 12px 14px',
              borderLeft: '2px solid var(--accent-gold)',
              borderRight: '2px solid var(--accent-gold)',
              position: 'relative',
            }}
          >
            {!isBoarding && (
              <div
                aria-hidden="true"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 6,
                  marginBottom: 8,
                }}
              >
                {Array.from({ length: 12 }).map((_, i) => (
                  <span key={i} style={{ width: 12, height: 8, borderRadius: 2, background: 'rgba(255,207,148,0.28)' }} />
                ))}
              </div>
            )}

            <div style={{ borderRadius: 8, overflow: 'hidden', position: 'relative' }}>
              <img
                src={wedding.heroPhoto}
                alt={`${wedding.couple.bride} & ${wedding.couple.groom}`}
                className="hero-landscape-wide"
                style={{
                  width: '100%',
                  height: isPhoneLayout ? 280 : 480,
                  objectFit: 'cover',
                  objectPosition: 'center 25%',
                  display: 'block',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(180deg, transparent 52%, rgba(14,10,12,0.78) 100%)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-end',
                  padding: 'clamp(16px, 3vw, 28px)',
                  color: '#fff',
                }}
              >
                <span style={{ fontSize: '0.68rem', letterSpacing: '0.24em', textTransform: 'uppercase', color: '#ffd9a8' }}>
                  {isBoarding ? 'DESTINATION WEDDING' : 'STARRING'}
                </span>
                <h1 className="font-script" style={{ fontSize: 'clamp(2.2rem, 5vw, 3.6rem)', lineHeight: 1.12, color: '#fff' }}>
                  {wedding.couple.bride} &amp; {wedding.couple.groom}
                </h1>
              </div>
            </div>

            {!isBoarding && (
              <div
                aria-hidden="true"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 6,
                  marginTop: 8,
                }}
              >
                {Array.from({ length: 12 }).map((_, i) => (
                  <span key={i} style={{ width: 12, height: 8, borderRadius: 2, background: 'rgba(255,207,148,0.28)' }} />
                ))}
              </div>
            )}
          </div>

          {/* Ticket Stub Tear-Off Card */}
          <div
            id="invitation-card"
            className="glass-ivory-card"
            style={{
              borderRadius: '0 0 16px 16px',
              borderTop: '2px dashed var(--accent-gold)',
              padding: 'clamp(22px, 4vw, 38px) clamp(16px, 3vw, 28px)',
              textAlign: 'center',
              position: 'relative',
            }}
          >
            <GuestInviteBadge guestName={guestName} />
            <div
              className="editorial-meta-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: 10,
                padding: '12px 10px',
                borderRadius: 10,
                background: isBoarding ? 'rgba(43,108,176,0.06)' : 'rgba(194,81,53,0.08)',
                border: '1px solid var(--border-gold)',
                marginBottom: 18,
                fontSize: '0.75rem',
                color: 'var(--text-secondary)',
              }}
            >
              <div>
                <strong style={{ display: 'block', color: 'var(--text-primary)', fontSize: '0.66rem', letterSpacing: '0.14em' }}>
                  {isBoarding ? 'DEPARTURE DATE' : 'PREMIERE DATE'}
                </strong>
                {wedding.date.display}
              </div>
              <div>
                <strong style={{ display: 'block', color: 'var(--text-primary)', fontSize: '0.66rem', letterSpacing: '0.14em' }}>
                  {isBoarding ? 'BOARDING TIME' : 'SHOWTIME'}
                </strong>
                {wedding.date.receptionTime.split('—')[0]}
              </div>
              <div>
                <strong style={{ display: 'block', color: 'var(--text-primary)', fontSize: '0.66rem', letterSpacing: '0.14em' }}>
                  {isBoarding ? 'TERMINAL / HALL' : 'CINEMA HALL'}
                </strong>
                {wedding.venue.receptionName.split('—')[0]}
              </div>
            </div>

            {showCountdown && <CountdownStrip timeBlocks={timeBlocks} isLight mode="botanical-pills" />}
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', maxWidth: 460, margin: '0 auto 18px', lineHeight: 1.7 }}>
              {wedding.couple.invitationMessage}
            </p>
            <ParentsGrid wedding={wedding} flat />
            <HeroActions onStory={() => scrollToSection('story')} />
          </div>
        </div>
      </section>
    );
  }

  // CONCEPT G: 1930s INDOCHINE / BLACK-TIE ART-DECO ARCHITECTURAL EDITION
  if (variant === 'indochine-artdeco') {
    const isObsidian = theme.id === 'obsidian-nocturne';
    return (
      <section id="hero" style={{ width: '100%' }}>
        <div className="wedding-section" style={{ paddingTop: 24, paddingBottom: 32, maxWidth: isPhoneLayout ? 440 : 880 }}>
          {/* Sunburst Geometric Art-Deco Crest */}
          <div style={{ textAlign: 'center', marginBottom: 16 }}>
            <svg viewBox="0 0 260 44" style={{ width: 190, height: 34, margin: '0 auto', color: 'var(--accent-gold)' }}>
              <path d="M130 6 L140 20 L130 34 L120 20 Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <line x1="20" y1="20" x2="112" y2="20" stroke="currentColor" strokeWidth="1.2" />
              <line x1="148" y1="20" x2="240" y2="20" stroke="currentColor" strokeWidth="1.2" />
              <line x1="56" y1="12" x2="115" y2="16" stroke="currentColor" strokeWidth="0.9" opacity="0.65" />
              <line x1="204" y1="12" x2="145" y2="16" stroke="currentColor" strokeWidth="0.9" opacity="0.65" />
              <circle cx="130" cy="20" r="3" fill="var(--accent-gold-bright)" />
            </svg>
            <p style={{ fontSize: '0.7rem', letterSpacing: '0.28em', textTransform: 'uppercase', color: 'var(--accent-gold-bright)', marginTop: 4 }}>
              {wedding.couple.tagline}
            </p>
          </div>

          {/* Stepped Brass Double Architectural Border */}
          <div
            style={{
              padding: 10,
              border: '2px solid var(--accent-gold)',
              background: isObsidian ? '#101015' : '#0a201a',
              boxShadow: '0 24px 56px rgba(0,0,0,0.42), inset 0 0 0 4px rgba(218,179,100,0.22)',
              marginBottom: 22,
            }}
          >
            <img
              src={wedding.heroPhoto}
              alt={`${wedding.couple.bride} & ${wedding.couple.groom}`}
              className="hero-portrait-tall"
              style={{
                width: '100%',
                height: isPhoneLayout ? 420 : 580,
                objectFit: 'cover',
                objectPosition: 'center 20%',
                display: 'block',
              }}
            />
          </div>

          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <h1 className="font-display" style={{ fontSize: 'clamp(1.65rem, 4.5vw, 3.1rem)', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-on-dark)', lineHeight: 1.15 }}>
              {wedding.couple.bride} <span style={{ color: 'var(--accent-gold-bright)', fontStyle: 'italic', textTransform: 'none' }}>&amp;</span> {wedding.couple.groom}
            </h1>
            <p style={{ fontSize: '0.8rem', letterSpacing: '0.24em', color: 'var(--accent-gold-bright)', marginTop: 6 }}>
              {wedding.date.dayOfWeek.toUpperCase()} · {wedding.date.display}
            </p>
          </div>

          {showCountdown && <CountdownStrip timeBlocks={timeBlocks} isLight={false} mode="heritage-tiles" />}

          <div
            id="invitation-card"
            className="glass-ivory-card"
            style={{ padding: 'clamp(22px, 4vw, 38px) clamp(16px, 3.5vw, 28px)', textAlign: 'center' }}
          >
            <GuestInviteBadge guestName={guestName} />
            <p style={{ fontSize: '0.75rem', letterSpacing: '0.28em', textTransform: 'uppercase', color: 'var(--accent-rose)', fontWeight: 700 }}>
              {wedding.couple.invitationGreeting}
            </p>
            <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', maxWidth: 470, margin: '12px auto 18px', lineHeight: 1.75 }}>
              {wedding.couple.invitationMessage}
            </p>
            <ParentsGrid wedding={wedding} flat />
            <HeroActions onStory={() => scrollToSection('story')} />
          </div>
        </div>
      </section>
    );
  }

  // CONCEPT H: SPINNING VINYL LP SLEEVE & ACOUSTIC EVENING
  if (variant === 'vinyl-music-story') {
    return (
      <section id="hero" style={{ width: '100%' }}>
        <div className="wedding-section" style={{ paddingTop: 28, paddingBottom: 32, maxWidth: isPhoneLayout ? 440 : 880 }}>
          {/* Album Sleeve + Peeking Spinning Vinyl Record */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              marginBottom: 24,
            }}
          >
            <div
              style={{
                position: 'relative',
                width: 'min(265px, 68vw)',
                aspectRatio: '1 / 1',
                marginRight: 'min(48px, 12vw)',
              }}
            >
              {/* Spinning Vinyl Disc peeking out behind right edge */}
              <div
                onClick={toggleMusic}
                role="button"
                tabIndex={0}
                title={isPlaying ? 'Nhấn để tạm dừng đĩa than' : 'Nhấn để phát nhạc đĩa than'}
                style={{
                  position: 'absolute',
                  top: '4%',
                  right: '-26%',
                  width: '92%',
                  height: '92%',
                  borderRadius: '50%',
                  background:
                    'repeating-radial-gradient(circle at center, #110c0a 0px, #110c0a 3px, #241916 4px, #110c0a 5px)',
                  border: '2px solid rgba(219, 150, 91, 0.5)',
                  boxShadow: '0 16px 36px rgba(0,0,0,0.48)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  animation: isPlaying ? 'spinVinyl 8s linear infinite' : 'none',
                }}
              >
                <div
                  style={{
                    width: '36%',
                    height: '36%',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #e5a47f, #b84b31)',
                    border: '2px solid #fcf2e6',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff',
                  }}
                >
                  {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                </div>
              </div>

              {/* Front Square LP Sleeve */}
              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  width: '100%',
                  height: '100%',
                  borderRadius: 10,
                  overflow: 'hidden',
                  border: '2px solid var(--accent-gold)',
                  boxShadow: '0 22px 48px rgba(0,0,0,0.52)',
                }}
              >
                <img
                  src={wedding.heroPhoto}
                  alt={`${wedding.couple.bride} & ${wedding.couple.groom}`}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
                <div
                  style={{
                    position: 'absolute',
                    left: 10,
                    bottom: 10,
                    padding: '4px 9px',
                    borderRadius: 999,
                    background: 'rgba(18,12,10,0.78)',
                    border: '1px solid var(--border-gold)',
                    color: '#f7ca98',
                    fontSize: '0.64rem',
                    letterSpacing: '0.14em',
                    fontWeight: 700,
                  }}
                >
                  SIDE A · 33⅓ RPM
                </div>
              </div>
            </div>

            {/* Now Playing Pill */}
            <button
              type="button"
              onClick={toggleMusic}
              style={{
                marginTop: 14,
                padding: '7px 14px',
                borderRadius: 999,
                border: '1px solid var(--border-gold)',
                background: 'rgba(219,150,91,0.16)',
                color: '#f7ca98',
                fontSize: '0.75rem',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                cursor: 'pointer',
                maxWidth: '94vw',
              }}
            >
              <Disc3 size={14} style={{ animation: isPlaying ? 'spinVinyl 3s linear infinite' : 'none' }} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {isPlaying ? `Đang phát: ${activeTrack?.title}` : `Nhấn nghe: ${activeTrack?.title || 'Nhạc đĩa than'}`}
              </span>
            </button>
          </div>

          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <h1 className="font-script" style={{ fontSize: 'clamp(2.4rem, 5.5vw, 3.6rem)', color: '#fcf2e6', lineHeight: 1.15 }}>
              {wedding.couple.bride} &amp; {wedding.couple.groom}
            </h1>
            <p style={{ fontSize: '0.82rem', letterSpacing: '0.2em', color: '#f7ca98', marginTop: 4 }}>
              {wedding.date.dayOfWeek} · {wedding.date.display}
            </p>
          </div>

          {showCountdown && <CountdownStrip timeBlocks={timeBlocks} isLight={false} />}

          <div
            id="invitation-card"
            className="glass-ivory-card"
            style={{ padding: 'clamp(22px, 4vw, 36px) clamp(16px, 3.5vw, 28px)', textAlign: 'center' }}
          >
            <GuestInviteBadge guestName={guestName} />
            <p style={{ fontSize: '0.74rem', letterSpacing: '0.28em', textTransform: 'uppercase', color: 'var(--accent-rose)', fontWeight: 700 }}>
              {wedding.couple.invitationGreeting}
            </p>
            <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', maxWidth: 460, margin: '12px auto 18px', lineHeight: 1.75 }}>
              {wedding.couple.invitationMessage}
            </p>
            <ParentsGrid wedding={wedding} flat />
            <HeroActions onStory={() => scrollToSection('story')} />
          </div>
        </div>
      </section>
    );
  }

  // CONCEPT I: TWILIGHT LAVENDER CELESTIAL PRISM
  if (variant === 'lavender-prism') {
    return (
      <section id="hero" style={{ width: '100%' }}>
        <div className="wedding-section" style={{ paddingTop: 26, paddingBottom: 32, maxWidth: isPhoneLayout ? 440 : 880, textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, color: '#f1ddff', marginBottom: 14 }}>
            <Sparkles size={15} />
            <span style={{ fontSize: '0.7rem', letterSpacing: '0.28em', textTransform: 'uppercase' }}>{wedding.couple.tagline}</span>
            <Sparkles size={15} />
          </div>

          {/* Faceted Octagonal Diamond Frame */}
          <div
            style={{
              maxWidth: 560,
              margin: '0 auto 22px',
              padding: 6,
              background: 'linear-gradient(135deg, rgba(201,178,236,0.78), rgba(235,170,196,0.58))',
              clipPath: 'polygon(8% 0%, 92% 0%, 100% 10%, 100% 90%, 92% 100%, 8% 100%, 0% 90%, 0% 10%)',
              boxShadow: '0 24px 56px rgba(15, 8, 32, 0.5)',
            }}
          >
            <img
              src={wedding.heroPhoto}
              alt={`${wedding.couple.bride} & ${wedding.couple.groom}`}
              className="hero-landscape-wide"
              style={{
                width: '100%',
                height: isPhoneLayout ? 310 : 400,
                objectFit: 'cover',
                objectPosition: 'center 22%',
                display: 'block',
                clipPath: 'polygon(8% 0%, 92% 0%, 100% 10%, 100% 90%, 92% 100%, 8% 100%, 0% 90%, 0% 10%)',
              }}
            />
          </div>

          <h1 className="font-script" style={{ fontSize: 'clamp(2.5rem, 5.5vw, 3.7rem)', color: '#faf2ff', lineHeight: 1.15 }}>
            {wedding.couple.bride} &amp; {wedding.couple.groom}
          </h1>
          <p style={{ fontSize: '0.84rem', letterSpacing: '0.22em', color: '#ebaac4', margin: '6px 0 20px', fontWeight: 600 }}>
            {wedding.date.display} · {wedding.date.dayOfWeek}
          </p>

          {showCountdown && <CountdownStrip timeBlocks={timeBlocks} isLight={false} />}

          <div
            id="invitation-card"
            className="glass-ivory-card"
            style={{ padding: 'clamp(22px, 4vw, 36px) clamp(16px, 3.5vw, 26px)' }}
          >
            <GuestInviteBadge guestName={guestName} />
            <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', maxWidth: 460, margin: '0 auto 18px', lineHeight: 1.75 }}>
              {wedding.couple.invitationMessage}
            </p>
            <ParentsGrid wedding={wedding} />
            <HeroActions onStory={() => scrollToSection('story')} />
          </div>
        </div>
      </section>
    );
  }

  // CONCEPT B: HERITAGE SONG HỶ / Á ĐÔNG TRUYỀN THỐNG
  if (variant === 'heritage-crimson') {
    const isCrimson = theme.id === 'song-hy-hong-lien';
    return (
      <section id="hero" style={{ width: '100%', paddingTop: 22 }}>
        <div className="wedding-section" style={{ paddingTop: 12, paddingBottom: 24, maxWidth: isPhoneLayout ? 440 : 880 }}>
          {/* Ornate Song Hy Plaque Header */}
          <div style={{ textAlign: 'center', marginBottom: 18 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>
              <span style={{ width: 38, height: 1, background: 'var(--accent-gold)' }} />
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: isCrimson ? 'var(--accent-gold-bright)' : 'var(--accent-rose)',
                  color: isCrimson ? '#7a0c14' : '#f9ebd2',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.35rem',
                  fontWeight: 700,
                  boxShadow: '0 6px 16px rgba(0,0,0,0.22)',
                }}
              >
                囍
              </div>
              <span style={{ width: 38, height: 1, background: 'var(--accent-gold)' }} />
            </div>
            <p style={{ fontSize: '0.72rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: 'var(--accent-gold-bright)', marginTop: 10 }}>
              {wedding.couple.tagline || 'Song Hỷ Lâm Môn · Lễ Thành Hôn'}
            </p>
          </div>

          {/* Double Gold/Emerald Bordered Heritage Photo Frame (ZERO overlay covering faces) */}
          <div
            style={{
              padding: 8,
              borderRadius: 10,
              border: '2px solid var(--accent-gold)',
              background: isCrimson ? '#5a0911' : '#ffffff',
              boxShadow: '0 22px 48px rgba(0,0,0,0.28), inset 0 0 0 1px rgba(223,174,86,0.45)',
              marginBottom: 22,
            }}
          >
            <img
              src={wedding.heroPhoto}
              alt={`${wedding.couple.bride} & ${wedding.couple.groom}`}
              className={heroMobileClass}
              style={{
                width: '100%',
                height: isPhoneLayout ? (LANDSCAPE_HERO_PHOTOS.has(wedding.heroPhoto) ? 300 : 480) : 560,
                objectFit: 'cover',
                objectPosition: 'center 20%',
                borderRadius: 4,
                display: 'block',
              }}
            />
          </div>

          {/* Traditional Symmetric Name Crest */}
          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <h1 className="font-display" style={{ fontSize: 'clamp(1.7rem, 3.6vw, 2.5rem)', fontWeight: 700, color: isLight ? 'var(--text-primary)' : '#fcf3e3', letterSpacing: '0.06em' }}>
              {wedding.couple.groom} <span style={{ color: 'var(--accent-gold-bright)', margin: '0 6px' }}>囍</span> {wedding.couple.bride}
            </h1>
            <p style={{ fontSize: '0.84rem', color: isLight ? 'var(--text-secondary)' : 'var(--text-muted-dark)', marginTop: 4 }}>
              {wedding.date.dayOfWeek} · {wedding.date.display} ({wedding.date.lunarDate})
            </p>
          </div>

          {showCountdown && <CountdownStrip timeBlocks={timeBlocks} isLight={isLight} mode="heritage-tiles" />}

          <div
            id="invitation-card"
            className="glass-ivory-card"
            style={{ borderRadius: 8, border: '2px solid var(--accent-gold)', padding: 'clamp(24px, 4vw, 38px) 22px', textAlign: 'center', position: 'relative' }}
          >
            <GuestInviteBadge guestName={guestName} />
            <p style={{ fontSize: '0.75rem', letterSpacing: '0.28em', textTransform: 'uppercase', color: 'var(--accent-rose)', fontWeight: 700 }}>
              {wedding.couple.invitationGreeting}
            </p>
            <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', maxWidth: 460, margin: '12px auto 18px', lineHeight: 1.7 }}>
              {wedding.couple.invitationMessage}
            </p>
            <ParentsGrid wedding={wedding} flat />
            <HeroActions onStory={() => scrollToSection('story')} />
          </div>
        </div>
      </section>
    );
  }

  // CONCEPT C: KOREAN MINIMALIST GALLERY (Zero gradient/text over couple photo!)
  if (variant === 'korean-minimal') {
    return (
      <section id="hero" style={{ width: '100%' }}>
        <div className="wedding-section" style={{ paddingTop: 24, paddingBottom: 32, maxWidth: isPhoneLayout ? 440 : 840 }}>
          {/* Pure Unobstructed Studio Portrait */}
          <div style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid var(--border-gold)', marginBottom: 28 }}>
            <img
              src={wedding.heroPhoto}
              alt={`${wedding.couple.bride} & ${wedding.couple.groom}`}
              className={heroMobileClass}
              style={{ width: '100%', height: isPhoneLayout ? (LANDSCAPE_HERO_PHOTOS.has(wedding.heroPhoto) ? 300 : 510) : 600, objectFit: 'cover', objectPosition: 'center 20%', display: 'block' }}
            />
          </div>

          {/* Spacious Korean Minimal Editorial Block */}
          <div id="invitation-card" style={{ textAlign: 'center', padding: '4px 10px' }}>
            <GuestInviteBadge guestName={guestName} />
            <p style={{ fontSize: '0.72rem', letterSpacing: '0.22em', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 600 }}>
              {wedding.date.display} · {wedding.date.dayOfWeek} · {wedding.date.receptionTime.split('—')[0]}
            </p>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 4 }}>{wedding.venue.receptionAddress}</p>

            <div style={{ width: '100%', maxWidth: 260, borderBottom: '1.5px dotted var(--border-gold)', margin: '22px auto' }} />

            <p style={{ fontSize: '0.82rem', letterSpacing: '0.28em', textTransform: 'uppercase', color: 'var(--accent-rose)', marginBottom: 10 }}>
              {wedding.couple.invitationGreeting}
            </p>
            <h1 className="font-display" style={{ fontSize: 'clamp(2rem, 4.2vw, 3rem)', fontWeight: 500, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-primary)', lineHeight: 1.2 }}>
              {wedding.couple.bride} &amp; {wedding.couple.groom}
            </h1>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', maxWidth: 440, margin: '14px auto 22px', lineHeight: 1.8 }}>
              {wedding.couple.invitationMessage}
            </p>

            {showCountdown && <CountdownStrip timeBlocks={timeBlocks} isLight mode="korean-hairline" />}
            <ParentsGrid wedding={wedding} flat />
            <HeroActions onStory={() => scrollToSection('story')} />
          </div>
        </div>
      </section>
    );
  }

  // CONCEPT D: BOTANICAL ARCH / WATERCOLOR SANCTUARY
  if (variant === 'botanical-arch') {
    return (
      <section id="hero" style={{ width: '100%' }}>
        <div className="wedding-section" style={{ paddingTop: 28, paddingBottom: 32, maxWidth: isPhoneLayout ? 440 : 860, textAlign: 'center' }}>
          {/* Hand-drawn Botanical Leaf Crown SVG */}
          <svg viewBox="0 0 240 48" style={{ width: 170, height: 34, margin: '0 auto 6px', color: 'var(--accent-gold)' }}>
            <path d="M120 42 C85 36 52 24 22 14 M120 42 C155 36 188 24 218 14" fill="none" stroke="currentColor" strokeWidth="1.4" />
            <ellipse cx="64" cy="24" rx="9" ry="4" transform="rotate(-18 64 24)" fill="currentColor" opacity="0.55" />
            <ellipse cx="90" cy="31" rx="8" ry="3.5" transform="rotate(-10 90 31)" fill="currentColor" opacity="0.45" />
            <ellipse cx="176" cy="24" rx="9" ry="4" transform="rotate(18 176 24)" fill="currentColor" opacity="0.55" />
            <ellipse cx="150" cy="31" rx="8" ry="3.5" transform="rotate(10 150 31)" fill="currentColor" opacity="0.45" />
            <circle cx="120" cy="22" r="4.5" fill="var(--accent-blush)" />
          </svg>

          <p style={{ fontSize: '0.72rem', letterSpacing: '0.26em', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: 14 }}>
            {wedding.couple.tagline}
          </p>

          {/* Arched Window Cutout Portrait */}
          <div
            style={{
              maxWidth: 400,
              margin: '0 auto 24px',
              padding: 10,
              borderRadius: '240px 240px 22px 22px',
              border: '1.5px solid var(--border-gold)',
              background: 'var(--bg-card)',
              boxShadow: '0 22px 46px rgba(32, 36, 26, 0.12)',
            }}
          >
            <img
              src={wedding.heroPhoto}
              alt={`${wedding.couple.bride} & ${wedding.couple.groom}`}
              className="hero-portrait-tall"
              style={{
                width: '100%',
                height: isPhoneLayout ? 460 : 520,
                objectFit: 'cover',
                objectPosition: 'center 20%',
                borderRadius: '230px 230px 14px 14px',
                display: 'block',
              }}
            />
          </div>

          <h1 className="font-script" style={{ fontSize: 'clamp(2.5rem, 5vw, 3.6rem)', color: 'var(--text-primary)', lineHeight: 1.15 }}>
            {wedding.couple.bride} &amp; {wedding.couple.groom}
          </h1>
          <p style={{ fontSize: '0.86rem', letterSpacing: '0.22em', color: 'var(--accent-rose)', margin: '8px 0 20px', fontWeight: 600 }}>
            {wedding.date.display} · {wedding.date.dayOfWeek}
          </p>

          {showCountdown && <CountdownStrip timeBlocks={timeBlocks} isLight mode="botanical-pills" />}

          <div id="invitation-card" className="glass-ivory-card" style={{ borderRadius: 28, padding: 'clamp(24px, 4vw, 36px) 22px' }}>
            <GuestInviteBadge guestName={guestName} />
            <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', maxWidth: 460, margin: '0 auto 20px', lineHeight: 1.75 }}>
              {wedding.couple.invitationMessage}
            </p>
            <ParentsGrid wedding={wedding} />
            <HeroActions onStory={() => scrollToSection('story')} />
          </div>
        </div>
      </section>
    );
  }

  // CONCEPT E: EUROPEAN EDITORIAL CHRONICLE / NEWSPAPER MONOGRAPH
  if (variant === 'editorial-chronicle') {
    const firstChar = (wedding.couple.invitationMessage || 'K').charAt(0);
    const restMsg = (wedding.couple.invitationMessage || '').slice(1);
    return (
      <section id="hero" style={{ width: '100%' }}>
        <div className="wedding-section" style={{ paddingTop: 24, paddingBottom: 32, maxWidth: isPhoneLayout ? 440 : 880 }}>
          {/* Newspaper Masthead */}
          <div style={{ borderTop: '2px solid var(--accent-gold)', borderBottom: '1px solid var(--border-gold)', padding: '10px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.68rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: isLight ? 'var(--text-secondary)' : 'var(--accent-gold-bright)', marginBottom: 16 }}>
            <span>THE WEDDING CHRONICLE</span>
            <span>NO. {wedding.date.display.replace(/\s+/g, '')}</span>
          </div>

          <h1 className="font-display" style={{ fontSize: 'clamp(2.1rem, 4.5vw, 3.4rem)', fontWeight: 600, textAlign: 'center', color: isLight ? 'var(--text-primary)' : 'var(--text-on-dark)', letterSpacing: '0.06em', textTransform: 'uppercase', lineHeight: 1.08, marginBottom: 18 }}>
            {wedding.couple.bride} <span style={{ fontStyle: 'italic', fontWeight: 400 }}>&amp;</span> {wedding.couple.groom}
          </h1>

          {/* Crisp Hairline Framed Editorial Plate */}
          <div style={{ border: '1px solid var(--border-gold)', padding: 8, background: 'var(--bg-card)', marginBottom: 20 }}>
            <img
              src={wedding.heroPhoto}
              alt={`${wedding.couple.bride} & ${wedding.couple.groom}`}
              className={heroMobileClass}
              style={{ width: '100%', height: isPhoneLayout ? (LANDSCAPE_HERO_PHOTOS.has(wedding.heroPhoto) ? 300 : 460) : 540, objectFit: 'cover', objectPosition: 'center 22%', display: 'block' }}
            />
            <div style={{ paddingTop: 8, display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', letterSpacing: '0.16em', color: '#6b5e57', textTransform: 'uppercase' }}>
              <span>FIG. 01 — {wedding.couple.tagline}</span>
              <span>{wedding.date.display}</span>
            </div>
          </div>

          {showCountdown && <CountdownStrip timeBlocks={timeBlocks} isLight={isLight} mode="editorial-table" />}

          {/* Monograph Drop-Cap Invitation Card */}
          <div id="invitation-card" className="glass-ivory-card" style={{ borderRadius: 4, padding: 'clamp(24px, 4vw, 40px) 24px', border: '1px solid var(--border-gold)' }}>
            {guestName && (
              <div style={{ textAlign: 'center', marginBottom: 12 }}>
                <GuestInviteBadge guestName={guestName} />
              </div>
            )}
            <div className="editorial-meta-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, borderBottom: '1px solid var(--border-gold)', paddingBottom: 12, marginBottom: 18, textAlign: 'center', fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
              <div><strong style={{ display: 'block', color: 'var(--text-primary)' }}>NGÀY CƯỚI</strong>{wedding.date.display}</div>
              <div><strong style={{ display: 'block', color: 'var(--text-primary)' }}>KHAI TIỆC</strong>{wedding.date.receptionTime.split('—')[0]}</div>
              <div><strong style={{ display: 'block', color: 'var(--text-primary)' }}>ĐỊA ĐIỂM</strong>{wedding.venue.receptionName.split('—')[0]}</div>
            </div>

            <p style={{ fontSize: '0.94rem', color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: 20, textAlign: 'left' }}>
              <span className="font-display" style={{ float: 'left', fontSize: '3.1rem', lineHeight: 0.78, paddingRight: 10, paddingTop: 4, fontWeight: 700, color: 'var(--accent-rose)' }}>
                {firstChar}
              </span>
              {restMsg}
            </p>

            <ParentsGrid wedding={wedding} flat />
            <div style={{ textAlign: 'center' }}>
              <HeroActions onStory={() => scrollToSection('story')} />
            </div>
          </div>
        </div>
      </section>
    );
  }

  // CONCEPT A: CINEMATIC 3D IMMERSIVE (Full-bleed portrait + feather vignette fade)
  return (
    <section id="hero" style={{ width: '100%' }}>
      <div
        className="hero-portrait-tall"
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: isPhoneLayout ? '100%' : 1180,
          margin: '0 auto',
          borderRadius: isPhoneLayout ? 0 : '0 0 32px 32px',
          overflow: 'hidden',
          minHeight: isPhoneLayout ? 460 : 620,
          maxHeight: isPhoneLayout ? 580 : 720,
        }}
      >
        <img
          src={wedding.heroPhoto}
          alt={`${wedding.couple.bride} & ${wedding.couple.groom}`}
          className="hero-portrait-tall"
          style={{ width: '100%', height: isPhoneLayout ? 480 : 680, objectFit: 'cover', objectPosition: 'center 22%', display: 'block' }}
        />

        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(180deg, rgba(16,8,12,0.18) 0%, rgba(16,8,12,0) 35%, rgba(16,8,12,0.58) 76%, ${fadeBg} 100%)`,
            pointerEvents: 'none',
          }}
        />

        <div style={{ position: 'absolute', bottom: 26, left: 16, right: 16, textAlign: 'center' }}>
          <p className="font-script" style={{ fontSize: 'clamp(2.5rem, 6vw, 4.4rem)', color: 'rgba(255, 250, 244, 0.92)', lineHeight: 0.85, textShadow: '0 4px 20px rgba(0,0,0,0.4)' }}>
            Wedding
          </p>
          <h1 className="font-display" style={{ fontSize: 'clamp(1.32rem, 4.2vw, 2.5rem)', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#fff', marginTop: 6, textShadow: '0 2px 16px rgba(0,0,0,0.5)' }}>
            {wedding.couple.bride} &amp; {wedding.couple.groom}
          </h1>
          <p style={{ fontSize: '0.82rem', letterSpacing: '0.26em', color: '#f4d9a6', marginTop: 6 }}>{wedding.date.display}</p>
        </div>
      </div>

      <div id="invitation-card" className="wedding-section" style={{ paddingTop: 32, paddingBottom: 32, maxWidth: isPhoneLayout ? 440 : 880 }}>
        {showCountdown && <CountdownStrip timeBlocks={timeBlocks} isLight={isLight} mode="glass" />}

        <div className="glass-ivory-card ornate-border" style={{ borderRadius: 24, padding: 'clamp(28px, 4.5vw, 48px) clamp(20px, 4vw, 36px)', textAlign: 'center', position: 'relative' }}>
          <GuestInviteBadge guestName={guestName} />
          <p style={{ fontSize: '0.76rem', letterSpacing: '0.32em', textTransform: 'uppercase', color: 'var(--accent-rose)', fontWeight: 600 }}>
            {wedding.couple.invitationGreeting}
          </p>
          <div style={{ width: 44, height: 1, background: 'var(--accent-gold)', margin: '14px auto 18px' }} />
          <p style={{ fontSize: '0.94rem', color: 'var(--text-secondary)', maxWidth: 480, margin: '0 auto 20px', lineHeight: 1.7 }}>
            {wedding.couple.invitationMessage}
          </p>

          <div style={{ margin: '16px 0 22px' }}>
            <h2 className="font-script" style={{ fontSize: 'clamp(2.2rem, 4vw, 3.1rem)', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.18 }}>
              {wedding.couple.brideFull}
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, margin: '6px 0', color: 'var(--accent-rose)' }}>
              <span style={{ width: 32, height: 1, background: 'var(--border-gold)' }} />
              <Heart size={14} fill="currentColor" />
              <span style={{ width: 32, height: 1, background: 'var(--border-gold)' }} />
            </div>
            <h2 className="font-script" style={{ fontSize: 'clamp(2.2rem, 4vw, 3.1rem)', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.18 }}>
              {wedding.couple.groomFull}
            </h2>
          </div>

          <ParentsGrid wedding={wedding} />

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, marginBottom: 24 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--accent-rose)' }}>
              <Calendar size={15} />
              <span style={{ fontSize: '0.8rem', fontWeight: 600, letterSpacing: '0.12em' }}>
                {wedding.date.dayOfWeek.toUpperCase()} · {wedding.date.receptionTime.split('—')[0]}
              </span>
            </div>
            <div className="font-display" style={{ fontSize: 'clamp(1.85rem, 3vw, 2.5rem)', fontWeight: 600, letterSpacing: '0.08em', color: 'var(--text-primary)' }}>
              {wedding.date.display}
            </div>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>({wedding.date.lunarDate})</span>
          </div>

          <HeroActions onStory={() => scrollToSection('story')} />
        </div>
      </div>
    </section>
  );
}
