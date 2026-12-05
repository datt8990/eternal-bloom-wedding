import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, SkipForward, Volume2, VolumeX, Music, ListMusic } from 'lucide-react';
import { useWedding } from '../../context/WeddingContext';
import { audioEngine } from '../../utils/audioEngine';

function YouTubeStreamBridge({ youtubeId, isPlaying, volume }) {
  const iframeRef = useRef(null);

  useEffect(() => {
    if (!iframeRef.current?.contentWindow || !youtubeId) return;
    try {
      const cmd = (func, args = []) =>
        iframeRef.current.contentWindow.postMessage(JSON.stringify({ event: 'command', func, args }), '*');
      cmd('setVolume', [Math.round(volume * 100)]);
      if (volume === 0) cmd('mute');
      else cmd('unMute');
    } catch {}
  }, [volume, youtubeId]);

  if (!isPlaying || !youtubeId) return null;

  return (
    <iframe
      key={youtubeId}
      ref={iframeRef}
      title="Wedding Background Music Stream"
      src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1&loop=1&playlist=${youtubeId}&enablejsapi=1&playsinline=1&controls=0`}
      allow="autoplay; encrypted-media"
      style={{
        position: 'fixed',
        width: 1,
        height: 1,
        opacity: 0.001,
        pointerEvents: 'none',
        border: 'none',
        left: -10,
        top: -10,
      }}
    />
  );
}

export default function MusicPlayerWidget() {
  const { wedding, isPlaying, toggleMusic, trackIndex, selectTrack, volume, setVolume, scenePhase, isTemplatePreview, desktopViewportMode } =
    useWedding();
  const [bars, setBars] = useState([0.2, 0.3, 0.25, 0.35, 0.2]);
  const [expanded, setExpanded] = useState(false);
  const [showPlaylist, setShowPlaylist] = useState(false);
  const [isNarrowScreen, setIsNarrowScreen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false
  );

  useEffect(() => {
    const onResize = () => setIsNarrowScreen(window.innerWidth <= 768);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const currentTrack = wedding.music[trackIndex] || wedding.music[0];
  const isPhoneLayout = isTemplatePreview && desktopViewportMode === 'mobile-frame';
  const useCompactDisc = isPhoneLayout || isNarrowScreen;

  useEffect(() => {
    if (!isPlaying) {
      setBars([0.16, 0.16, 0.16, 0.16, 0.16]);
      return;
    }
    const id = setInterval(() => {
      setBars(audioEngine.getVisualizerBars(5));
    }, 90);
    return () => clearInterval(id);
  }, [isPlaying]);

  if (scenePhase === 'invitation') return null;

  // Compact Floating Music Disc on Mobile / Keepsake Phone Frame
  if (useCompactDisc && !expanded) {
    return (
      <>
        <YouTubeStreamBridge youtubeId={currentTrack?.youtubeId} isPlaying={isPlaying} volume={volume} />
        <button
          type="button"
          onClick={() => setExpanded(true)}
          title={`Nhạc nền: ${currentTrack.title}`}
          style={{
            position: 'fixed',
            top: 12,
            right: isPhoneLayout ? 'max(14px, calc(50% - 214px))' : 12,
            zIndex: 45,
            width: 42,
            height: 42,
            borderRadius: '50%',
            border: '1px solid rgba(244,217,166,0.55)',
            background: 'rgba(28, 16, 20, 0.78)',
            backdropFilter: 'blur(8px)',
            color: '#f4d9a6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 6px 18px rgba(0,0,0,0.28)',
            animation: isPlaying ? 'spinSlow 10s linear infinite' : 'none',
          }}
        >
          <Music size={17} />
          <style>{`@keyframes spinSlow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
        </button>
      </>
    );
  }

  return (
    <div style={{ position: 'fixed', top: 12, right: isPhoneLayout ? 'max(14px, calc(50% - 214px))' : 12, zIndex: 45, maxWidth: 'calc(100vw - 24px)' }}>
      <YouTubeStreamBridge youtubeId={currentTrack?.youtubeId} isPlaying={isPlaying} volume={volume} />
      <div
        className="glass-panel"
        style={{
          borderRadius: 999,
          padding: '7px 14px 7px 8px',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}
      >
      <div
        onClick={() => useCompactDisc && setExpanded(false)}
        style={{
          width: 34,
          height: 34,
          borderRadius: '50%',
          overflow: 'hidden',
          border: '1px solid var(--border-gold)',
          flexShrink: 0,
          cursor: useCompactDisc ? 'pointer' : 'default',
          animation: isPlaying ? 'spinSlow 14s linear infinite' : 'none',
        }}
      >
        <img src={wedding.heroPhoto} alt="Wedding soundtrack" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>

      <div style={{ minWidth: 0, maxWidth: 140 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Music size={11} style={{ color: 'var(--accent-gold-bright)', flexShrink: 0 }} />
          <span
            style={{
              fontSize: '0.75rem',
              fontWeight: 500,
              color: 'var(--text-on-dark)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {currentTrack.title}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 10 }}>
            {bars.map((b, i) => (
              <span
                key={i}
                style={{
                  width: 2.5,
                  height: `${Math.round(b * 10)}px`,
                  borderRadius: 99,
                  background: isPlaying ? 'var(--accent-gold-bright)' : 'rgba(255,255,255,0.35)',
                  transition: 'height 0.1s ease',
                }}
              />
            ))}
          </div>
          <span
            style={{
              fontSize: '0.64rem',
              color: 'var(--text-muted-dark)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: 'block',
            }}
          >
            {isPlaying ? currentTrack.artist : 'Đã tạm dừng'}
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <button
          type="button"
          onClick={toggleMusic}
          aria-label={isPlaying ? 'Tạm dừng nhạc' : 'Phát nhạc'}
          style={{
            width: 30,
            height: 30,
            borderRadius: '50%',
            border: '1px solid var(--border-gold)',
            background: 'rgba(212, 175, 114, 0.22)',
            color: 'var(--text-on-dark)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          {isPlaying ? <Pause size={13} /> : <Play size={13} style={{ marginLeft: 1 }} />}
        </button>

        <button
          type="button"
          onClick={() => selectTrack(trackIndex + 1)}
          aria-label="Chuyển bài nhạc"
          title="Đổi bản nhạc"
          style={{
            width: 26,
            height: 26,
            borderRadius: '50%',
            border: 'none',
            background: 'transparent',
            color: 'var(--text-muted-dark)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <SkipForward size={13} />
        </button>

        {wedding.music.length > 1 && (
          <button
            type="button"
            onClick={() => setShowPlaylist((s) => !s)}
            aria-label="Danh sách bài nhạc"
            title="Danh sách nhạc nền"
            style={{
              width: 26,
              height: 26,
              borderRadius: '50%',
              border: 'none',
              background: showPlaylist ? 'rgba(212,175,114,0.22)' : 'transparent',
              color: 'var(--text-muted-dark)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <ListMusic size={13} />
          </button>
        )}

        <button
          type="button"
          onClick={() => setVolume(volume > 0 ? 0 : 0.55)}
          aria-label="Tắt/Bật âm"
          style={{
            width: 26,
            height: 26,
            borderRadius: '50%',
            border: 'none',
            background: 'transparent',
            color: 'var(--text-muted-dark)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          {volume === 0 ? <VolumeX size={13} /> : <Volume2 size={13} />}
        </button>
      </div>
      </div>

      {showPlaylist && wedding.music.length > 1 && (
        <div
          className="glass-panel"
          style={{
            marginTop: 8,
            borderRadius: 16,
            padding: 8,
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
            minWidth: 230,
          }}
        >
          {wedding.music.map((m, i) => {
            const active = i === trackIndex;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  selectTrack(i);
                  setShowPlaylist(false);
                }}
                style={{
                  padding: '7px 10px',
                  borderRadius: 10,
                  border: active ? '1px solid var(--border-gold)' : '1px solid transparent',
                  background: active ? 'rgba(212, 175, 114, 0.22)' : 'transparent',
                  color: 'var(--text-on-dark)',
                  textAlign: 'left',
                  fontSize: '0.74rem',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 8,
                }}
              >
                <span style={{ fontWeight: active ? 700 : 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.title}</span>
                <span style={{ opacity: 0.7, fontSize: '0.66rem', flexShrink: 0 }}>{m.duration || '♫'}</span>
              </button>
            );
          })}
        </div>
      )}

      <style>{`@keyframes spinSlow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
