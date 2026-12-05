import React, { useState } from 'react';
import { useWedding } from '../../context/WeddingContext';

// Material finish presets keyed uniformly by theme.id
const COVER_FINISHES = {
  'midnight-romance': {
    coverBg: 'linear-gradient(155deg, #561624 0%, #3d0d18 52%, #29070f 100%)',
    inkColor: '#f7e9dc',
    subInkColor: 'rgba(247, 233, 220, 0.78)',
    stitchColor: 'rgba(242, 214, 179, 0.45)',
    waxBg: 'radial-gradient(circle at 32% 30%, #fffdf8 0%, #eadac3 45%, #cbb392 100%)',
    waxTextCol: '#6e2330',
    outerBackdrop: '#140509',
    darkEnvelope: true,
    motif: 'classic',
  },
  'song-hy-hong-lien': {
    coverBg: 'linear-gradient(155deg, #860d17 0%, #680910 55%, #49050a 100%)',
    inkColor: '#fcf3e3',
    subInkColor: 'rgba(250, 235, 208, 0.82)',
    stitchColor: 'rgba(243, 206, 134, 0.48)',
    waxBg: 'radial-gradient(circle at 32% 30%, #fffcf3 0%, #f1dec0 52%, #d4b483 100%)',
    waxTextCol: '#8b1019',
    outerBackdrop: '#2d0407',
    darkEnvelope: true,
    motif: 'song-hy',
    sealSymbol: '囍',
  },
  'song-phung-hy-thanh': {
    coverBg: 'linear-gradient(155deg, #f9f7ef 0%, #f2eee0 58%, #e6e0cc 100%)',
    inkColor: '#0f3d2e',
    subInkColor: '#456a5c',
    stitchColor: 'rgba(15, 61, 46, 0.35)',
    waxBg: 'radial-gradient(circle at 32% 30%, #246850 0%, #144937 54%, #092c20 100%)',
    waxTextCol: '#f5e1b1',
    outerBackdrop: '#dfe6dc',
    darkEnvelope: false,
    motif: 'song-phung',
    ribbonColor: '#0f3d2e',
    sealSymbol: '囍',
  },
  'olive-romance': {
    coverBg: 'linear-gradient(155deg, #f7f8f2 0%, #ebf0e4 58%, #dfe6d4 100%)',
    inkColor: '#313d29',
    subInkColor: '#5e6b53',
    stitchColor: 'rgba(95, 111, 82, 0.38)',
    waxBg: 'radial-gradient(circle at 32% 30%, #7d8f6d 0%, #5b6b4d 54%, #3c4832 100%)',
    waxTextCol: '#f6f5ea',
    outerBackdrop: '#e1e5da',
    darkEnvelope: false,
    motif: 'botanical',
  },
  'trang-tinh-khoi': {
    coverBg: 'linear-gradient(155deg, #ffffff 0%, #f8f7f4 55%, #efede8 100%)',
    inkColor: '#1f1c1d',
    subInkColor: '#6d6567',
    stitchColor: 'rgba(138, 124, 116, 0.34)',
    waxBg: 'radial-gradient(circle at 32% 30%, #e7c5c9 0%, #c8989e 54%, #9a6c72 100%)',
    waxTextCol: '#fff9fa',
    outerBackdrop: '#eceae6',
    darkEnvelope: false,
    motif: 'classic',
  },
  'co-dien-tinh-khoi': {
    coverBg: 'linear-gradient(155deg, #fcfaf6 0%, #f3ede2 55%, #e8dfd0 100%)',
    inkColor: '#261f1d',
    subInkColor: '#6b5e57',
    stitchColor: 'rgba(168, 131, 75, 0.42)',
    waxBg: 'radial-gradient(circle at 32% 30%, #d4af72 0%, #a8834b 54%, #74562a 100%)',
    waxTextCol: '#fff7e6',
    outerBackdrop: '#e6dfd3',
    darkEnvelope: false,
    motif: 'classic',
  },
  'net-hoa-mau-nuoc': {
    coverBg: 'radial-gradient(circle at 20% 20%, #fdeaf0 0%, transparent 50%), radial-gradient(circle at 82% 76%, #f5ccd7 0%, transparent 52%), linear-gradient(155deg, #fff8fa 0%, #f9e4ea 60%, #f1d4dc 100%)',
    inkColor: '#4a2330',
    subInkColor: '#7f5362',
    stitchColor: 'rgba(203, 122, 140, 0.42)',
    waxBg: 'radial-gradient(circle at 32% 30%, #f08ca2 0%, #d15b75 54%, #9c334a 100%)',
    waxTextCol: '#fff4f7',
    outerBackdrop: '#f0dde3',
    darkEnvelope: false,
    motif: 'classic',
  },
  'sac-cuoi-be': {
    coverBg: 'linear-gradient(155deg, #f6efe7 0%, #ede2d5 55%, #e3d5c5 100%)',
    inkColor: '#3a2428',
    subInkColor: '#73585c',
    stitchColor: 'rgba(182, 138, 102, 0.45)',
    waxBg: 'radial-gradient(circle at 32% 30%, #f07486 0%, #d4485c 52%, #a32c3f 100%)',
    waxTextCol: '#f9e3b8',
    outerBackdrop: '#e9e2da',
    darkEnvelope: false,
    motif: 'classic',
  },
  'sakura-dream': {
    coverBg: 'linear-gradient(155deg, #fdf3f6 0%, #f7e4ea 55%, #efd5de 100%)',
    inkColor: '#3a2428',
    subInkColor: '#73585c',
    stitchColor: 'rgba(182, 138, 102, 0.45)',
    waxBg: 'radial-gradient(circle at 32% 30%, #eb7f9f 0%, #c95276 54%, #8f2d4b 100%)',
    waxTextCol: '#fff2f7',
    outerBackdrop: '#ebdbe1',
    darkEnvelope: false,
    motif: 'classic',
  },
  'fairytale-castle': {
    coverBg: 'linear-gradient(155deg, #1b2142 0%, #13162f 55%, #0b0d1f 100%)',
    inkColor: '#fdf6ea',
    subInkColor: 'rgba(232, 224, 255, 0.78)',
    stitchColor: 'rgba(229, 190, 117, 0.48)',
    waxBg: 'radial-gradient(circle at 32% 30%, #ffe6a8 0%, #d4a652 54%, #8f6420 100%)',
    waxTextCol: '#241838',
    outerBackdrop: '#0d1022',
    darkEnvelope: true,
    motif: 'classic',
  },
  'sunset-cinema': {
    coverBg: 'linear-gradient(155deg, #4b1d14 0%, #2e110c 55%, #1d0906 100%)',
    inkColor: '#fff2e4',
    subInkColor: 'rgba(255, 214, 176, 0.82)',
    stitchColor: 'rgba(245, 168, 96, 0.45)',
    waxBg: 'radial-gradient(circle at 32% 30%, #ffb876 0%, #d46b38 54%, #8c3416 100%)',
    waxTextCol: '#fff8ec',
    outerBackdrop: '#1a0a07',
    darkEnvelope: true,
    motif: 'classic',
  },
  'indochine-jade': {
    coverBg: 'linear-gradient(155deg, #12382e 0%, #0b241d 55%, #061611 100%)',
    inkColor: '#fcf3dc',
    subInkColor: 'rgba(245, 216, 143, 0.85)',
    stitchColor: 'rgba(218, 179, 100, 0.5)',
    waxBg: 'radial-gradient(circle at 32% 30%, #f5d88f 0%, #c69642 54%, #825b19 100%)',
    waxTextCol: '#0d261f',
    outerBackdrop: '#071713',
    darkEnvelope: true,
    motif: 'song-phung',
    sealSymbol: '囍',
  },
  'obsidian-nocturne': {
    coverBg: 'linear-gradient(155deg, #1b1b22 0%, #101015 58%, #07070a 100%)',
    inkColor: '#faf6ec',
    subInkColor: 'rgba(223, 209, 180, 0.78)',
    stitchColor: 'rgba(223, 209, 180, 0.4)',
    waxBg: 'radial-gradient(circle at 32% 30%, #f7ebd2 0%, #cbb486 54%, #836d45 100%)',
    waxTextCol: '#121218',
    outerBackdrop: '#050507',
    darkEnvelope: true,
    motif: 'classic',
  },
  'midnight-vinyl': {
    coverBg: 'linear-gradient(155deg, #3f241c 0%, #271611 58%, #180c09 100%)',
    inkColor: '#fcf1e2',
    subInkColor: 'rgba(247, 202, 152, 0.8)',
    stitchColor: 'rgba(219, 150, 91, 0.46)',
    waxBg: 'radial-gradient(circle at 32% 30%, #f5b880 0%, #c25c3a 54%, #7a2915 100%)',
    waxTextCol: '#fff7eb',
    outerBackdrop: '#130b09',
    darkEnvelope: true,
    motif: 'classic',
  },
  'coastal-boarding': {
    coverBg: 'linear-gradient(155deg, #ffffff 0%, #eef6fc 55%, #dbeaf8 100%)',
    inkColor: '#153452',
    subInkColor: '#436e96',
    stitchColor: 'rgba(43, 108, 176, 0.35)',
    waxBg: 'radial-gradient(circle at 32% 30%, #4d90d6 0%, #1c538a 54%, #103256 100%)',
    waxTextCol: '#fff8de',
    outerBackdrop: '#e3eff9',
    darkEnvelope: false,
    motif: 'classic',
  },
  'lavender-moonlight': {
    coverBg: 'linear-gradient(155deg, #271e40 0%, #19132b 58%, #0f0a1c 100%)',
    inkColor: '#faf5ff',
    subInkColor: 'rgba(216, 204, 242, 0.82)',
    stitchColor: 'rgba(201, 178, 236, 0.44)',
    waxBg: 'radial-gradient(circle at 32% 30%, #ebceff 0%, #9b78cf 54%, #614191 100%)',
    waxTextCol: '#fff9ff',
    outerBackdrop: '#100b1c',
    darkEnvelope: true,
    motif: 'classic',
  },
  default: {
    coverBg: 'linear-gradient(155deg, #fcf7ef 0%, #f3eadc 55%, #eadcc9 100%)',
    inkColor: '#3a2428',
    subInkColor: '#73585c',
    stitchColor: 'rgba(182, 138, 102, 0.45)',
    waxBg: 'radial-gradient(circle at 32% 30%, #c84b60 0%, #98283b 54%, #6a1322 100%)',
    waxTextCol: '#f9e3b8',
    outerBackdrop: '#e9e2da',
    darkEnvelope: false,
    motif: 'classic',
  },
};

