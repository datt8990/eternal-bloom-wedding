import React, { useEffect, useState } from 'react';
import { Heart, Gift, MailOpen, Send, Play, Pause } from 'lucide-react';
import { useWedding } from '../../context/WeddingContext';

// ZenLove-Style Floating Danmaku Wish Bubbles + Bottom Guest Interaction Dock
export default function GuestBottomInteractionBar() {
  const {
    scenePhase,
    wishes,
    submitWish,
    setRsvpOpen,
    setGiftModalOpen,
    liked,
    likesCount,
    toggleLike,
    autoScrolling,
    setAutoScrolling,
    isTemplatePreview,
    desktopViewportMode,
  } = useWedding();

  const isPhoneLayout = isTemplatePreview && desktopViewportMode === 'mobile-frame';

  const [quickWish, setQuickWish] = useState('');
  const [danmakuIdx, setDanmakuIdx] = useState(0);

  const visibleWishes = wishes.filter((w) => w.approved !== false);

  useEffect(() => {
    if (visibleWishes.length === 0 || scenePhase !== 'world') return;
    const id = setInterval(() => {
      setDanmakuIdx((i) => (i + 1) % visibleWishes.length);
    }, 3600);
    return () => clearInterval(id);
  }, [visibleWishes.length, scenePhase]);

  useEffect(() => {
    if (!autoScrolling || scenePhase !== 'world') return;
    const step = setInterval(() => {
      window.scrollBy({ top: 1.5, behavior: 'auto' });
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom) setAutoScrolling(false);
    }, 24);
    return () => clearInterval(step);
  }, [autoScrolling, scenePhase, setAutoScrolling]);

  if (scenePhase !== 'world') return null;

  const activeWish = visibleWishes[danmakuIdx % Math.max(1, visibleWishes.length)];

  const handleQuickWish = async (e) => {
    e.preventDefault();
    if (!quickWish.trim()) return;
    await submitWish({
      name: 'Khách mời',
      relation: 'Lời chúc nhanh',
      message: quickWish.trim(),
    });
    setQuickWish('');
  };

  return (
    <div
      style={
        isPhoneLayout
          ? {
              position: 'fixed',
              bottom: 14,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 38,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 8,
              width: 'min(428px, calc(100vw - 24px))',
            }
          : {
              position: 'fixed',
              bottom: 14,
              right: 16,
              zIndex: 38,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-end',
              gap: 8,
              maxWidth: 'calc(100vw - 32px)',
            }
      }
      className={isPhoneLayout ? 'guest-bottom-bar-phone' : 'guest-bottom-bar-wrap'}
    >
      {/* Floating Danmaku Wish Bubble */}
      {activeWish && (
        <div
          key={activeWish.id + danmakuIdx}
          className="glass-panel"
          style={{
            padding: '7px 14px',
            borderRadius: 999,
            fontSize: '0.76rem',
            color: '#fff',
            background: 'rgba(20, 12, 16, 0.72)',
            border: '1px solid rgba(212, 175, 114, 0.35)',
            maxWidth: 320,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            animation: 'fadeInDanmaku 0.6s ease',
          }}
        >
          <strong style={{ color: '#f4d9a6' }}>{activeWish.name}:</strong> {activeWish.message}
        </div>
      )}

      {/* Persistent Guest Action Capsule */}
      <div
        className="glass-panel"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          padding: '6px 10px',
          borderRadius: 999,
          background: 'rgba(20, 12, 16, 0.78)',
          border: '1px solid rgba(212, 175, 114, 0.38)',
        }}
      >
        <button
          type="button"
          onClick={() => setRsvpOpen(true)}
          title="Xác nhận tham dự RSVP"
          style={{
            padding: '6px 11px',
            borderRadius: 999,
            border: 'none',
            background: 'linear-gradient(135deg, #f25e74, #dc3b54)',
            color: '#fff',
            fontSize: '0.72rem',
            fontWeight: 700,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            cursor: 'pointer',
          }}
        >
          <MailOpen size={13} />
          <span>RSVP</span>
        </button>

        <form onSubmit={handleQuickWish} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <input
            type="text"
            value={quickWish}
            onChange={(e) => setQuickWish(e.target.value)}
            placeholder="Gửi lời chúc nhanh..."
            style={{
              width: 130,
              padding: '5px 10px',
              borderRadius: 999,
              border: '1px solid rgba(255,255,255,0.16)',
              background: 'rgba(255,255,255,0.08)',
              color: '#fff',
              fontSize: '0.74rem',
              outline: 'none',
            }}
          />
          {quickWish.trim() && (
            <button
              type="submit"
              aria-label="Gửi lời chúc"
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                border: 'none',
                background: '#d4af72',
                color: '#24171a',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <Send size={12} />
            </button>
          )}
        </form>

        <button
          type="button"
          onClick={() => setGiftModalOpen(true)}
          title="Gửi quà mừng cưới"
          style={{
            width: 32,
            height: 32,
            borderRadius: '50%',
            border: '1px solid rgba(212,175,114,0.4)',
            background: 'rgba(212,175,114,0.16)',
            color: '#f4d9a6',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <Gift size={14} />
        </button>

        <button
          type="button"
          onClick={toggleLike}
          title="Thả tim chúc phúc"
          style={{
            padding: '5px 10px',
            borderRadius: 999,
            border: '1px solid rgba(255,255,255,0.14)',
            background: liked ? 'rgba(235,88,110,0.28)' : 'rgba(255,255,255,0.06)',
            color: liked ? '#ff94a8' : '#fff',
            fontSize: '0.72rem',
            fontWeight: 600,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            cursor: 'pointer',
          }}
        >
          <Heart size={13} fill={liked ? 'currentColor' : 'none'} />
          <span>{likesCount}</span>
        </button>

        <button
          type="button"
          onClick={() => setAutoScrolling(!autoScrolling)}
          title={autoScrolling ? 'Tạm dừng cuộn tự động' : 'Tự động cuộn thiệp'}
          style={{
            width: 30,
            height: 30,
            borderRadius: '50%',
            border: '1px solid rgba(255,255,255,0.14)',
            background: autoScrolling ? 'rgba(212,175,114,0.3)' : 'rgba(255,255,255,0.06)',
            color: '#fff',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          {autoScrolling ? <Pause size={12} /> : <Play size={12} />}
        </button>
      </div>

      <style>{`
        @keyframes fadeInDanmaku {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @media (max-width: 1024px) {
          .guest-bottom-bar-wrap { bottom: 68px !important; right: 12px !important; }
        }
      `}</style>
    </div>
  );
}
