import React, { useState } from 'react';
import { Sun, Moon, Heart, Sparkles, UserCheck, Menu, X } from 'lucide-react';
import { useWedding } from '../../context/WeddingContext';

export default function PlatformNavbar() {
  const {
    routePage,
    navigateTo,
    platformTheme,
    setPlatformTheme,
    openCreatorWithTemplate,
    activeAccount,
    myWeddings,
    setWorkspaceOpen,
  } = useWedding();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isDark = platformTheme === 'dark';

  const bgPill = isDark ? 'rgba(20, 18, 22, 0.9)' : 'rgba(255, 255, 255, 0.94)';
  const textCol = isDark ? '#f4eff2' : '#241c1f';
  const borderCol = isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(24, 20, 22, 0.08)';

  const links = [
    { id: 'home', label: 'Trang chủ' },
    { id: 'templates', label: 'Mẫu thiệp' },
    { id: 'music', label: 'Kho nhạc' },
    { id: 'pricing', label: 'Gói dịch vụ' },
  ];

  const handleNav = (id) => {
    setMobileMenuOpen(false);
    navigateTo(id);
  };

  return (
    <header
      style={{
        position: 'sticky',
        top: 12,
        zIndex: 50,
        maxWidth: 1180,
        margin: '0 auto',
        padding: '0 12px',
      }}
    >
      <div
        style={{
          background: bgPill,
          backdropFilter: 'blur(16px)',
          border: `1px solid ${borderCol}`,
          borderRadius: 999,
          padding: '8px 12px 8px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          boxShadow: isDark ? '0 14px 36px rgba(0,0,0,0.4)' : '0 12px 32px rgba(20, 12, 16, 0.08)',
        }}
      >
        {/* Brand Emblem */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: textCol,
            flexShrink: 0,
          }}
        >
          <span
            style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #f15b72, #d83a54)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              boxShadow: '0 4px 12px rgba(232, 76, 97, 0.35)',
            }}
          >
            <Heart size={14} fill="currentColor" />
          </span>
          <span style={{ fontWeight: 700, fontSize: '1rem', letterSpacing: '-0.02em' }}>
            Eternal<span style={{ color: '#e84c61' }}>Love</span>
          </span>
        </button>

        {/* Desktop Nav Links */}
        <nav className="platform-nav-desktop" style={{ display: 'flex', alignItems: 'center', gap: 'clamp(6px, 2vw, 22px)' }}>
          {links.map((l) => {
            const active = routePage === l.id;
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => handleNav(l.id)}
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
                handleNav('home');
                setTimeout(() => document.getElementById('guide-section')?.scrollIntoView({ behavior: 'smooth' }), 150);
              }
            }}
            style={{
              fontSize: '0.88rem',
              fontWeight: 500,
              color: textCol,
              textDecoration: 'none',
              padding: '6px 8px',
              whiteSpace: 'nowrap',
            }}
          >
            Hướng dẫn
          </a>
        </nav>

        {/* Actions: Desktop Full + Mobile Compact */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexShrink: 0 }}>
          <button
            type="button"
            onClick={() => setWorkspaceOpen(true)}
            title="Chuyển tài khoản & xem thiệp riêng của bạn"
            style={{
              padding: '6px 10px',
              borderRadius: 999,
              border: `1px solid ${borderCol}`,
              background: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(232,76,97,0.06)',
              color: textCol,
              fontSize: '0.76rem',
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              whiteSpace: 'nowrap',
              cursor: 'pointer',
            }}
          >
            <UserCheck size={14} color="#e84c61" />
            <span className="platform-nav-desktop">{activeAccount?.name || 'Tài khoản'}</span>
            <span
              style={{
                padding: '1px 6px',
                borderRadius: 999,
                background: '#e84c61',
                color: '#fff',
                fontSize: '0.68rem',
                fontWeight: 700,
              }}
            >
              {myWeddings.length}
            </span>
          </button>

          <button
            type="button"
            className="platform-nav-desktop"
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
              padding: '8px 13px',
              borderRadius: 999,
              border: 'none',
              background: 'linear-gradient(135deg, #f25e74, #dc3b54)',
              color: '#fff',
              fontSize: '0.8rem',
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              whiteSpace: 'nowrap',
              cursor: 'pointer',
              boxShadow: '0 6px 18px rgba(232, 76, 97, 0.32)',
            }}
          >
            <Sparkles size={13} />
            <span className="platform-cta-full">Tạo thiệp ngay</span>
            <span className="platform-cta-short">Tạo thiệp</span>
          </button>

          <button
            type="button"
            className="platform-mobile-toggle"
            aria-label="Mở menu điều hướng"
            onClick={() => setMobileMenuOpen((v) => !v)}
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              border: `1px solid ${borderCol}`,
              background: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)',
              color: textCol,
              display: 'none',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            {mobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <div
          className="platform-mobile-drawer"
          style={{
            marginTop: 8,
            borderRadius: 20,
            padding: 14,
            background: isDark ? 'rgba(20, 18, 24, 0.98)' : '#ffffff',
            border: `1px solid ${borderCol}`,
            boxShadow: '0 20px 44px rgba(0,0,0,0.2)',
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          {links.map((l) => {
            const active = routePage === l.id;
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => handleNav(l.id)}
                style={{
                  textAlign: 'left',
                  padding: '10px 12px',
                  borderRadius: 12,
                  border: 'none',
                  background: active ? 'rgba(232,76,97,0.12)' : 'transparent',
                  color: active ? '#e84c61' : textCol,
                  fontWeight: active ? 700 : 500,
                  fontSize: '0.92rem',
                  cursor: 'pointer',
                }}
              >
                {l.label}
              </button>
            );
          })}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, marginTop: 4, borderTop: `1px solid ${borderCol}` }}>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setWorkspaceOpen(true);
              }}
              style={{
                padding: '8px 12px',
                borderRadius: 999,
                border: `1px solid ${borderCol}`,
                background: 'transparent',
                color: textCol,
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Tài khoản: {activeAccount?.name} ({myWeddings.length})
            </button>
            <button
              type="button"
              onClick={() => setPlatformTheme(isDark ? 'light' : 'dark')}
              style={{
                padding: '8px 12px',
                borderRadius: 999,
                border: `1px solid ${borderCol}`,
                background: 'transparent',
                color: textCol,
                fontSize: '0.8rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                cursor: 'pointer',
              }}
            >
              {isDark ? <Sun size={14} /> : <Moon size={14} />}
              <span>{isDark ? 'Sáng' : 'Tối'}</span>
            </button>
          </div>
        </div>
      )}

      <style>{`
        .platform-cta-short { display: none; }
        @media (max-width: 900px) {
          .platform-nav-desktop { display: none !important; }
          .platform-mobile-toggle { display: inline-flex !important; }
          .platform-cta-full { display: none; }
          .platform-cta-short { display: inline; }
        }
      `}</style>
    </header>
  );
}
