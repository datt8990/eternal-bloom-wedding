import React, { useState } from 'react';
import { Gift, Copy, Check, Heart, X, Sparkles } from 'lucide-react';
import { useWedding } from '../../context/WeddingContext';

const VIRTUAL_GIFTS = [
  { id: 'heart', name: 'Bắn Tim Hạnh Phúc', score: 999, icon: '❤️' },
  { id: 'lock', name: 'Khóa Tình Yêu', score: 1234, icon: '🔐' },
  { id: 'cake', name: 'Bánh Cưới Ngọt Ngào', score: 1580, icon: '🎂' },
  { id: 'fireworks', name: 'Pháo Hoa Chúc Mừng', score: 1980, icon: '🎆' },
  { id: 'envelope', name: 'Lì Xì May Mắn', score: 2345, icon: '🧧' },
  { id: 'car', name: 'Xe Hoa Rước Dâu', score: 9999, icon: '🚗' },
];

function BankQRCard({ account, isLight }) {
  const [copied, setCopied] = useState(false);
  if (!account || !account.accountNo) return null;

  const vietQrUrl = `https://img.vietqr.io/image/${encodeURIComponent(account.bankId || 'VCB')}-${encodeURIComponent(
    account.accountNo
  )}-compact2.png?accountName=${encodeURIComponent(account.accountHolder || '')}`;

  const copyAcc = () => {
    navigator.clipboard?.writeText(account.accountNo);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={isLight ? 'glass-ivory-card ornate-border' : 'glass-panel ornate-border'}
      style={{
        borderRadius: 24,
        padding: 24,
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 12,
      }}
    >
      <span
        style={{
          fontSize: '0.72rem',
          letterSpacing: '0.2em',
          textTransform: 'uppercase',
          fontWeight: 600,
          color: 'var(--accent-gold-bright)',
        }}
      >
        {account.label}
      </span>

      <div
        style={{
          padding: 10,
          borderRadius: 16,
          background: '#ffffff',
          border: '1px solid var(--border-gold)',
          width: 190,
          minHeight: 190,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <img
          src={vietQrUrl}
          alt={`QR ${account.bankName}`}
          style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 8 }}
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
      </div>

      <div>
        <strong style={{ display: 'block', fontSize: '1rem', color: isLight ? 'var(--text-primary)' : 'var(--text-on-dark)' }}>
          {account.bankName}
        </strong>
        <div style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--accent-gold-bright)', marginTop: 2 }}>
          {account.accountNo}
        </div>
        <div style={{ fontSize: '0.78rem', color: isLight ? 'var(--text-secondary)' : 'var(--text-muted-dark)', marginTop: 2 }}>
          {account.accountHolder}
        </div>
      </div>

      <button type="button" onClick={copyAcc} className="btn-glass-outline" style={{ padding: '7px 16px', fontSize: '0.76rem', color: isLight ? 'var(--text-primary)' : 'var(--text-on-dark)' }}>
        {copied ? <Check size={14} /> : <Copy size={14} />}
        <span>{copied ? 'Đã sao chép STK!' : 'Sao chép số tài khoản'}</span>
      </button>
    </div>
  );
}

export function GiftAndVietQRSection() {
  const { wedding, theme, setGiftModalOpen } = useWedding();
  if (wedding.visibleSections?.giftBox === false) return null;

  const isLight = theme.paperTone === 'light-beige';

  return (
    <section id="gift-box" className="wedding-section" style={{ paddingTop: 48, paddingBottom: 48 }}>
      <div style={{ textAlign: 'center', marginBottom: 38 }}>
        <span className="section-kicker">Wedding Gift</span>
        <h2 className="section-heading" style={{ color: isLight ? 'var(--text-primary)' : 'var(--text-on-dark)' }}>
          Hộp Mừng Cưới &amp; Quà Chúc Phúc
        </h2>
        <p style={{ color: isLight ? 'var(--text-secondary)' : 'var(--text-muted-dark)', maxWidth: 540, margin: '10px auto 0', fontSize: '0.92rem' }}>
          Nếu Quý khách ở xa không thể chung vui trực tiếp, có thể gửi lời chúc và mừng cưới qua mã VietQR bên dưới.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))', gap: 22, maxWidth: 740, margin: '0 auto 24px' }}>
        <BankQRCard account={wedding.bankAccounts?.groom} isLight={isLight} />
        <BankQRCard account={wedding.bankAccounts?.bride} isLight={isLight} />
      </div>

      <div style={{ textAlign: 'center' }}>
        <button type="button" onClick={() => setGiftModalOpen(true)} className="btn-gold-shimmer">
          <Gift size={16} />
          <span>Gửi Quà Tặng Hiệu Ứng Chúc Phúc</span>
        </button>
      </div>
    </section>
  );
}

