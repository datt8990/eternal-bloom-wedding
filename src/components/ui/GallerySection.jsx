import React, { useEffect, useRef, useState } from 'react';
import { X, ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';
import { useWedding } from '../../context/WeddingContext';

export default function GallerySection() {
  const { wedding, lightboxIndex, setLightboxIndex } = useWedding();
  const touchStartX = useRef(null);
  const [hoveredId, setHoveredId] = useState(null);

  const photos = wedding.gallery || [];

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') setLightboxIndex((i) => (i + 1) % photos.length);
      if (e.key === 'ArrowLeft') setLightboxIndex((i) => (i - 1 + photos.length) % photos.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex, photos.length, setLightboxIndex]);

  const activePhoto = lightboxIndex !== null ? photos[lightboxIndex] : null;

  return (
    <section id="gallery" className="wedding-section">
      <div style={{ textAlign: 'center', marginBottom: 46 }}>
        <span className="section-kicker">Photo Gallery</span>
        <h2 className="section-heading">Album Khoảnh Khắc Vĩnh Cửu</h2>
        <p style={{ color: 'var(--text-muted-dark)', maxWidth: 540, margin: '12px auto 0', fontSize: '0.95rem' }}>
          Chạm vào từng bức ảnh để chiêm ngưỡng trọn vẹn câu chuyện ánh sáng và tình yêu.
        </p>
      </div>

      {/* Editorial Non-Overlapping Masonry Grid */}
      <div className="wedding-gallery-masonry">
        {photos.map((photo, idx) => {
          const isHovered = hoveredId === photo.id;
          return (
            <div key={photo.id} style={{ breakInside: 'avoid', marginBottom: 20 }}>
              <button
                type="button"
                onClick={() => setLightboxIndex(idx)}
                onMouseEnter={() => setHoveredId(photo.id)}
                onMouseLeave={() => setHoveredId(null)}
                className="photo-film-frame"
                style={{
                  display: 'block',
                  width: '100%',
                  minWidth: 0,
                  padding: 0,
                  background: 'transparent',
                  textAlign: 'left',
                  cursor: 'pointer',
                  aspectRatio: photo.aspect === 'portrait' ? '3 / 4' : '4 / 3',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                <img
                  src={photo.src}
                  alt={photo.title}
                  loading="lazy"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'center 20%',
                    transform: isHovered ? 'scale(1.03)' : 'scale(1)',
                  }}
                />

                {/* Film Gradient Overlay & Hover Caption Reveal */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: isHovered
                      ? 'linear-gradient(180deg, rgba(16,8,12,0.12) 25%, rgba(16,8,12,0.82) 100%)'
                      : 'linear-gradient(180deg, transparent 55%, rgba(16,8,12,0.62) 100%)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    padding: 18,
                    transition: 'background 0.4s ease',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <span
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: '50%',
                        background: 'rgba(20, 12, 16, 0.55)',
                        backdropFilter: 'blur(8px)',
                        border: '1px solid var(--border-gold)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--accent-gold-bright)',
                        opacity: isHovered ? 1 : 0.72,
                        transition: 'opacity 0.3s ease',
                      }}
                    >
                      <ZoomIn size={15} />
                    </span>
                  </div>

                  <div>
                    <h3
                      className="font-display"
                      style={{
                        fontSize: '1.35rem',
                        fontWeight: 500,
                        color: '#fff',
                        lineHeight: 1.2,
                      }}
                    >
                      {photo.title}
                    </h3>
                    <p
                      style={{
                        fontSize: '0.8rem',
                        color: 'var(--text-muted-dark)',
                        marginTop: 4,
                        opacity: isHovered ? 1 : 0.85,
                        transform: isHovered ? 'translateY(0)' : 'translateY(3px)',
                        transition: 'all 0.35s ease',
                      }}
                    >
                      {photo.caption}
                    </p>
                  </div>
                </div>
              </button>
            </div>
          );
        })}
      </div>

      {/* Lightbox Modal with Touch Swipe Support */}
      {activePhoto && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxIndex(null)}
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchStartX.current;
            if (dx > 50) setLightboxIndex((i) => (i - 1 + photos.length) % photos.length);
            if (dx < -50) setLightboxIndex((i) => (i + 1) % photos.length);
            touchStartX.current = null;
          }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 80,
            background: 'rgba(10, 6, 9, 0.9)',
            backdropFilter: 'blur(16px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Đóng ảnh"
            style={{
              position: 'absolute',
              top: 20,
              right: 20,
              width: 42,
              height: 42,
              borderRadius: '50%',
              border: '1px solid var(--border-gold)',
              background: 'rgba(255,255,255,0.08)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={20} />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIndex((i) => (i - 1 + photos.length) % photos.length);
            }}
            aria-label="Ảnh trước"
            style={{
              position: 'absolute',
              left: 16,
              width: 44,
              height: 44,
              borderRadius: '50%',
              border: '1px solid var(--border-gold)',
              background: 'rgba(20,12,16,0.65)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <ChevronLeft size={22} />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: 880, maxHeight: '86vh', textAlign: 'center' }}
          >
            <img
              src={activePhoto.src}
              alt={activePhoto.title}
              style={{
                maxWidth: '100%',
                maxHeight: '72vh',
                borderRadius: 18,
                border: '1px solid var(--border-gold)',
                boxShadow: '0 24px 70px rgba(0,0,0,0.6)',
                objectFit: 'contain',
              }}
            />
            <h3 className="font-display" style={{ fontSize: '1.6rem', color: '#fff', marginTop: 14 }}>
              {activePhoto.title}
            </h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted-dark)', marginTop: 4 }}>
              {activePhoto.caption} ({lightboxIndex + 1}/{photos.length})
            </p>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIndex((i) => (i + 1) % photos.length);
            }}
            aria-label="Ảnh tiếp theo"
            style={{
              position: 'absolute',
              right: 16,
              width: 44,
              height: 44,
              borderRadius: '50%',
              border: '1px solid var(--border-gold)',
              background: 'rgba(20,12,16,0.65)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <ChevronRight size={22} />
          </button>
        </div>
      )}
    </section>
  );
}
