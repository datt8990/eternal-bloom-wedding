import React from 'react';
import { RotateCcw, Heart } from 'lucide-react';
import { useWedding } from '../../context/WeddingContext';

export default function ThankYouSection() {
  const { wedding, replayOpening, triggerCelebration } = useWedding();

  return (
    <section
      id="thankyou"
      className="wedding-section"
      style={{
        textAlign: 'center',
        paddingTop: 64,
        paddingBottom: 120,
      }}
    >
      <div
        className="glass-panel ornate-border"
        style={{
          borderRadius: 30,
          padding: 'clamp(36px, 6vw, 68px) clamp(20px, 4vw, 48px)',
          maxWidth: 820,
          margin: '0 auto',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            color: 'var(--accent-gold-bright)',
            marginBottom: 12,
          }}
        >
          <Heart size={14} fill="currentColor" />
          <span style={{ fontSize: '0.72rem', letterSpacing: '0.3em', textTransform: 'uppercase' }}>
            Forever &amp; Always
          </span>
          <Heart size={14} fill="currentColor" />
        </div>

        <h2
          className="font-script"
          style={{
            fontSize: 'clamp(2.35rem, 5vw, 3.9rem)',
            color: 'var(--text-on-dark)',
            lineHeight: 1.2,
            marginBottom: 10,
          }}
        >
          Cảm ơn bạn đã luôn bên cạnh chúng tôi!
        </h2>

        <p style={{ color: 'var(--text-muted-dark)', fontSize: '0.96rem', maxWidth: 520, margin: '0 auto 28px' }}>
          Trân trọng cảm ơn tình cảm của bạn dành cho{' '}
          <strong style={{ color: 'var(--accent-gold-bright)' }}>
            {wedding.couple.bride} &amp; {wedding.couple.groom}
          </strong>
          .
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
          <button type="button" onClick={triggerCelebration} className="btn-gold-shimmer">
            <span>Pháo hoa chúc mừng</span>
          </button>

          <button type="button" onClick={replayOpening} className="btn-glass-outline">
            <RotateCcw size={15} />
            <span>Xem lại cảnh mở thư 3D</span>
          </button>
        </div>
      </div>
    </section>
  );
}
