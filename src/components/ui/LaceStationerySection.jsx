import React, { useState } from 'react';
import { useWedding } from '../../context/WeddingContext';

const ENVELOPE_PALETTES = {
  'song-phung-hy-thanh': {
    envBg: 'linear-gradient(155deg, #f7f4ec 0%, #ebe5d5 100%)',
    flapFill: 'rgba(253, 251, 245, 0.96)',
    laceStroke: '#b9ceb9',
    sealGrad: ['#2a7459', '#0f3d2e', '#082319'],
    sealStroke: '#1e5c45',
    sealText: '囍',
    cardBg: '#fcfaf3',
    cardBorder: 'rgba(15, 61, 46, 0.35)',
    scriptColor: '#0f3d2e',
    dateColor: '#3f6a58',
    verseColor: '#254236',
  },
  'olive-romance': {
    envBg: 'linear-gradient(155deg, #f4f6ef 0%, #e5eadc 100%)',
    flapFill: 'rgba(250, 252, 246, 0.96)',
    laceStroke: '#c9d3b8',
    sealGrad: ['#7f936e', '#556647', '#38442f'],
    sealStroke: '#5f6f52',
    cardBg: '#fbfcf8',
    cardBorder: 'rgba(95, 111, 82, 0.38)',
    scriptColor: '#48593c',
    dateColor: '#6d7c5f',
    verseColor: '#3a4632',
  },
  'song-hy-hong-lien': {
    envBg: 'linear-gradient(155deg, #faf3e8 0%, #f1e1c8 100%)',
    flapFill: 'rgba(255, 250, 240, 0.96)',
    laceStroke: '#e3c48e',
    sealGrad: ['#c92d3d', '#86101b', '#52060d'],
    sealStroke: '#a91c2a',
    sealText: '囍',
    cardBg: '#fdf8f0',
    cardBorder: 'rgba(168, 36, 48, 0.42)',
    scriptColor: '#86101b',
    dateColor: '#a67b3d',
    verseColor: '#4e2025',
  },
  'trang-tinh-khoi': {
    envBg: 'linear-gradient(155deg, #ffffff 0%, #f1efec 100%)',
    flapFill: 'rgba(255, 255, 255, 0.98)',
    laceStroke: '#dcd6d0',
    sealGrad: ['#deb3b8', '#b8848b', '#87575e'],
    sealStroke: '#c7979d',
    cardBg: '#ffffff',
    cardBorder: 'rgba(142, 124, 116, 0.36)',
    scriptColor: '#382f30',
    dateColor: '#8a7a74',
    verseColor: '#4a4142',
  },
  default: {
    envBg: 'linear-gradient(155deg, #f7f1e7 0%, #ede3d5 100%)',
    flapFill: 'rgba(255,252,246,0.95)',
    laceStroke: '#dfcfb8',
    sealGrad: ['#cf4a5a', '#941c2c', '#5e0c18'],
    sealStroke: '#b93244',
    cardBg: '#fcf8f2',
    cardBorder: 'rgba(212, 185, 152, 0.65)',
    scriptColor: '#8f4752',
    dateColor: '#9c7856',
    verseColor: '#5a4044',
  },
};