export function VirtualGiftModal() {
  const { giftModalOpen, setGiftModalOpen, sendVirtualGift, wedding } = useWedding();
  const [selectedGift, setSelectedGift] = useState(VIRTUAL_GIFTS[0]);
  const [guestName, setGuestName] = useState('');
  const [sentDone, setSentDone] = useState(false);

  React.useEffect(() => {
    if (!giftModalOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setGiftModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [giftModalOpen, setGiftModalOpen]);

  if (!giftModalOpen) return null;

  const handleSend = async (e) => {
    e.preventDefault();
    await sendVirtualGift({
      guestName: guestName.trim() || 'Khách quý',
      giftName: selectedGift.name,
      giftScore: selectedGift.score,
    });
    setSentDone(true);
    setTimeout(() => {
      setSentDone(false);
      setGiftModalOpen(false);
    }, 1600);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quà tặng chúc phúc"
      onClick={() => setGiftModalOpen(false)}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 82,
        background: 'rgba(10,6,9,0.72)',
        backdropFilter: 'blur(10px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
    >
      <div
        className="glass-panel ornate-border"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 460,
          borderRadius: 26,
          padding: '24px 22px',
          background: '#1c1216',
          color: '#fff',
          position: 'relative',
        }}
      >
        <button
          type="button"
          aria-label="Đóng hộp quà"
          onClick={() => setGiftModalOpen(false)}
          style={{
            position: 'absolute',
            top: 14,
            right: 14,
            width: 34,
            height: 34,
            borderRadius: '50%',
            border: '1px solid rgba(212,175,114,0.35)',
            background: 'rgba(255,255,255,0.06)',
            color: '#fff',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <X size={16} />
        </button>

        <div style={{ textAlign: 'center', marginBottom: 16 }}>
          <h3 className="font-display" style={{ fontSize: '1.75rem', color: '#f4d9a6' }}>
            Quà Tặng Chúc Phúc
          </h3>
          <p style={{ fontSize: '0.8rem', color: '#cbb9be' }}>
            Gửi hiệu ứng pháo hoa &amp; lời chúc tới {wedding.couple.bride} &amp; {wedding.couple.groom}
          </p>
        </div>

        {sentDone ? (
          <div style={{ textAlign: 'center', padding: '24px 10px' }}>
            <Heart size={42} fill="#eb586e" style={{ color: '#eb586e', margin: '0 auto 10px' }} />
            <p style={{ fontSize: '1rem', fontWeight: 600 }}>Đã gửi quà tặng thành công!</p>
          </div>
        ) : (
          <form onSubmit={handleSend} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {VIRTUAL_GIFTS.map((g) => {
                const active = selectedGift.id === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setSelectedGift(g)}
                    style={{
                      padding: '12px 6px',
                      borderRadius: 14,
                      border: active ? '2px solid #f4d9a6' : '1px solid rgba(255,255,255,0.12)',
                      background: active ? 'rgba(212,175,114,0.2)' : 'rgba(255,255,255,0.04)',
                      color: '#fff',
                      textAlign: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ fontSize: '1.5rem', marginBottom: 4 }}>{g.icon}</div>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600 }}>{g.name}</div>
                    <div style={{ fontSize: '0.66rem', color: '#f4d9a6', marginTop: 2 }}>{g.score} điểm</div>
                  </button>
                );
              })}
            </div>

            <input
              type="text"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="Tên của bạn (tùy chọn)..."
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 12,
                border: '1px solid rgba(212,175,114,0.35)',
                background: 'rgba(12,8,10,0.65)',
                color: '#fff',
                fontSize: '0.86rem',
                outline: 'none',
              }}
            />

            <button type="submit" className="btn-gold-shimmer" style={{ width: '100%' }}>
              <Sparkles size={15} />
              <span>Gửi {selectedGift.name}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
