import React from 'react';
import {
  Home,
  MailOpen,
  CalendarHeart,
  Heart,
  Images,
  MapPin,
  MessageCircleHeart,
  CheckSquare,
} from 'lucide-react';
import { useWedding } from '../../context/WeddingContext';

export default function FloatingNavRail() {
  const { wedding, activeSection, scrollToSection, setRsvpOpen, scenePhase } = useWedding();

  if (scenePhase !== 'world') return null;

  const vis = wedding.visibleSections || {};
  const navItems = [
    { id: 'hero', label: 'Trang chủ', icon: Home, show: true },
    { id: 'invitation-card', label: 'Thiệp mời', icon: MailOpen, show: true },
    { id: 'details', label: 'Lịch trình', icon: CalendarHeart, show: vis.details !== false },
    { id: 'story', label: 'Chuyện tình', icon: Heart, show: vis.story !== false },
    { id: 'gallery', label: 'Album', icon: Images, show: vis.gallery !== false },
    { id: 'location', label: 'Địa điểm', icon: MapPin, show: vis.location !== false },
    { id: 'wishes', label: 'Lời chúc', icon: MessageCircleHeart, show: vis.wishes !== false },
  ].filter((item) => item.show);

  return (
    <>
      <nav
        aria-label="Điều hướng thiệp cưới"
        className="floating-nav-desktop glass-panel"
        style={{
          position: 'fixed',
          left: 20,
          top: '50%',
          transform: 'translateY(-50%)',
          zIndex: 40,
          borderRadius: 999,
          padding: '14px 8px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 6,
        }}
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToSection(item.id)}
              title={item.label}
              style={{
                width: 60,
                padding: '7px 4px',
                borderRadius: 16,
                border: active ? '1px solid var(--border-gold)' : '1px solid transparent',
                background: active ? 'rgba(212, 175, 114, 0.22)' : 'transparent',
                color: active ? 'var(--accent-gold-bright)' : 'var(--text-muted-dark)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
                cursor: 'pointer',
                transition: 'all 0.25s ease',
              }}
            >
              <Icon size={17} strokeWidth={1.6} />
              <span style={{ fontSize: '0.61rem', fontWeight: active ? 600 : 400, lineHeight: 1.1 }}>
                {item.label}
              </span>
            </button>
          );
        })}

        <div style={{ width: 28, height: 1, background: 'var(--border-gold)', margin: '4px 0' }} />

        <button
          type="button"
          onClick={() => setRsvpOpen(true)}
          title="Xác nhận tham dự"
          style={{
            width: 60,
            padding: '7px 4px',
            borderRadius: 16,
            border: '1px solid rgba(244, 217, 166, 0.5)',
            background: 'rgba(212, 175, 114, 0.24)',
            color: '#fff',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 3,
            cursor: 'pointer',
          }}
        >
          <CheckSquare size={15} />
          <span style={{ fontSize: '0.61rem', fontWeight: 600 }}>RSVP</span>
        </button>
      </nav>

      {/* Mobile Bottom Dock */}
      <nav
        aria-label="Điều hướng di động"
        className="floating-nav-mobile glass-panel"
        style={{
          position: 'fixed',
          left: 12,
          right: 12,
          bottom: 12,
          zIndex: 40,
          borderRadius: 999,
          padding: '8px 12px',
          display: 'none',
          alignItems: 'center',
          justifyContent: 'space-around',
          gap: 4,
        }}
      >
        {navItems
          .filter((i) => ['hero', 'story', 'gallery', 'location'].includes(i.id))
          .map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                style={{
                  border: 'none',
                  background: active ? 'rgba(212, 175, 114, 0.22)' : 'transparent',
                  color: active ? 'var(--accent-gold-bright)' : 'var(--text-muted-dark)',
                  borderRadius: 14,
                  padding: '6px 10px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 2,
                  cursor: 'pointer',
                }}
              >
                <Icon size={16} />
                <span style={{ fontSize: '0.62rem' }}>{item.label}</span>
              </button>
            );
          })}

        <button
          type="button"
          onClick={() => setRsvpOpen(true)}
          style={{
            border: '1px solid rgba(244, 217, 166, 0.6)',
            background: 'linear-gradient(135deg, var(--accent-gold-bright), var(--accent-gold))',
            color: '#24171a',
            borderRadius: 999,
            padding: '7px 14px',
            fontSize: '0.72rem',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          RSVP
        </button>
      </nav>

      <style>{`
        @media (max-width: 1024px) {
          .floating-nav-desktop { display: none !important; }
          .floating-nav-mobile { display: flex !important; }
        }
      `}</style>
    </>
  );
}
