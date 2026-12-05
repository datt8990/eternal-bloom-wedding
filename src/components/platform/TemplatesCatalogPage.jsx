import React, { useState } from 'react';
import { Eye, Heart, Music, Search } from 'lucide-react';
import { useWedding } from '../../context/WeddingContext';
import { DEFAULT_WEDDINGS, TEMPLATE_CATEGORIES } from '../../config/weddings';
import { THEMES } from '../../config/themes';
import PlatformNavbar from './PlatformNavbar';

export default function TemplatesCatalogPage() {
  const { navigateTo, platformTheme, openCreatorWithTemplate } = useWedding();
  const [filterCat, setFilterCat] = useState('Tất cả');
  const [query, setQuery] = useState('');
  const isDark = platformTheme === 'dark';

  const bgPage = isDark ? '#0b0a0e' : '#faf8f9';
  const cardBg = isDark ? '#151219' : '#ffffff';
  const textMain = isDark ? '#f8f4f6' : '#1b1517';
  const textMuted = isDark ? '#b4a8ae' : '#665a5e';
  const borderCol = isDark ? 'rgba(255,255,255,0.09)' : 'rgba(24,20,22,0.08)';

  const templates = Object.values(DEFAULT_WEDDINGS);
  const categories = TEMPLATE_CATEGORIES;
  const filtered = templates.filter((t) => {
    const matchCat = filterCat === 'Tất cả' || t.category === filterCat;
    const q = query.trim().toLowerCase();
    const matchQ =
      !q ||
      (t.templateName || '').toLowerCase().includes(q) ||
      (t.couple?.bride || '').toLowerCase().includes(q) ||
      (t.couple?.groom || '').toLowerCase().includes(q) ||
      (t.category || '').toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  return (
    <div style={{ minHeight: '100vh', background: bgPage, color: textMain }}>
      <PlatformNavbar />

      <div style={{ maxWidth: 1180, margin: '0 auto', padding: '44px 20px 88px' }}>
        <div style={{ textAlign: 'center', marginBottom: 34 }}>
          <h1 style={{ fontSize: 'clamp(1.9rem, 3.8vw, 2.8rem)', fontWeight: 700 }}>
            Kho Mẫu Thiệp Cưới{' '}
            <span className="font-script" style={{ color: '#e84c61', fontSize: '1.3em' }}>
              Độc Quyền
            </span>
          </h1>
          <p style={{ color: textMuted, marginTop: 8, maxWidth: 620, marginInline: 'auto' }}>
            {templates.length} mẫu thiệp cưới đặc sắc từ Truyền Thống Song Hỷ, Đông Dương Art-Deco, Đĩa Than Vinyl, Vé Phim 35mm, Biển Xanh đến 3D WebGL2 sống động.
          </p>

          <div style={{ maxWidth: 380, margin: '18px auto 0', position: 'relative' }}>
            <Search size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: textMuted }} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm tên mẫu (Song Hỷ, Olive, Trắng, 3D...)"
              style={{
                width: '100%',
                padding: '10px 14px 10px 38px',
                borderRadius: 999,
                border: `1px solid ${borderCol}`,
                background: cardBg,
                color: textMain,
                fontSize: '0.84rem',
                outline: 'none',
              }}
            />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 18 }}>
            {categories.map((cat) => {
              const active = filterCat === cat;
              const count = cat === 'Tất cả' ? templates.length : templates.filter((t) => t.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCat(cat)}
                  style={{
                    padding: '9px 16px',
                    borderRadius: 999,
                    border: active ? '1px solid #e84c61' : `1px solid ${borderCol}`,
                    background: active ? '#e84c61' : cardBg,
                    color: active ? '#fff' : textMain,
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 255px), 1fr))', gap: 22 }}>
          {filtered.map((tpl) => {
            const tplTheme = THEMES[tpl.themeId] || THEMES['eternal-bloom'];
            const leadSong = tpl.music?.[0]?.title;
            return (
              <div
                key={tpl.slug}
                style={{
                  background: cardBg,
                  border: `1px solid ${borderCol}`,
                  borderRadius: 22,
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  boxShadow: isDark ? 'none' : '0 12px 32px rgba(24,16,20,0.06)',
                }}
              >
                <div style={{ position: 'relative', aspectRatio: '4 / 5', overflow: 'hidden' }}>
                  <img src={tpl.heroPhoto} alt={tpl.templateName} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%', display: 'block' }} />
                  <div style={{ position: 'absolute', top: 12, left: 12, right: 12, display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ padding: '4px 10px', borderRadius: 999, background: 'rgba(18,12,15,0.72)', color: '#fff', fontSize: '0.7rem', fontWeight: 600 }}>
                      {tpl.category || 'Cinematic 3D'}
                    </span>
                    <span style={{ padding: '4px 10px', borderRadius: 999, background: tpl.tier === 'Miễn phí' ? '#10b981' : '#e84c61', color: '#fff', fontSize: '0.7rem', fontWeight: 600 }}>
                      {tpl.tier || 'Premium'}
                    </span>
                  </div>
                  {/* Theme Paper Swatches */}
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 10,
                      left: 12,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 5,
                      padding: '4px 8px',
                      borderRadius: 999,
                      background: 'rgba(20, 14, 16, 0.72)',
                      backdropFilter: 'blur(6px)',
                    }}
                  >
                    {[tplTheme.cssVars['--bg-deep'], tplTheme.cssVars['--accent-gold'], tplTheme.cssVars['--accent-ivory']].map((hex, i) => (
                      <span key={i} style={{ width: 10, height: 10, borderRadius: '50%', background: hex, border: '1px solid rgba(255,255,255,0.5)' }} />
                    ))}
                  </div>
                </div>

                <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 9, flex: 1 }}>
                  <h2 style={{ fontSize: '1.05rem', fontWeight: 700 }}>
                    {tpl.templateName || `${tpl.couple?.bride} & ${tpl.couple?.groom}`}
                  </h2>
                  <p style={{ fontSize: '0.8rem', color: textMuted }}>{tpl.couple.quote}</p>
                  {leadSong && (
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.73rem', color: '#e84c61', fontWeight: 600 }}>
                      <Music size={12} />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{leadSong}</span>
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: 14, fontSize: '0.76rem', color: textMuted }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Eye size={13} /> {tpl.stats?.views || 500}</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Heart size={13} /> {tpl.stats?.likes || 90}</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 'auto', paddingTop: 6 }}>
                    <button
                      type="button"
                      onClick={() => navigateTo('invite', { slug: tpl.slug, preview: true })}
                      style={{
                        padding: '10px',
                        borderRadius: 12,
                        border: `1px solid ${borderCol}`,
                        background: 'transparent',
                        color: textMain,
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Xem thiệp
                    </button>
                    <button
                      type="button"
                      onClick={() => openCreatorWithTemplate(tpl.slug)}
                      style={{
                        padding: '10px',
                        borderRadius: 12,
                        border: 'none',
                        background: '#e84c61',
                        color: '#fff',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Dùng mẫu này
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
