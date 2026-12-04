import React, { useEffect, useRef, useState } from 'react';
import { Music, Play, Square, Upload, Link2, Sparkles, Trash2, Search, CheckCircle2, Disc3 } from 'lucide-react';
import { useWedding } from '../../context/WeddingContext';
import { WEDDING_MUSIC_CATEGORIES, extractYouTubeId, isZingMp3Url } from '../../config/musicLibrary';
import { uploadWeddingAudio } from '../../utils/cloudUpload';
import PlatformNavbar from './PlatformNavbar';

export default function MusicLibraryPage() {
  const {
    allMusicTracks,
    customMusicTracks,
    addCustomMusicTrack,
    removeCustomMusicTrack,
    openCreatorWithTrack,
    platformTheme,
  } = useWedding();

  const [filterCat, setFilterCat] = useState('Tất cả');
  const [query, setQuery] = useState('');
  const [playingId, setPlayingId] = useState(null);
  const [playingYoutubeId, setPlayingYoutubeId] = useState(null);
  const [audioErr, setAudioErr] = useState('');

  // Upload form states
  const [customTitle, setCustomTitle] = useState('');
  const [customArtist, setCustomArtist] = useState('');
  const [customUrl, setCustomUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState('');

  const previewAudioRef = useRef(null);

  const isDark = platformTheme === 'dark';
  const bgPage = isDark ? '#0b0a0e' : '#faf8f9';
  const cardBg = isDark ? '#151219' : '#ffffff';
  const subCardBg = isDark ? '#1e1924' : '#fdf5f6';
  const textMain = isDark ? '#f8f4f6' : '#1b1517';
  const textMuted = isDark ? '#b4a8ae' : '#665a5e';
  const borderCol = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(24,20,22,0.09)';

  useEffect(() => {
    const audioEl = new Audio();
    previewAudioRef.current = audioEl;
    const onEnded = () => setPlayingId(null);
    const onErr = () => {
      setPlayingId(null);
      setAudioErr('Không phát được tệp/link này (kiểm tra CORS hoặc định dạng MP3).');
    };
    audioEl.addEventListener('ended', onEnded);
    audioEl.addEventListener('error', onErr);
    return () => {
      audioEl.pause();
      audioEl.src = '';
      audioEl.removeEventListener('ended', onEnded);
      audioEl.removeEventListener('error', onErr);
    };
  }, []);

  const stopPreview = () => {
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
      previewAudioRef.current.currentTime = 0;
    }
    setPlayingId(null);
    setPlayingYoutubeId(null);
  };

  const togglePreview = (track) => {
    setAudioErr('');
    const el = previewAudioRef.current;

    if (playingId === track.id) {
      stopPreview();
      return;
    }

    stopPreview();

    if (track.youtubeId) {
      setPlayingId(track.id);
      setPlayingYoutubeId(track.youtubeId);
      return;
    }

    if (!el || !track.audioUrl) {
      setAudioErr('Bài hát chưa có đường dẫn audio.');
      return;
    }

    if (track.audioUrl.startsWith('http')) {
      el.crossOrigin = 'anonymous';
    } else {
      el.removeAttribute('crossorigin');
    }
    el.src = track.audioUrl;
    el.currentTime = 0;
    el.volume = 0.65;
    el.play()
      .then(() => setPlayingId(track.id))
      .catch(() => setAudioErr('Trình duyệt chặn phát hoặc đường dẫn MP3 chưa hợp lệ.'));
  };

  const handleFileUpload = async (file) => {
    if (!file) return;
    setUploading(true);
    setAudioErr('');
    setUploadMsg('');
    try {
      const { url, provider } = await uploadWeddingAudio(file, 'kho-nhac');
      const fallbackName = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ');
      const newTrack = await addCustomMusicTrack({
        id: `user-trk-${Date.now()}`,
        title: customTitle.trim() || fallbackName || 'Nhạc Cưới Của Tôi',
        artist: customArtist.trim() || 'Nhạc tự tải lên',
        category: 'Nhạc Bạn Tự Tải Lên',
        duration: 'MP3 Riêng',
        mood: 'Cá nhân hóa',
        formatBadge: provider === 'local' ? 'Uploaded File' : `CDN · ${provider}`,
        isCustom: true,
        synthPreset: 0,
        audioUrl: url,
      });
      setCustomTitle('');
      setCustomArtist('');
      setCustomUrl('');
      setFilterCat('Nhạc Bạn Tự Tải Lên');
      setUploadMsg(`Đã lưu "${newTrack.title}" vào Kho Nhạc! Bấm Nghe thử hoặc Dùng bài này tạo thiệp.`);
    } catch (err) {
      setAudioErr(err.message || 'Không thể tải tệp âm thanh lên.');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveUrlTrack = async (e) => {
    e.preventDefault();
    const raw = customUrl.trim();
    if (!raw) return;
    setAudioErr('');
    setUploadMsg('');

    if (isZingMp3Url(raw)) {
      setAudioErr(
        'ZingMP3 đã ngừng hỗ trợ mã nhúng phát trực tiếp ra website ngoài. Bạn hãy dán link YouTube của bài hát (VD: https://www.youtube.com/watch?v=rIXhXaQ8tiM) hoặc bấm "Chọn file MP3 / M4A" tải từ máy lên nhé!'
      );
      return;
    }

    const ytId = extractYouTubeId(raw);
    const newTrack = await addCustomMusicTrack({
      id: `user-url-${Date.now()}`,
      title: customTitle.trim() || (ytId ? 'Nhạc Cưới YouTube Riêng' : 'Nhạc MP3 Liên Kết Ngoài'),
      artist: customArtist.trim() || (ytId ? 'YouTube Stream' : 'Direct MP3 Link'),
      category: 'Nhạc Bạn Tự Tải Lên',
      duration: ytId ? 'YouTube Live' : 'Stream MP3',
      mood: 'Tùy chỉnh',
      formatBadge: ytId ? 'YouTube Embed' : 'External MP3',
      isCustom: true,
      synthPreset: 0,
      youtubeId: ytId || '',
      audioUrl: ytId ? '' : raw,
    });
    setCustomTitle('');
    setCustomArtist('');
    setCustomUrl('');
    setFilterCat('Nhạc Bạn Tự Tải Lên');
    setUploadMsg(`Đã thêm "${newTrack.title}" vào Kho Nhạc.`);
  };

  const filtered = allMusicTracks.filter((t) => {
    const matchCat = filterCat === 'Tất cả' || t.category === filterCat;
    const q = query.trim().toLowerCase();
    const matchQ =
      !q ||
      (t.title || '').toLowerCase().includes(q) ||
      (t.artist || '').toLowerCase().includes(q) ||
      (t.mood || '').toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  return (
    <div style={{ minHeight: '100vh', background: bgPage, color: textMain }}>
      <PlatformNavbar />

      <div style={{ maxWidth: 1120, margin: '0 auto', padding: '42px 20px 92px' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '5px 14px',
              borderRadius: 999,
              background: isDark ? 'rgba(232,76,97,0.16)' : '#fdecee',
              color: '#e84c61',
              fontSize: '0.76rem',
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            <Disc3 size={14} /> Kho Nhạc Nền Thiệp Cưới · Real MP3 Audio
          </span>
          <h1 style={{ fontSize: 'clamp(1.85rem, 3.8vw, 2.75rem)', fontWeight: 700, marginTop: 10 }}>
            Kho Nhạc Thiệp Cưới{' '}
            <span className="font-script" style={{ color: '#e84c61', fontSize: '1.28em' }}>
              Chân Thực
            </span>
          </h1>
          <p style={{ color: textMuted, marginTop: 8, maxWidth: 660, marginInline: 'auto', lineHeight: 1.6 }}>
            Nghe thử các bản thu Grand Piano thính phòng bản quyền mở (CC0 / Public Domain) có sẵn hoặc{' '}
            <strong>tự tải file MP3 / WAV / M4A bài hát bạn yêu thích</strong> lên kho để gắn ngay vào thiệp cưới.
          </p>
        </div>

        {/* Upload Your Own Music Studio Box */}
        <div
          style={{
            background: subCardBg,
            border: `1px solid ${isDark ? 'rgba(232,76,97,0.3)' : '#f2d0d6'}`,
            borderRadius: 24,
            padding: 'clamp(20px, 3vw, 28px)',
            marginBottom: 30,
            boxShadow: isDark ? 'none' : '0 14px 36px rgba(232, 76, 97, 0.08)',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <div>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Upload size={18} style={{ color: '#e84c61' }} /> Tự Tải Nhạc Của Bạn Lên (MP3 / WAV / M4A)
              </h2>
              <p style={{ fontSize: '0.82rem', color: textMuted, marginTop: 4 }}>
                Bạn đã tải bài nhạc Việt yêu thích (ZingMP3, bản thu riêng...) về máy? Chọn file dưới đây để thêm ngay vào Kho Nhạc & dùng cho thiệp.
              </p>
            </div>
            <span style={{ fontSize: '0.74rem', padding: '5px 12px', borderRadius: 999, background: cardBg, border: `1px solid ${borderCol}`, color: textMuted }}>
              Đang có {customMusicTracks.length} bài tự tải lên
            </span>
          </div>

          <form onSubmit={handleSaveUrlTrack} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10, alignItems: 'end' }}>
              <div>
                <label style={labelStyle(textMuted)}>Tên bài hát (tùy chọn)</label>
                <input
                  type="text"
                  placeholder="VD: Ngày Đầu Tiên - Đức Phúc"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  style={fieldStyle(cardBg, textMain, borderCol)}
                />
              </div>
              <div>
                <label style={labelStyle(textMuted)}>Ca sĩ / Nghệ sĩ</label>
                <input
                  type="text"
                  placeholder="VD: Đức Phúc"
                  value={customArtist}
                  onChange={(e) => setCustomArtist(e.target.value)}
                  style={fieldStyle(cardBg, textMain, borderCol)}
                />
              </div>
              <div>
                <label style={labelStyle(textMuted)}>Tải file nhạc từ thiết bị (MP3 / WAV / M4A)</label>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    padding: '10px 14px',
                    borderRadius: 12,
                    background: '#e84c61',
                    color: '#fff',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    height: 40,
                    cursor: uploading ? 'wait' : 'pointer',
                  }}
                >
                  <Upload size={15} />
                  <span>{uploading ? 'Đang xử lý file...' : 'Chọn file MP3 / M4A'}</span>
                  <input
                    type="file"
                    accept="audio/*"
                    disabled={uploading}
                    onChange={(e) => handleFileUpload(e.target.files?.[0])}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <input
                type="url"
                placeholder="Hoặc dán link YouTube (https://youtube.com/watch?v=...) hoặc link MP3 trực tiếp"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                style={{ ...fieldStyle(cardBg, textMain, borderCol), flex: '1 1 280px' }}
              />
              <button
                type="submit"
                disabled={!customUrl.trim()}
                style={{
                  padding: '0 16px',
                  borderRadius: 12,
                  border: `1px solid ${borderCol}`,
                  background: customUrl.trim() ? '#23191c' : cardBg,
                  color: customUrl.trim() ? '#fff' : textMuted,
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  cursor: customUrl.trim() ? 'pointer' : 'not-allowed',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  height: 40,
                  whiteSpace: 'nowrap',
                }}
              >
                <Link2 size={14} /> Thêm từ YouTube / Link MP3
              </button>
            </div>
          </form>

          {playingYoutubeId && (
            <div style={{ marginTop: 14, borderRadius: 14, overflow: 'hidden', border: `1px solid ${borderCol}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: cardBg, gap: 12 }}>
              <iframe
                key={playingYoutubeId}
                title="YouTube Preview"
                src={`https://www.youtube.com/embed/${playingYoutubeId}?autoplay=1&enablejsapi=1`}
                allow="autoplay; encrypted-media"
                style={{ width: 220, height: 64, borderRadius: 8, border: 'none' }}
              />
              <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#e84c61' }}>Đang phát bản nhạc từ YouTube...</span>
              <button type="button" onClick={stopPreview} style={{ padding: '7px 14px', borderRadius: 999, border: `1px solid ${borderCol}`, background: 'transparent', color: textMain, fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer' }}>
                Dừng phát
              </button>
            </div>
          )}

          {uploadMsg && (
            <div style={{ marginTop: 12, padding: '10px 14px', borderRadius: 12, background: 'rgba(16, 185, 129, 0.14)', color: isDark ? '#6ee7b7' : '#047857', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckCircle2 size={16} /> <span>{uploadMsg}</span>
            </div>
          )}
          {audioErr && (
            <div style={{ marginTop: 12, padding: '10px 14px', borderRadius: 12, background: 'rgba(239, 68, 68, 0.14)', color: isDark ? '#fca5a5' : '#b91c1c', fontSize: '0.82rem' }}>
              {audioErr}
            </div>
          )}
        </div>

        {/* Search + Category Filters */}
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 14, marginBottom: 22 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {WEDDING_MUSIC_CATEGORIES.map((cat) => {
              const active = filterCat === cat;
              const count = cat === 'Tất cả' ? allMusicTracks.length : allMusicTracks.filter((t) => t.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCat(cat)}
                  style={{
                    padding: '8px 15px',
                    borderRadius: 999,
                    border: active ? '1px solid #e84c61' : `1px solid ${borderCol}`,
                    background: active ? '#e84c61' : cardBg,
                    color: active ? '#fff' : textMain,
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>

          <div style={{ position: 'relative', minWidth: 240 }}>
            <Search size={14} style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: textMuted }} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm tên bài hát, Chopin, Waltz..."
              style={{ ...fieldStyle(cardBg, textMain, borderCol), paddingLeft: 34, borderRadius: 999 }}
            />
          </div>
        </div>

        {/* Track List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.length === 0 ? (
            <div style={{ padding: 36, textAlign: 'center', background: cardBg, borderRadius: 20, border: `1px solid ${borderCol}`, color: textMuted }}>
              Chưa có bài nhạc nào trong mục này. Hãy tải lên file MP3 ở khung phía trên hoặc chọn sang tab Tất cả.
            </div>
          ) : (
            filtered.map((track) => {
              const isPlayingHere = playingId === track.id;
              return (
                <div
                  key={track.id}
                  style={{
                    background: cardBg,
                    border: isPlayingHere ? '1.5px solid #e84c61' : `1px solid ${borderCol}`,
                    borderRadius: 18,
                    padding: '14px 18px',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 14,
                    boxShadow: isDark ? 'none' : '0 8px 24px rgba(24,16,20,0.04)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: '1 1 280px', minWidth: 0 }}>
                    <button
                      type="button"
                      onClick={() => togglePreview(track)}
                      aria-label={isPlayingHere ? 'Dừng nghe thử' : 'Nghe thử'}
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: '50%',
                        border: 'none',
                        background: isPlayingHere ? '#e84c61' : isDark ? '#2a2330' : '#fdecee',
                        color: isPlayingHere ? '#fff' : '#e84c61',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        flexShrink: 0,
                      }}
                    >
                      {isPlayingHere ? <Square size={15} fill="currentColor" /> : <Play size={16} fill="currentColor" style={{ marginLeft: 2 }} />}
                    </button>

                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <h3 style={{ fontSize: '0.98rem', fontWeight: 700, color: textMain }}>{track.title}</h3>
                        <span
                          style={{
                            fontSize: '0.68rem',
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: 999,
                            background: track.isCustom ? 'rgba(16,185,129,0.16)' : isDark ? 'rgba(255,255,255,0.08)' : '#f2eff0',
                            color: track.isCustom ? '#059669' : textMuted,
                          }}
                        >
                          {track.formatBadge || 'Real MP3'}
                        </span>
                      </div>
                      <p style={{ fontSize: '0.8rem', color: textMuted, marginTop: 2 }}>
                        {track.artist} · {track.duration} {track.mood ? `· ${track.mood}` : ''}
                      </p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {track.isCustom && (
                      <button
                        type="button"
                        onClick={() => {
                          if (playingId === track.id) stopPreview();
                          removeCustomMusicTrack(track.id);
                        }}
                        title="Xóa bài tự tải lên"
                        style={{
                          padding: '9px 11px',
                          borderRadius: 12,
                          border: `1px solid ${borderCol}`,
                          background: 'transparent',
                          color: textMuted,
                          cursor: 'pointer',
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        stopPreview();
                        openCreatorWithTrack(track);
                      }}
                      style={{
                        padding: '9px 16px',
                        borderRadius: 999,
                        border: 'none',
                        background: 'linear-gradient(135deg, #f25e74, #dc3b54)',
                        color: '#fff',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        cursor: 'pointer',
                      }}
                    >
                      <Sparkles size={13} />
                      <span>Dùng bài này tạo thiệp</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

const labelStyle = (color) => ({
  display: 'block',
  fontSize: '0.74rem',
  fontWeight: 600,
  color,
  marginBottom: 5,
});

const fieldStyle = (bg, color, borderCol) => ({
  width: '100%',
  padding: '9px 12px',
  borderRadius: 12,
  border: `1px solid ${borderCol}`,
  background: bg,
  color,
  fontSize: '0.83rem',
  outline: 'none',
  height: 40,
});
