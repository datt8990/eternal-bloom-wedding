import React, { useState } from 'react';
import { Heart, Send } from 'lucide-react';
import { useWedding } from '../../context/WeddingContext';

export default function GuestWishesSection() {
  const { wishes, submitWish } = useWedding();
  const [name, setName] = useState('');
  const [relation, setRelation] = useState('');
  const [message, setMessage] = useState('');
  const [floatingHearts, setFloatingHearts] = useState([]);
  const [sending, setSending] = useState(false);

  const visibleWishes = wishes.filter((w) => w.approved !== false);

  const handleSendWish = async (e) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;
    setSending(true);
    await submitWish({
      name: name.trim(),
      relation: relation.trim() || 'Khách quý',
      message: message.trim(),
    });
    setSending(false);
    setName('');
    setRelation('');
    setMessage('');

    const burst = Array.from({ length: 14 }, (_, i) => ({
      id: `${Date.now()}-${i}`,
      left: 15 + Math.random() * 70,
      delay: Math.random() * 0.45,
      size: 14 + Math.random() * 14,
    }));
    setFloatingHearts(burst);
    setTimeout(() => setFloatingHearts([]), 2600);
  };

  return (
    <section id="wishes" className="wedding-section" style={{ position: 'relative' }}>
      {floatingHearts.length > 0 && (
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            inset: 0,
            pointerEvents: 'none',
            zIndex: 60,
            overflow: 'hidden',
          }}
        >
          {floatingHearts.map((h) => (
            <div
              key={h.id}
              style={{
                position: 'absolute',
                bottom: '18%',
                left: `${h.left}%`,
                color: 'var(--accent-blush)',
                animation: `heartRise 2.2s cubic-bezier(0.22, 1, 0.36, 1) ${h.delay}s forwards`,
                opacity: 0,
              }}
            >
              <Heart size={h.size} fill="currentColor" />
            </div>
          ))}
        </div>
      )}

      <div style={{ textAlign: 'center', marginBottom: 46 }}>
        <span className="section-kicker">Guestbook</span>
        <h2 className="section-heading">Sổ Lưu Bút Chúc Phúc</h2>
        <p style={{ color: 'var(--text-muted-dark)', maxWidth: 520, margin: '12px auto 0', fontSize: '0.94rem' }}>
          Gửi gắm đôi dòng kỷ niệm dành cho cô dâu và chú rể trong ngày trọng đại.
        </p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
          gap: 28,
          alignItems: 'start',
        }}
      >
        <form
          onSubmit={handleSendWish}
          className="glass-panel ornate-border"
          style={{ borderRadius: 24, padding: 'clamp(22px, 3.5vw, 32px)', display: 'flex', flexDirection: 'column', gap: 14 }}
        >
          <h3 className="font-display" style={{ fontSize: '1.55rem', color: 'var(--text-on-dark)', marginBottom: 4 }}>
            Viết Lời Chúc
          </h3>

          <input
            type="text"
            required
            placeholder="Tên của bạn *"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={wishInputStyle}
          />
          <input
            type="text"
            placeholder="Mối quan hệ (Ví dụ: Bạn thân cô dâu)"
            value={relation}
            onChange={(e) => setRelation(e.target.value)}
            style={wishInputStyle}
          />
          <textarea
            rows={4}
            required
            placeholder="Lời chúc tốt đẹp nhất tới hai bạn..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            style={{ ...wishInputStyle, resize: 'vertical' }}
          />

          <button type="submit" disabled={sending} className="btn-gold-shimmer">
            <Send size={15} />
            <span>{sending ? 'Đang gửi...' : 'Gửi lời chúc'}</span>
          </button>
        </form>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            maxHeight: 480,
            overflowY: 'auto',
            paddingRight: 4,
          }}
        >
          {visibleWishes.map((w) => (
            <div key={w.id} className="glass-panel" style={{ borderRadius: 20, padding: '18px 22px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 8 }}>
                <div>
                  <strong style={{ color: 'var(--text-on-dark)', fontSize: '0.96rem' }}>{w.name}</strong>
                  <span
                    style={{
                      marginLeft: 8,
                      fontSize: '0.72rem',
                      padding: '2px 9px',
                      borderRadius: 999,
                      background: 'rgba(212, 175, 114, 0.16)',
                      color: 'var(--accent-gold-bright)',
                    }}
                  >
                    {w.relation}
                  </span>
                </div>
                <Heart size={13} style={{ color: 'var(--accent-blush)' }} fill="currentColor" />
              </div>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted-dark)', lineHeight: 1.65 }}>
                “{w.message}”
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const wishInputStyle = {
  width: '100%',
  padding: '11px 14px',
  borderRadius: 12,
  border: '1px solid var(--border-gold)',
  background: 'rgba(16, 10, 14, 0.72)',
  color: '#fff',
  fontSize: '0.88rem',
  outline: 'none',
  fontFamily: 'inherit',
};
