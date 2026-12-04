import React, { useEffect, useState } from 'react';
import { ArrowLeft, Smartphone, Monitor, QrCode, X, Heart, Play, Pause, Pencil } from 'lucide-react';
import QRCode from 'qrcode';
import { useWedding } from '../../context/WeddingContext';

// ZenLove Dual-Viewport Preview Shell (Clean Studio Canvas + Left Action Pills + Bottom-Right QR)
export default function DualViewportPreviewShell({ children }) {
  const {
    isTemplatePreview,
    navigateTo,
    wedding,
    desktopViewportMode,
    setDesktopViewportMode,
    openCreatorWithTemplate,
    liked,
    likesCount,
    toggleLike,
    autoScrolling,
    setAutoScrolling,
    scenePhase,
  } = useWedding();

  const [qrUrl, setQrUrl] = useState('');
  const [showQrCard, setShowQrCard] = useState(true);

  const inviteUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/invite/${wedding.slug}` : '';

  useEffect(() => {
    if (!isTemplatePreview || !inviteUrl) return;
    QRCode.toDataURL(inviteUrl, { width: 280, margin: 1 })
      .then(setQrUrl)
      .catch(() => {});
  }, [isTemplatePreview, inviteUrl]);

  if (!isTemplatePreview) {
    return <>{children}</>;
  }

  const isPhoneFrame = desktopViewportMode === 'mobile-frame';

  return (
    <div
      style={{
        minHeight: '100vh',
        background: isPhoneFrame ? '#eff0f3' : 'var(--bg-deep)',
        position: 'relative',
      }}
    >
      {/* Left Floating Studio Pills (Exact ZenLove Preview UX) */}
      <div
        className="zen-left-preview-pills"
        style={{
          position: 'fixed',
          top: 28,
          left: 'max(14px, calc(50% - 426px))',
          zIndex: 55,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: 9,
        }}
      >
        <button
          type="button"
          onClick={() => openCreatorWithTemplate(wedding.slug)}
          style={{
            padding: '9px 18px',
            borderRadius: 999,
            border: 'none',
            background: '#eb4d63',
            color: '#fff',
            fontSize: '0.82rem',
            fontWeight: 600,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            cursor: 'pointer',
            boxShadow: '0 8px 20px rgba(235, 77, 99, 0.35)',
          }}
        >
          <Pencil size={13} />
          <span>Dùng mẫu này</span>
        </button>

        <button
          type="button"
          onClick={toggleLike}
          style={grayPillStyle(liked)}
        >
          <Heart size={13} fill={liked ? '#ff7a90' : 'none'} />
          <span>Yêu thích ({likesCount})</span>
        </button>

        <button
          type="button"
          onClick={() => setDesktopViewportMode(isPhoneFrame ? 'cinematic-wide' : 'mobile-frame')}
          style={grayPillStyle(false)}
        >
          {isPhoneFrame ? <Monitor size={13} /> : <Smartphone size={13} />}
          <span>{isPhoneFrame ? 'Mở rộng toàn màn hình' : 'Thu gọn khung ĐT'}</span>
        </button>

        {scenePhase === 'world' && (
          <button
            type="button"
            onClick={() => setAutoScrolling(!autoScrolling)}
            style={grayPillStyle(autoScrolling)}
          >
            {autoScrolling ? <Pause size={13} /> : <Play size={13} />}
            <span>{autoScrolling ? 'Tạm dừng cuộn' : 'Tự động cuộn'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => navigateTo('templates')}
          style={grayPillStyle(false)}
        >
          <ArrowLeft size={13} />
          <span>Kho mẫu</span>
        </button>
      </div>

      {/* Centered Keepsake Phone Frame OR Full-Width Layout */}
      <div
        style={
          isPhoneFrame
            ? {
                maxWidth: 460,
                margin: '0 auto',
                minHeight: '100vh',
                background: 'var(--bg-deep)',
                boxShadow: '0 0 60px rgba(20, 12, 16, 0.16)',
                position: 'relative',
                zIndex: 10,
              }
            : {
                position: 'relative',
                zIndex: 10,
              }
        }
      >
        {children}
      </div>

      {/* Bottom-Right QR Mobile Handoff Card */}
      {showQrCard && qrUrl && (
        <div
          className="hide-qr-mobile"
          style={{
            position: 'fixed',
            bottom: 20,
            right: 22,
            zIndex: 55,
            borderRadius: 16,
            padding: '12px 12px 10px',
            background: '#ffffff',
            color: '#2b2124',
            boxShadow: '0 14px 36px rgba(0, 0, 0, 0.14)',
            textAlign: 'center',
            width: 146,
          }}
        >
          <button
            type="button"
            aria-label="Đóng QR"
            onClick={() => setShowQrCard(false)}
            style={{
              position: 'absolute',
              top: -8,
              right: -8,
              width: 24,
              height: 24,
              borderRadius: '50%',
              border: '1px solid #e6e0e2',
              background: '#fff',
              color: '#5a4e52',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 6px rgba(0,0,0,0.12)',
            }}
          >
            <X size={12} />
          </button>
          <div style={{ fontSize: '0.68rem', color: '#6b5f63', marginBottom: 4 }}>Quét mã QR để</div>
          <img src={qrUrl} alt="QR Mobile Preview" style={{ width: 96, height: 96, margin: '0 auto 4px', display: 'block' }} />
          <div style={{ fontSize: '0.68rem', color: '#6b5f63', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 3 }}>
            <QrCode size={10} /> xem trên điện thoại
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 960px) {
          .zen-left-preview-pills {
            left: 8px !important;
            gap: 6px !important;
          }
          .zen-left-preview-pills button {
            padding: 6px 10px !important;
            font-size: 0.69rem !important;
            max-width: 142px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
          .hide-qr-mobile {
            right: 10px !important;
            width: 122px !important;
            padding: 10px 8px 8px !important;
          }
          .hide-qr-mobile img {
            width: 78px !important;
            height: 78px !important;
          }
        }
        @media (max-width: 680px) {
          .hide-qr-mobile { display: none !important; }
          .zen-left-preview-pills {
            left: 10px !important;
            top: 10px !important;
            flex-direction: row !important;
            flex-wrap: wrap !important;
            max-width: calc(100vw - 72px);
          }
        }
      `}</style>
    </div>
  );
}

const grayPillStyle = (active) => ({
  padding: '8px 15px',
  borderRadius: 999,
  border: 'none',
  background: active ? 'rgba(235, 77, 99, 0.9)' : 'rgba(115, 118, 125, 0.85)',
  backdropFilter: 'blur(8px)',
  color: '#fff',
  fontSize: '0.78rem',
  fontWeight: 500,
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  cursor: 'pointer',
  boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
});
