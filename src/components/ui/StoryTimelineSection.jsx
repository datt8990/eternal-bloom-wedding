import React, { useEffect, useRef } from 'react';
import { Heart } from 'lucide-react';
import { useWedding } from '../../context/WeddingContext';

export default function StoryTimelineSection() {
  const { wedding } = useWedding();
  const containerRef = useRef();

  useEffect(() => {
    const nodes = containerRef.current?.querySelectorAll('.reveal-up') || [];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      },
      { threshold: 0.15 }
    );
    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [wedding.story]);

  return (
    <section id="story" ref={containerRef} className="wedding-section">
      <div style={{ textAlign: 'center', marginBottom: 54 }}>
        <span className="section-kicker">Our Story</span>
        <h2 className="section-heading">Chuyện Tình Yêu Của Chúng Tôi</h2>
        <p style={{ color: 'var(--text-muted-dark)', maxWidth: 560, margin: '12px auto 0', fontSize: '0.95rem' }}>
          Mỗi cột mốc đi qua đều là một thước phim quý giá dẫn lối hai tâm hồn về chung một mái nhà.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(28px, 5vw, 56px)' }}>
        {wedding.story.map((item, idx) => {
          const isEven = idx % 2 === 0;
          return (
            <article
              key={item.id}
              className="reveal-up glass-panel"
              style={{
                borderRadius: 26,
                padding: 'clamp(18px, 3vw, 32px)',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))',
                gap: 'clamp(20px, 4vw, 40px)',
                alignItems: 'center',
              }}
            >
              <div
                className="photo-film-frame"
                style={{
                  aspectRatio: '4 / 3',
                  order: isEven ? 1 : 2,
                }}
              >
                <img src={item.photo} alt={item.title} loading="lazy" />
              </div>

              <div style={{ order: isEven ? 2 : 1, padding: '4px 6px' }}>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '5px 14px',
                    borderRadius: 999,
                    background: 'rgba(212, 175, 114, 0.16)',
                    border: '1px solid var(--border-gold)',
                    color: 'var(--accent-gold-bright)',
                    fontSize: '0.76rem',
                    fontWeight: 600,
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    marginBottom: 14,
                  }}
                >
                  <Heart size={12} fill="currentColor" />
                  <span>{item.date}</span>
                </div>

                <h3
                  className="font-display"
                  style={{
                    fontSize: 'clamp(1.65rem, 2.8vw, 2.2rem)',
                    fontWeight: 500,
                    lineHeight: 1.2,
                    color: 'var(--text-on-dark)',
                    marginBottom: 12,
                  }}
                >
                  {item.title}
                </h3>

                <p style={{ color: 'var(--text-muted-dark)', fontSize: '0.94rem', lineHeight: 1.75 }}>
                  {item.description}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