// Tactile 3D Luxury Stationery Cover (matches ZenLove leather/cotton embossed wax-seal opening)
export default function OpeningOverlay() {
  const { wedding, theme, scenePhase, openInvitation, isTemplatePreview, desktopViewportMode, guestName } = useWedding();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 35 });

  if (scenePhase === 'world') return null;

  const isOpening = scenePhase === 'opening';
  const topLabel = wedding.opening?.topLabel || 'A LOVE LETTER FROM';
  const buttonLabel = wedding.opening?.buttonLabel || 'Mở Thiệp';
  const initials = wedding.couple.initials || 'M & B';

  const finish = COVER_FINISHES[theme.id] || COVER_FINISHES.default;
  const { coverBg, inkColor, subInkColor, stitchColor, waxBg, waxTextCol, darkEnvelope, motif, ribbonColor, sealSymbol } = finish;

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - y) * 9,
      ry: (x - 0.5) * 11,
      gx: x * 100,
      gy: y * 100,
    });
  };

  const handleReset = () => setTilt({ rx: 0, ry: 0, gx: 50, gy: 35 });

  const frameWidth = isTemplatePreview && desktopViewportMode === 'mobile-frame' ? 430 : 460;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 35,
        background: isTemplatePreview ? '#eff0f3' : finish.outerBackdrop,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'clamp(12px, 2vw, 24px)',
        opacity: isOpening ? 0 : 1,
        transform: isOpening ? 'scale(1.06)' : 'scale(1)',
        transition: 'opacity 1.15s cubic-bezier(0.22, 1, 0.36, 1), transform 1.25s cubic-bezier(0.22, 1, 0.36, 1)',
        pointerEvents: isOpening ? 'none' : 'auto',
      }}
    >
      {/* Tactile 3D Stationery Cover Folio */}
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleReset}
        onClick={openInvitation}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') openInvitation();
        }}
        aria-label="Mở thiệp cưới"
        style={{
          width: '100%',
          maxWidth: frameWidth,
          height: 'min(92vh, 760px)',
          borderRadius: 16,
          position: 'relative',
          overflow: 'hidden',
          cursor: 'pointer',
          background: coverBg,
          color: inkColor,
          boxShadow: darkEnvelope
            ? '0 32px 80px rgba(18, 4, 8, 0.55), inset 0 1px 0 rgba(255,255,255,0.12)'
            : '0 28px 72px rgba(45, 30, 26, 0.22), inset 0 1px 0 rgba(255,255,255,0.85)',
          transform: `perspective(1400px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: 'transform 0.22s ease-out',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: 'clamp(36px, 6vh, 64px) 28px clamp(32px, 5vh, 52px)',
          userSelect: 'none',
        }}
      >
        {/* Realistic Organic Paper / Leather Grain SVG Noise Overlay */}
        <svg
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            opacity: darkEnvelope ? 0.22 : 0.14,
            mixBlendMode: darkEnvelope ? 'overlay' : 'multiply',
            pointerEvents: 'none',
          }}
        >
          <filter id="tactileGrain">
            <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="4" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#tactileGrain)" />
        </svg>

        {/* Heritage Song Hỷ Watermark Pattern (Crimson / Song Phụng) */}
        {(motif === 'song-hy' || motif === 'song-phung') && (
          <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
            <div
              style={{
                position: 'absolute',
                top: -28,
                left: -22,
                fontSize: '12rem',
                fontWeight: 700,
                lineHeight: 1,
                color: motif === 'song-hy' ? 'rgba(255,255,255,0.06)' : 'rgba(15,61,46,0.055)',
                transform: 'rotate(-24deg)',
              }}
            >
              囍
            </div>
            <div
              style={{
                position: 'absolute',
                bottom: -36,
                right: -18,
                fontSize: '13rem',
                fontWeight: 700,
                lineHeight: 1,
                color: motif === 'song-hy' ? 'rgba(255,255,255,0.06)' : 'rgba(15,61,46,0.055)',
                transform: 'rotate(-24deg)',
              }}
            >
              囍
            </div>
          </div>
        )}

        {/* Dynamic Studio Light Sheen following Cursor */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,${
              darkEnvelope ? '0.11' : '0.42'
            }), transparent 58%)`,
            pointerEvents: 'none',
          }}
        />

        {/* Delicate Hairline Inset Border */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 14,
            border: `1px solid ${stitchColor}`,
            borderRadius: 10,
            pointerEvents: 'none',
          }}
        />

        {/* Top Couple Monogram Header on Envelope Flap */}
        <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', marginTop: '4.5vh' }}>
          <h1
            className="font-script"
            style={{
              fontSize: 'clamp(2.35rem, 5.2vw, 3.15rem)',
              fontWeight: 600,
              color: inkColor,
              lineHeight: 1.15,
            }}
          >
            {wedding.couple.bride} &amp; {wedding.couple.groom}
          </h1>
        </div>

        {/* Center Curved Stitched Envelope Flap Seam OR Emerald Ribbon + Embossed Molten Wax Seal */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '12px 0',
          }}
        >
          {ribbonColor && (
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: -28,
                right: -28,
                height: 44,
                background: ribbonColor,
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.2), 0 6px 18px rgba(15, 61, 46, 0.22)',
              }}
            />
          )}
          {/* Curved Stitched Seam SVG */}
          <svg
            viewBox="0 0 460 110"
            style={{
              position: 'absolute',
              left: -28,
              right: -28,
              width: 'calc(100% + 56px)',
              height: 110,
              pointerEvents: 'none',
            }}
          >
            <path
              d="M 0 18 L 148 18 Q 182 18 202 52 Q 230 92 258 52 Q 278 18 312 18 L 460 18"
              fill="none"
              stroke={stitchColor}
              strokeWidth="1.5"
            />
            <path
              d="M 0 25 L 148 25 Q 178 25 198 58 Q 230 99 262 58 Q 282 25 312 25 L 460 25"
              fill="none"
              stroke={stitchColor}
              strokeWidth="1.2"
              strokeDasharray="5 5"
            />
          </svg>

          {/* Sculpted Molten Wax Seal with 3D Relief */}
          <div
            style={{
              width: 106,
              height: 106,
              borderRadius: '48% 52% 50% 50% / 52% 48% 52% 48%',
              background: waxBg,
              boxShadow:
                '0 14px 28px rgba(0,0,0,0.38), inset 0 3px 6px rgba(255,255,255,0.45), inset 0 -6px 12px rgba(0,0,0,0.28)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              transform: isOpening ? 'scale(1.22) rotate(12deg)' : 'scale(1)',
              transition: 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {/* Outer Molded Rim */}
            <div
              style={{
                width: 80,
                height: 80,
                borderRadius: '50%',
                border: `2px solid ${waxTextCol}`,
                opacity: 0.88,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: 'inset 0 2px 5px rgba(0,0,0,0.28), 0 1px 2px rgba(255,255,255,0.3)',
              }}
            >
              <span
                className="font-display"
                style={{
                  fontSize: sealSymbol ? '2.1rem' : '1.5rem',
                  fontWeight: 700,
                  letterSpacing: sealSymbol ? '0' : '0.06em',
                  color: waxTextCol,
                  textShadow: '0 1px 2px rgba(0,0,0,0.25)',
                }}
              >
                {sealSymbol || initials}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Invitation Greeting + Button */}
        <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <div>
            <p
              style={{
                fontSize: '0.74rem',
                letterSpacing: '0.28em',
                textTransform: 'uppercase',
                color: subInkColor,
              }}
            >
              Trân Trọng Kính Mời
            </p>
            <p
              className="font-script"
              style={{
                fontSize: 'clamp(1.85rem, 3.6vw, 2.2rem)',
                color: inkColor,
                marginTop: 6,
                textAlign: 'center',
                lineHeight: 1.2,
              }}
            >
              {guestName || 'Quý Khách'}
            </p>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openInvitation();
            }}
            className="btn-gold-shimmer"
            style={{
              padding: '12px 36px',
              fontSize: '0.82rem',
              letterSpacing: '0.2em',
            }}
          >
            <span>{buttonLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
