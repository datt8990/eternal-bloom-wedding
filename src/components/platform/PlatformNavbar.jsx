import React from 'react';
import { Sun, Moon, Heart, Sparkles } from 'lucide-react';
import { useWedding } from '../../context/WeddingContext';

export default function PlatformNavbar() {
  const { routePage, navigateTo, platformTheme, setPlatformTheme, openCreatorWithTemplate } = useWedding();
  const isDark = platformTheme === 'dark';

  const bgPill = isDark ? 'rgba(20, 18, 22, 0.85)' : 'rgba(255, 255, 255, 0.9)';
  const textCol = isDark ? '#f4eff2' : '#241c1f';
  const borderCol = isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(24, 20, 22, 0.08)';

  const links = [
    { id: 'home', label: 'Trang chủ' },
    { id: 'templates', label: 'Mẫu thiệp' },
    { id: 'music', label: 'Kho nhạc' },
    { id: 'pricing', label: 'Gói dịch vụ' },
  ];

  return (
    <header
      style={{
        position: 'sticky',
        top: 14,
        zIndex: 50,
        maxWidth: 1180,
        margin: '0 auto',
        padding: '0 16px',
      }}
    >
      <div
        style={{
          background: bgPill,
          backdropFilter: 'blur(16px)',
          border: `1px solid ${borderCol}`,
          borderRadius: 999,
          padding: '9px 14px 9px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          boxShadow: isDark ? '0 14px 36px rgba(0,0,0,0.4)' : '0 12px 32px rgba(20, 12, 16, 0.08)',
        }}
      >
        {/* Brand Emblem */}
        <button
          type="button"
          onClick={() => navigateTo('home')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 9,
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: textCol,
          }}
        >
          <span
            style={{
              width: 30,
              height: 30,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #f15b72, #d83a54)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              boxShadow: '0 4px 12px rgba(232, 76, 97, 0.35)',
            }}
          >
            <Heart size={15} fill="currentColor" />
          </span>
          <span style={{ fontWeight: 700, fontSize: '1.05rem', letterSpacing: '-0.02em' }}>
            Eternal<span style={{ color: '#e84c61' }}>Love</span>
          </span>
        </button>

        {/* Nav Links */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: 'clamp(6px, 2vw, 22px)' }}>
          {links.map((l) => {
            const active = routePage === l.id;
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => navigateTo(l.id)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '0.88rem',
                  fontWeight: active ? 600 : 500,
                  color: active ? '#e84c61' : textCol,
                  cursor: 'pointer',
                  padding: '6px 8px',
                  whiteSpace: 'nowrap',
                  transition: 'color 0.2s ease',
                }}
              >
                {l.label}
              </button>
            );
          })}
          <a
            href="#guide-section"
            onClick={(e) => {
              if (routePage !== 'home') {
                e.preventDefault();
                navigateTo('home');
                setTimeout(() => document.getElementById('guide-section')?.scrollIntoView({ behavior: 'smooth' }), 150);
              }
            }}
            className="hide-on-xs"
            style={{
              fontSize: '0.88rem',
              fontWeight: 500,
              color: textCol,
              textDecoration: 'none',
              padding: '6px 8px',
            }}
          >
            Hướng dẫn
          </a>
        </nav>

        {/* Actions: Theme Toggle + CTA */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            type="button"
            onClick={() => setPlatformTheme(isDark ? 'light' : 'dark')}
            aria-label="Đổi giao diện Sáng / Tối"
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              border: `1px solid ${borderCol}`,
              background: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)',
              color: textCol,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          <button
            type="button"
            onClick={() => openCreatorWithTemplate('minh-anh-quoc-bao')}
            style={{
              padding: '9px 18px',
              borderRadius: 999,
              border: 'none',
              background: 'linear-gradient(135deg, #f25e74, #dc3b54)',
              color: '#fff',
              fontSize: '0.84rem',
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              whiteSpace: 'nowrap',
              cursor: 'pointer',
              boxShadow: '0 6px 18px rgba(232, 76, 97, 0.32)',
            }}
          >
            <Sparkles size={14} />
            <span>Tạo thiệp ngay</span>
          </button>
        </div>
      </div>

      <style>{`
        @media (max-width: 680px) {
          .hide-on-xs { display: none !important; }
        }
      `}</style>
    </header>
  );
}