export default function LaceStationerySection() {
  const { wedding, theme } = useWedding();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const variant = theme?.layoutVariant || 'cinematic-3d';
  const pal = ENVELOPE_PALETTES[theme?.id] || ENVELOPE_PALETTES.default;
  const g1 = wedding.gallery?.[1]?.src || wedding.heroPhoto;
  const g2 = wedding.gallery?.[2]?.src || wedding.heroPhoto;

  // CONCEPT F MID-SECTION: 35MM CINEMA STILLS / COASTAL BOARDING COUPON
  if (variant === 'cinema-ticket') {
    const isBoarding = theme.id === 'coastal-boarding';
    return (
      <section className="wedding-section" style={{ paddingTop: 20, paddingBottom: 30 }}>
        <div
          className={theme.paperTone === 'light-beige' ? 'glass-ivory-card' : 'glass-panel'}
          style={{
            maxWidth: 500,
            margin: '0 auto',
            padding: '20px 18px',
            borderRadius: 16,
            border: '1.5px dashed var(--accent-gold)',
            textAlign: 'center',
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
            {[g1, g2].map((src, idx) => (
              <div key={idx} style={{ aspectRatio: '4 / 3', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border-gold)' }}>
                <img src={src} alt={`Frame ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%', display: 'block' }} />
              </div>
            ))}
          </div>
          <p style={{ fontSize: '0.68rem', letterSpacing: '0.22em', textTransform: 'uppercase', color: 'var(--accent-gold-bright)', marginBottom: 6 }}>
            {isBoarding ? 'BOARDING PASS · GATE 01' : 'REEL 02 · SOUNDTRACK & MEMORIES'}
          </p>
          <p className="font-display" style={{ fontSize: '1.08rem', fontStyle: 'italic', color: isBoarding ? 'var(--text-primary)' : 'var(--text-on-dark)', lineHeight: 1.7 }}>
            &ldquo;{wedding.couple.quote}&rdquo;
          </p>
        </div>
      </section>
    );
  }

  // CONCEPT G MID-SECTION: 1930s INDOCHINE / BLACK-TIE ARCHITECTURAL PLAQUE
  if (variant === 'indochine-artdeco') {
    return (
      <section className="wedding-section" style={{ paddingTop: 22, paddingBottom: 30 }}>
        <div
          style={{
            maxWidth: 480,
            margin: '0 auto',
            padding: '26px 20px',
            border: '2px solid var(--accent-gold)',
            background: 'var(--bg-surface)',
            boxShadow: 'inset 0 0 0 4px rgba(218,179,100,0.16), 0 20px 44px rgba(0,0,0,0.34)',
            textAlign: 'center',
          }}
        >
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 12, color: 'var(--accent-gold-bright)', fontSize: '0.72rem', letterSpacing: '0.22em', textTransform: 'uppercase' }}>
            <span>◇</span>
            <span>{wedding.dressCode?.title || 'Timeless Edition'}</span>
            <span>◇</span>
          </div>
          <p className="font-display" style={{ fontSize: '1.14rem', fontStyle: 'italic', color: 'var(--text-on-dark)', lineHeight: 1.8 }}>
            &ldquo;{wedding.couple.quote}&rdquo;
          </p>
          {wedding.dressCode?.colors && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 16 }}>
              {wedding.dressCode.colors.map((c) => (
                <span key={c.name} title={c.name} style={{ width: 20, height: 20, borderRadius: '50%', background: c.hex, border: '1.5px solid var(--accent-gold)' }} />
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  // CONCEPT H MID-SECTION: RETRO VINYL LYRIC SLEEVE
  if (variant === 'vinyl-music-story') {
    return (
      <section className="wedding-section" style={{ paddingTop: 20, paddingBottom: 30 }}>
        <div
          className="glass-panel"
          style={{
            maxWidth: 480,
            margin: '0 auto',
            padding: '22px 20px',
            borderRadius: 16,
            textAlign: 'center',
          }}
        >
          <span style={{ fontSize: '0.68rem', letterSpacing: '0.22em', textTransform: 'uppercase', color: '#f7ca98', fontWeight: 700 }}>
            LINER NOTES · TRACKLIST OF LOVE
          </span>
          <p className="font-display" style={{ fontSize: '1.12rem', fontStyle: 'italic', color: '#fcf2e6', margin: '10px 0 12px', lineHeight: 1.75 }}>
            &ldquo;{wedding.couple.quote}&rdquo;
          </p>
          <div style={{ display: 'inline-flex', flexWrap: 'wrap', justifyContent: 'center', gap: 6 }}>
            {(wedding.music || []).slice(0, 3).map((m, i) => (
              <span key={m.id || i} style={{ padding: '4px 10px', borderRadius: 999, background: 'rgba(219,150,91,0.16)', border: '1px solid var(--border-gold)', color: '#f7ca98', fontSize: '0.7rem' }}>
                0{i + 1}. {m.title}
              </span>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // CONCEPT I MID-SECTION: TWILIGHT LAVENDER CONSTELLATION KEEPSAKE
  if (variant === 'lavender-prism') {
    return (
      <section className="wedding-section" style={{ paddingTop: 20, paddingBottom: 30 }}>
        <div
          className="glass-panel"
          style={{
            maxWidth: 480,
            margin: '0 auto',
            padding: '24px 20px',
            borderRadius: 24,
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: '0.72rem', letterSpacing: '0.26em', color: '#ebaac4', textTransform: 'uppercase', marginBottom: 10 }}>
            ☾ Written In The Stars ☽
          </div>
          <p className="font-display" style={{ fontSize: '1.12rem', fontStyle: 'italic', color: '#f7f2ff', lineHeight: 1.78 }}>
            &ldquo;{wedding.couple.quote}&rdquo;
          </p>
        </div>
      </section>
    );
  }

  // CONCEPT B MID-SECTION: CEREMONIAL SONG HỶ CHOP & FOLDED EASTERN PROCLAMATION
  if (variant === 'heritage-crimson') {
    const isCrimson = theme.id === 'song-hy-hong-lien';
    return (
      <section className="wedding-section" style={{ paddingTop: 22, paddingBottom: 32 }}>
        <div
          style={{
            maxWidth: 460,
            margin: '0 auto',
            padding: '28px 22px',
            borderRadius: 10,
            border: '2px solid var(--accent-gold)',
            background: isCrimson ? 'linear-gradient(160deg, #650912, #43050b)' : '#fbf8ef',
            boxShadow: '0 22px 44px rgba(0,0,0,0.26)',
            textAlign: 'center',
            position: 'relative',
          }}
        >
          {/* Vermilion Square Chop Stamp Seal */}
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, marginBottom: 18 }}>
            <div style={{ width: 46, height: 46, borderRadius: 4, background: '#a61b29', color: '#fdf3dc', border: '2px solid #dfae56', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.72rem', letterSpacing: '0.08em', lineHeight: 1.15 }}>
              HỶ<br />SỰ
            </div>
            <div style={{ width: 64, height: 64, borderRadius: '50%', border: '2px solid var(--accent-gold)', overflow: 'hidden' }}>
              <img src={g1} alt="Heritage Portrait" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div style={{ width: 46, height: 46, borderRadius: 4, background: '#a61b29', color: '#fdf3dc', border: '2px solid #dfae56', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1.35rem' }}>
              囍
            </div>
          </div>

          <div className="font-display" style={{ fontSize: '1.16rem', fontStyle: 'italic', color: isCrimson ? '#fcefd6' : '#0f3d2e', lineHeight: 1.9 }}>
            <div>Trăm năm tình viên mãn</div>
            <div>Bạc đầu nghĩa phu thê</div>
          </div>
          <p style={{ marginTop: 12, fontSize: 'clamp(0.64rem, 2.5vw, 0.74rem)', letterSpacing: '0.16em', color: isCrimson ? '#e9c88a' : '#4a7a64', textTransform: 'uppercase' }}>
            Bách Niên Giai Lão · {wedding.date.display}
          </p>
        </div>
      </section>
    );
  }

  // CONCEPT C MID-SECTION: KOREAN STUDIO 2-UP LOOKBOOK DUO (Zero Lace Envelope)
  if (variant === 'korean-minimal') {
    return (
      <section className="wedding-section" style={{ paddingTop: 20, paddingBottom: 32 }}>
        <div style={{ maxWidth: 480, margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
            {[g1, g2].map((src, idx) => (
              <div key={idx} style={{ aspectRatio: '3 / 4', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border-gold)' }}>
                <img src={src} alt={`Lookbook ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%', display: 'block' }} />
              </div>
            ))}
          </div>
          <div style={{ padding: '22px 18px', borderTop: '1px solid var(--border-gold)', borderBottom: '1px solid var(--border-gold)', textAlign: 'center', color: 'var(--text-primary)' }}>
            <p className="font-display" style={{ fontSize: '1.08rem', fontStyle: 'italic', lineHeight: 1.75 }}>
              &ldquo;{wedding.couple.quote}&rdquo;
            </p>
          </div>
        </div>
      </section>
    );
  }

  // CONCEPT D MID-SECTION: BOTANICAL WASHI-TAPED KEEPSAKE CARD
  if (variant === 'botanical-arch') {
    return (
      <section className="wedding-section" style={{ paddingTop: 22, paddingBottom: 34 }}>
        <div style={{ maxWidth: 440, margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
          <div style={{ position: 'relative', width: '78%', background: '#ffffff', padding: '12px 12px 26px', borderRadius: 8, boxShadow: '0 18px 38px rgba(32, 34, 24, 0.14)', transform: 'rotate(-2deg)' }}>
            {/* Top-Left & Bottom-Right Slanted Washi Tape Strips */}
            <div style={{ position: 'absolute', top: -10, left: -14, width: 76, height: 22, background: 'rgba(201, 214, 184, 0.78)', transform: 'rotate(-24deg)', boxShadow: '0 2px 6px rgba(0,0,0,0.08)' }} />
            <div style={{ position: 'absolute', bottom: -8, right: -12, width: 72, height: 22, background: 'rgba(232, 180, 188, 0.7)', transform: 'rotate(-18deg)', boxShadow: '0 2px 6px rgba(0,0,0,0.08)' }} />
            <img src={g1} alt="Botanical Moment" style={{ width: '100%', aspectRatio: '4 / 3', objectFit: 'cover', display: 'block', borderRadius: 4 }} />
            <p className="font-script" style={{ textAlign: 'center', marginTop: 10, fontSize: '1.25rem', color: pal.scriptColor }}>
              {wedding.couple.bride} &amp; {wedding.couple.groom} · Forever
            </p>
          </div>
        </div>
      </section>
    );
  }

  // CONCEPT A & E MID-SECTION: OPEN LACE COTTON ENVELOPE + HEART WAX SEAL + POLAROID
  return (
    <section className="wedding-section" style={{ paddingTop: 28, paddingBottom: 36 }}>
      <div
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setTilt({
            rx: (0.5 - (e.clientY - r.top) / r.height) * 6,
            ry: ((e.clientX - r.left) / r.width - 0.5) * 8,
          });
        }}
        onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
        style={{
          maxWidth: 440,
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 24,
          transform: `perspective(1200px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: 'transform 0.25s ease-out',
        }}
      >
        <div
          style={{
            width: '100%',
            aspectRatio: '16 / 10',
            background: pal.envBg,
            borderRadius: 12,
            position: 'relative',
            boxShadow: '0 20px 44px rgba(18, 10, 12, 0.28), inset 0 1px 0 rgba(255,255,255,0.9)',
            overflow: 'visible',
          }}
        >
          <svg viewBox="0 0 400 250" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', borderRadius: 12 }}>
            <line x1="0" y1="250" x2="175" y2="128" stroke="rgba(175, 145, 118, 0.28)" strokeWidth="1.2" />
            <line x1="400" y1="250" x2="225" y2="128" stroke="rgba(175, 145, 118, 0.28)" strokeWidth="1.2" />
            <polygon points="0,0 400,0 200,145" fill={pal.flapFill} />
            <polyline points="0,0 200,145 400,0" fill="none" stroke={pal.laceStroke} strokeWidth="8" strokeDasharray="3 5" strokeLinecap="round" />
            <polyline points="0,0 200,145 400,0" fill="none" stroke="rgba(165, 132, 102, 0.3)" strokeWidth="1" />
          </svg>

          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '56%',
              transform: 'translate(-50%, -50%)',
              width: 56,
              height: 52,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              filter: 'drop-shadow(0 8px 14px rgba(45, 16, 22, 0.34))',
            }}
          >
            <svg viewBox="0 0 64 60" style={{ width: '100%', height: '100%' }}>
              <defs>
                <radialGradient id="heartWax" cx="35%" cy="30%" r="70%">
                  <stop offset="0%" stopColor={pal.sealGrad[0]} />
                  <stop offset="55%" stopColor={pal.sealGrad[1]} />
                  <stop offset="100%" stopColor={pal.sealGrad[2]} />
                </radialGradient>
              </defs>
              <path
                d="M32 54 C28 50 6 35 6 19 C6 10 13 4 21 4 C26 4 30 7 32 11 C34 7 38 4 43 4 C51 4 58 10 58 19 C58 35 36 50 32 54 Z"
                fill="url(#heartWax)"
                stroke={pal.sealStroke}
                strokeWidth="1.5"
              />
            </svg>
          </div>

          <div
            style={{
              position: 'absolute',
              right: 18,
              bottom: -14,
              width: 78,
              background: '#fffdf9',
              padding: '5px 5px 14px',
              borderRadius: 4,
              boxShadow: '0 10px 24px rgba(0,0,0,0.28)',
              transform: 'rotate(5deg)',
            }}
          >
            <img src={wedding.heroPhoto} alt="Keepsake Polaroid" style={{ width: '100%', aspectRatio: '3 / 4', objectFit: 'cover', objectPosition: 'center 20%', display: 'block', borderRadius: 2 }} />
          </div>
        </div>

        <div
          style={{
            width: '92%',
            background: pal.cardBg,
            color: pal.verseColor,
            borderRadius: 16,
            padding: '32px 24px',
            textAlign: 'center',
            position: 'relative',
            border: `2px dashed ${pal.cardBorder}`,
            boxShadow: '0 18px 40px rgba(15, 8, 12, 0.22)',
          }}
        >
          <p className="font-script" style={{ fontSize: '1.65rem', color: pal.scriptColor, lineHeight: 1.3 }}>
            {wedding.couple.bride} &amp; {wedding.couple.groom}
          </p>
          <p style={{ fontSize: '0.76rem', letterSpacing: '0.24em', color: pal.dateColor, margin: '10px 0 18px' }}>
            {wedding.date.display}
          </p>
          <div className="font-display" style={{ fontSize: '1.12rem', fontStyle: 'italic', color: pal.verseColor, lineHeight: 1.85 }}>
            <div>Một lời hẹn ước</div>
            <div>Một hành trình mới</div>
            <div>Một mái nhà chung</div>
            <div>Một đời bên nhau</div>
          </div>
        </div>
      </div>
    </section>
  );
}
