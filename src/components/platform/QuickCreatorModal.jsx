import React, { useEffect, useState } from 'react';
import { X, Upload, Sparkles, ArrowRight, Music, CheckCircle2, ExternalLink, FolderHeart } from 'lucide-react';
import { useWedding } from '../../context/WeddingContext';
import { DEFAULT_WEDDINGS } from '../../config/weddings';
import { extractYouTubeId, isZingMp3Url } from '../../config/musicLibrary';
import { uploadWeddingImage, uploadWeddingAudio } from '../../utils/cloudUpload';
import GuestLinksGenerator from './GuestLinksGenerator';

export default function QuickCreatorModal() {
  const {
    creatorModalOpen,
    setCreatorModalOpen,
    creatorTemplateSlug,
    creatorInitialTrack,
    allMusicTracks,
    addCustomMusicTrack,
    createClientWedding,
    navigateTo,
    setWorkspaceOpen,
  } = useWedding();

  const [selectedTpl, setSelectedTpl] = useState(creatorTemplateSlug || 'minh-anh-quoc-bao');
  const [bride, setBride] = useState('Minh Anh');
  const [groom, setGroom] = useState('Quốc Bảo');
  const [dateIso, setDateIso] = useState('2027-02-20T18:00');
  const [receptionName, setReceptionName] = useState('Trung tâm Tiệc cưới Riverside');
  const [receptionAddress, setReceptionAddress] = useState('123 Nguyễn Văn Cừ, Long Biên, Hà Nội');
  const [heroPhoto, setHeroPhoto] = useState('/images/couple-hero.jpg');
  const [bankId, setBankId] = useState('VCB');
  const [accountNo, setAccountNo] = useState('');
  const [accountHolder, setAccountHolder] = useState('');
  const [selectedMusicId, setSelectedMusicId] = useState('nocturne-op9-no2');
  const [customAudioUrl, setCustomAudioUrl] = useState('');
  const [audioUploading, setAudioUploading] = useState(false);
  const [audioMsg, setAudioMsg] = useState('');
  const [creating, setCreating] = useState(false);
  const [createdWedding, setCreatedWedding] = useState(null);

  useEffect(() => {
    if (!creatorModalOpen) {
      setCreatedWedding(null);
    }
  }, [creatorModalOpen]);

  useEffect(() => {
    if (creatorTemplateSlug && DEFAULT_WEDDINGS[creatorTemplateSlug]) {
      setSelectedTpl(creatorTemplateSlug);
      setHeroPhoto(DEFAULT_WEDDINGS[creatorTemplateSlug].heroPhoto);
      if (!creatorInitialTrack) {
        const leadMusicId = DEFAULT_WEDDINGS[creatorTemplateSlug].music?.[0]?.id;
        if (leadMusicId) setSelectedMusicId(leadMusicId);
      }
    }
  }, [creatorTemplateSlug, creatorInitialTrack]);

  useEffect(() => {
    if (creatorInitialTrack?.id) {
      setSelectedMusicId(creatorInitialTrack.id);
      setAudioMsg(`Đã chọn sẵn từ Kho Nhạc: ${creatorInitialTrack.title}`);
    }
  }, [creatorInitialTrack]);

  if (!creatorModalOpen) return null;

  const handlePhotoUpload = async (file) => {
    if (!file) return;
    const { url } = await uploadWeddingImage(file, 'creator');
    setHeroPhoto(url);
  };

  const handleAudioUpload = async (file) => {
    if (!file) return;
    setAudioUploading(true);
    setAudioMsg('');
    try {
      const { url, provider } = await uploadWeddingAudio(file, 'creator-audio');
      const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ');
      const saved = await addCustomMusicTrack({
        id: `user-trk-${Date.now()}`,
        title: cleanName || 'Nhạc Tự Tải Lên',
        artist: 'Nhạc của tôi',
        category: 'Nhạc Bạn Tự Tải Lên',
        duration: 'MP3 Riêng',
        mood: 'Tùy chỉnh',
        formatBadge: provider === 'local' ? 'Uploaded File' : `CDN · ${provider}`,
        isCustom: true,
        synthPreset: 0,
        audioUrl: url,
      });
      setSelectedMusicId(saved.id);
      setCustomAudioUrl('');
      setAudioMsg(`✓ Đã tải lên: ${saved.title}`);
    } catch (err) {
      setAudioMsg(err.message || 'Lỗi tải nhạc MP3.');
    } finally {
      setAudioUploading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    const d = new Date(dateIso);
    const pad = (n) => String(n).padStart(2, '0');
    const displayDate = `${pad(d.getDate())} . ${pad(d.getMonth() + 1)} . ${d.getFullYear()}`;
    const weekdays = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

    const baseTpl = DEFAULT_WEDDINGS[selectedTpl] || DEFAULT_WEDDINGS['minh-anh-quoc-bao'];
    let pickedTrack = allMusicTracks.find((m) => m.id === selectedMusicId);
    const trimmedUrl = customAudioUrl.trim();
    if (trimmedUrl) {
      if (isZingMp3Url(trimmedUrl)) {
        setAudioMsg('ZingMP3 không cho nhúng phát trực tiếp; hãy dán link YouTube của bài đó hoặc tải file MP3 từ máy lên.');
        setCreating(false);
        return;
      }
      const ytId = extractYouTubeId(trimmedUrl);
      pickedTrack = {
        id: `custom-url-${Date.now()}`,
        title: ytId ? 'Nhạc Cưới YouTube Riêng' : 'Nhạc Cưới Link Riêng',
        artist: ytId ? 'YouTube Stream' : 'Custom MP3 URL',
        synthPreset: 0,
        youtubeId: ytId || '',
        audioUrl: ytId ? '' : trimmedUrl,
      };
    }
    const createdMusic = pickedTrack
      ? [pickedTrack, ...baseTpl.music.filter((m) => m.id !== pickedTrack.id)]
      : baseTpl.music;

    const created = await createClientWedding({
      bride: bride.trim() || 'Cô Dâu',
      groom: groom.trim() || 'Chú Rể',
      templateSlug: selectedTpl,
      overrides: {
        heroPhoto,
        music: createdMusic,
        date: {
          ...baseTpl.date,
          iso: `${dateIso}:00+07:00`,
          display: displayDate,
          dayOfWeek: weekdays[d.getDay()] || 'Chủ Nhật',
        },
        venue: {
          ...baseTpl.venue,
          receptionName,
          receptionAddress,
        },
        bankAccounts: accountNo.trim()
          ? {
              ...baseTpl.bankAccounts,
              groom: {
                ...baseTpl.bankAccounts.groom,
                bankId,
                bankName: bankId,
                accountNo: accountNo.trim(),
                accountHolder: (accountHolder || groom).toUpperCase(),
              },
            }
          : baseTpl.bankAccounts,
      },
    });

    setCreating(false);
    setCreatedWedding(created);
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) setCreatorModalOpen(false);
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 90,
        background: 'rgba(12, 8, 10, 0.76)',
        backdropFilter: 'blur(12px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 640,
          maxHeight: '94vh',
          overflowY: 'auto',
          borderRadius: 24,
          background: '#fffdf9',
          color: '#23191c',
          padding: 'clamp(18px, 2.8vw, 26px)',
          boxShadow: '0 28px 70px rgba(0,0,0,0.45)',
          position: 'relative',
        }}
      >
        <button
          type="button"
          onClick={() => setCreatorModalOpen(false)}
          style={{
            position: 'absolute',
            top: 16,
            right: 16,
            width: 36,
            height: 36,
            borderRadius: '50%',
            border: '1px solid #eadad6',
            background: '#fff',
            color: '#23191c',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <X size={17} />
        </button>

        {createdWedding ? (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <CheckCircle2 size={28} color="#16a34a" />
              <div>
                <h2 style={{ fontSize: '1.3rem', fontWeight: 700, margin: 0 }}>
                  Đã Tạo Thiệp Cưới Riêng Thành Công!
                </h2>
                <p style={{ fontSize: '0.8rem', color: '#6b5e63', margin: 0 }}>
                  {createdWedding.couple?.bride} &amp; {createdWedding.couple?.groom} · /invite/{createdWedding.slug}
                </p>
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <GuestLinksGenerator
                wedding={createdWedding}
                onOpenGuest={(guest) => {
                  setCreatorModalOpen(false);
                  navigateTo('invite', {
                    slug: createdWedding.slug,
                    preview: false,
                    weddingData: createdWedding,
                    guestName: guest,
                  });
                }}
              />
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => {
                    setCreatorModalOpen(false);
                    setWorkspaceOpen(true);
                  }}
                  style={{
                    padding: '10px 16px',
                    borderRadius: 999,
                    border: '1px solid #dfd3d7',
                    background: '#fff',
                    color: '#22171a',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <FolderHeart size={15} color="#e84c61" />
                  <span>Quản lý trong Thiệp của tôi</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCreatedWedding(null)}
                  style={{
                    padding: '10px 16px',
                    borderRadius: 999,
                    border: '1px solid #dfd3d7',
                    background: '#fff',
                    color: '#5a4d52',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Tạo thêm thiệp khác
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setCreatorModalOpen(false);
                  navigateTo('invite', {
                    slug: createdWedding.slug,
                    preview: false,
                    weddingData: createdWedding,
                  });
                }}
                style={{
                  padding: '10px 20px',
                  borderRadius: 999,
                  border: 'none',
                  background: 'linear-gradient(135deg, #f25e74, #dc3b54)',
                  color: '#fff',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  boxShadow: '0 8px 20px rgba(232,76,97,0.28)',
                }}
              >
                <ExternalLink size={15} />
                <span>Mở Thiệp Sạch Ngay</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            <div style={{ marginBottom: 12 }}>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#e84c61' }}>
                Tạo thiệp cưới nhanh
              </span>
              <h2 style={{ fontSize: '1.45rem', fontWeight: 700, marginTop: 2 }}>
                Cá Nhân Hóa Thiệp Của Bạn
              </h2>
            </div>

            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="two-col-stack-sm" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={labelStyle}>1. Chọn mẫu thiết kế</label>
              <select
                value={selectedTpl}
                onChange={(e) => {
                  const nextSlug = e.target.value;
                  setSelectedTpl(nextSlug);
                  const tplObj = DEFAULT_WEDDINGS[nextSlug];
                  if (tplObj?.heroPhoto) setHeroPhoto(tplObj.heroPhoto);
                  if (tplObj?.music?.[0]?.id) setSelectedMusicId(tplObj.music[0].id);
                }}
                style={inputStyle}
              >
                {Object.values(DEFAULT_WEDDINGS).map((tpl) => (
                  <option key={tpl.slug} value={tpl.slug}>
                    {tpl.templateName} ({tpl.tier})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={labelStyle}>2. Chọn từ Kho nhạc</label>
              <select value={selectedMusicId} onChange={(e) => setSelectedMusicId(e.target.value)} style={inputStyle}>
                {allMusicTracks.map((trk) => (
                  <option key={trk.id} value={trk.id}>
                    {trk.isCustom ? '★ ' : ''}{trk.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Self-Serve Music Upload / Direct MP3 URL */}
          <div style={{ padding: 11, borderRadius: 14, background: '#f8f5f9', border: '1px solid #eadfe9' }}>
            <label style={{ ...labelStyle, color: '#6b3e63', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Music size={13} /> Tự Tải Nhạc MP3/WAV/M4A Của Bạn Lên (hoặc dán link MP3)
            </label>
            <div className="two-col-stack-sm" style={{ display: 'grid', gridTemplateColumns: '175px 1fr', gap: 8, alignItems: 'center' }}>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  padding: '9px 10px',
                  borderRadius: 10,
                  background: '#e84c61',
                  color: '#fff',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: audioUploading ? 'wait' : 'pointer',
                }}
              >
                <Upload size={13} />
                <span>{audioUploading ? 'Đang tải...' : 'Tải file MP3 từ máy'}</span>
                <input
                  type="file"
                  accept="audio/*"
                  disabled={audioUploading}
                  onChange={(e) => handleAudioUpload(e.target.files?.[0])}
                  style={{ display: 'none' }}
                />
              </label>
              <input
                type="url"
                placeholder="Hoặc dán link YouTube / link MP3 trực tiếp"
                value={customAudioUrl}
                onChange={(e) => {
                  const val = e.target.value;
                  setCustomAudioUrl(val);
                  if (isZingMp3Url(val)) {
                    setAudioMsg('ZingMP3 không hỗ trợ phát trực tiếp ra web ngoài — hãy dùng link YouTube hoặc tải file MP3!');
                  } else if (extractYouTubeId(val)) {
                    setAudioMsg('✓ Đã nhận diện link nhạc YouTube hợp lệ!');
                  } else {
                    setAudioMsg('');
                  }
                }}
                style={inputStyle}
              />
            </div>
            {audioMsg && (
              <p style={{ fontSize: '0.75rem', color: audioMsg.startsWith('✓') || audioMsg.startsWith('Đã') ? '#059669' : '#dc2626', marginTop: 6, fontWeight: 600 }}>
                {audioMsg}
              </p>
            )}
          </div>

          <div className="two-col-stack-sm" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={labelStyle}>Tên Cô Dâu *</label>
              <input type="text" required value={bride} onChange={(e) => setBride(e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Tên Chú Rể *</label>
              <input type="text" required value={groom} onChange={(e) => setGroom(e.target.value)} style={inputStyle} />
            </div>
          </div>

          <div className="two-col-stack-sm" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={labelStyle}>Ngày giờ tổ chức tiệc</label>
              <input type="datetime-local" value={dateIso} onChange={(e) => setDateIso(e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Ảnh cưới chính</label>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  padding: '9px 12px',
                  borderRadius: 11,
                  border: '1px dashed #e84c61',
                  background: '#fff5f7',
                  color: '#d83a54',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <Upload size={15} />
                <span>Tải ảnh từ máy</span>
                <input type="file" accept="image/*" onChange={(e) => handlePhotoUpload(e.target.files?.[0])} style={{ display: 'none' }} />
              </label>
            </div>
          </div>

          <div className="two-col-stack-sm" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={labelStyle}>Tên sảnh tiệc / Nhà hàng</label>
              <input type="text" value={receptionName} onChange={(e) => setReceptionName(e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Địa chỉ</label>
              <input type="text" value={receptionAddress} onChange={(e) => setReceptionAddress(e.target.value)} style={inputStyle} />
            </div>
          </div>

          <div style={{ padding: 12, borderRadius: 14, background: '#faf5f6', border: '1px solid #f0dfe3' }}>
            <label style={{ ...labelStyle, color: '#d83a54' }}>Thông tin VietQR Mừng Cưới (tùy chọn)</label>
            <div className="three-col-stack-sm" style={{ display: 'grid', gridTemplateColumns: '110px 1fr 1fr', gap: 8 }}>
              <select value={bankId} onChange={(e) => setBankId(e.target.value)} style={inputStyle}>
                <option value="VCB">VCB</option>
                <option value="TCB">TCB</option>
                <option value="MB">MB Bank</option>
                <option value="ACB">ACB</option>
                <option value="BIDV">BIDV</option>
                <option value="VPB">VPBank</option>
              </select>
              <input type="text" placeholder="Số tài khoản" value={accountNo} onChange={(e) => setAccountNo(e.target.value)} style={inputStyle} />
              <input type="text" placeholder="Tên chủ TK" value={accountHolder} onChange={(e) => setAccountHolder(e.target.value)} style={inputStyle} />
            </div>
          </div>

          <button
            type="submit"
            disabled={creating}
            style={{
              marginTop: 6,
              padding: '13px 24px',
              borderRadius: 999,
              border: 'none',
              background: 'linear-gradient(135deg, #f25e74, #dc3b54)',
              color: '#fff',
              fontSize: '0.92rem',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              cursor: 'pointer',
              boxShadow: '0 10px 26px rgba(232,76,97,0.3)',
            }}
          >
            <Sparkles size={16} />
            <span>{creating ? 'Đang khởi tạo...' : 'Tạo Thiệp & Xuất Link Khách Mời'}</span>
            <ArrowRight size={16} />
          </button>
        </form>
          </>
        )}
      </div>
    </div>
  );
}

const labelStyle = {
  display: 'block',
  fontSize: '0.78rem',
  fontWeight: 600,
  color: '#5a4c50',
  marginBottom: 5,
};

const inputStyle = {
  width: '100%',
  padding: '9px 12px',
  borderRadius: 11,
  border: '1px solid #e5d8d5',
  background: '#fff',
  color: '#23191c',
  fontSize: '0.86rem',
  outline: 'none',
  fontFamily: 'inherit',
};
