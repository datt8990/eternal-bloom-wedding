import React, { useEffect, useState } from 'react';
import {
  Users,
  CalendarClock,
  Images,
  Heart,
  Palette,
  QrCode,
  ClipboardList,
  Plus,
  Trash2,
  Upload,
  Download,
  Copy,
  Check,
  Eye,
  EyeOff,
  FileSpreadsheet,
  ArrowUp,
  ArrowDown,
  ExternalLink,
  FolderPlus,
  Save,
  Cloud,
  Mail,
  Music,
  LogOut,
  ShieldCheck,
  Play,
} from 'lucide-react';
import QRCode from 'qrcode';
import { useWedding } from '../../context/WeddingContext';
import { THEME_LIST } from '../../config/themes';
import { DEFAULT_WEDDINGS } from '../../config/weddings';
import { WEDDING_MUSIC_LIBRARY } from '../../config/musicLibrary';
import { uploadWeddingImage, uploadWeddingAudio, getActiveCloudConfig } from '../../utils/cloudUpload';
import {
  encodeWeddingShareHash,
  isSupabaseConnected,
  saveCloudSettings,
  setCustomAdminPasscode,
} from '../../utils/storage';
import GoogleMapPicker from './GoogleMapPicker';
import GuestLinksGenerator from '../platform/GuestLinksGenerator';

const ADMIN_TABS = [
  { id: 'couple', label: 'Cô Dâu, Chú Rể & Mục Hiển Thị', icon: Users },
  { id: 'schedule', label: 'Thời Gian, Địa Điểm & GG Maps', icon: CalendarClock },
  { id: 'photos', label: 'Toàn Bộ Hình Ảnh (Cloud CDN)', icon: Images },
  { id: 'story', label: 'Câu Chuyện Tình Yêu', icon: Heart },
  { id: 'theme', label: '3D, Màu Sắc & Âm Nhạc MP3', icon: Palette },
  { id: 'cloud', label: 'Vercel Cloud, Email & Bảo Mật', icon: Cloud },
  { id: 'publish', label: 'Xuất Link & Mã QR Bán', icon: QrCode },
  { id: 'guests', label: 'Lời Chúc Khách Mời', icon: ClipboardList },
];

export default function AdminPortal() {
  const {
    wedding,
    registry,
    updateWeddingConfig,
    setThemeId,
    selectClientWedding,
    createClientWedding,
    deleteClientWedding,
    exitAdminView,
    navigateTo,
    logoutAdmin,
    rsvps,
    deleteRsvpEntry,
    sentEmails,
    sendTestEmailDemo,
    wishes,
    toggleWishApproval,
    deleteWishEntry,
    trackIndex,
    selectTrack,
    allMusicTracks,
    setScenePhase,
    reducedMotion,
    setReducedMotion,
  } = useWedding();

  const [tab, setTab] = useState('couple');
  const [newBride, setNewBride] = useState('');
  const [newGroom, setNewGroom] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [templateSlug, setTemplateSlug] = useState('minh-anh-quoc-bao');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Cloud & Email settings state
  const [cloudCfg, setCloudCfg] = useState(() => getActiveCloudConfig());
  const [testEmailTo, setTestEmailTo] = useState('');
  const [previewEmailHtml, setPreviewEmailHtml] = useState('');
  const [newPasscode, setNewPasscode] = useState('');

  const shareUrl = (() => {
    if (typeof window === 'undefined') return '';
    const encoded = encodeWeddingShareHash(wedding);
    return `${window.location.origin}/invite/${wedding.slug}?studio=${encoded}`;
  })();

  const simpleClientUrl = (() => {
    if (typeof window === 'undefined') return '';
    return `${window.location.origin}/invite/${wedding.slug}`;
  })();

  useEffect(() => {
    if (!shareUrl) return;
    QRCode.toDataURL(shareUrl, {
      width: 600,
      margin: 2,
      color: { dark: '#24171a', light: '#fbf6ef' },
    })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [shareUrl]);

  const flashNotice = (msg) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 3400);
  };

  const handleCreateClient = async (e) => {
    e.preventDefault();
    if (!newBride.trim() || !newGroom.trim()) return;
    const created = await createClientWedding({
      bride: newBride.trim(),
      groom: newGroom.trim(),
      customSlug: newSlug.trim(),
      templateSlug,
    });
    setNewBride('');
    setNewGroom('');
    setNewSlug('');
    setShowCreateForm(false);
    flashNotice(`Đã tạo thiệp mới từ mẫu (${created.slug})`);
  };

  const handleImageUpload = async (file, onResult) => {
    if (!file) return;
    setUploading(true);
    try {
      const { url, provider } = await uploadWeddingImage(file, wedding.slug);
      onResult(url);
      if (provider === 'local') {
        flashNotice('Đã lưu ảnh nội bộ (hãy gắn Cloudinary/Supabase trong tab Cloud để mọi khách trên Vercel đều xem được).');
      } else {
        flashNotice(`Đã tải ảnh lên ${provider.toUpperCase()} CDN thành công!`);
      }
    } catch (err) {
      flashNotice(err.message || 'Lỗi tải ảnh.');
    } finally {
      setUploading(false);
    }
  };

  const handleAudioUpload = async (file, trackIdx) => {
    if (!file) return;
    setUploading(true);
    try {
      const { url, provider } = await uploadWeddingAudio(file, wedding.slug);
      updateWeddingConfig((p) => ({
        ...p,
        music: p.music.map((m, i) => (i === trackIdx ? { ...m, audioUrl: url, title: file.name.replace(/\.[^.]+$/, '') } : m)),
      }));
      flashNotice(`Đã tải nhạc MP3 (${provider}) thành công!`);
    } catch (err) {
      flashNotice(err.message || 'Lỗi tải nhạc.');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveCloudSettings = (e) => {
    e.preventDefault();
    saveCloudSettings(cloudCfg);
    flashNotice('Đã lưu cấu hình Cloudinary / Supabase / EmailJS.');
  };

  const handleTestEmailSend = async (e) => {
    e.preventDefault();
    if (!testEmailTo.trim()) return;
    const receipt = await sendTestEmailDemo(testEmailTo.trim());
    setPreviewEmailHtml(receipt.html);
    flashNotice(receipt.note);
  };

  const handleUpdatePasscode = async (e) => {
    e.preventDefault();
    if (newPasscode.trim().length < 4) {
      flashNotice('Mật khẩu mới cần ít nhất 4 ký tự.');
      return;
    }
    await setCustomAdminPasscode(newPasscode.trim());
    setNewPasscode('');
    flashNotice('Đã đổi mật khẩu truy cập /admin thành công.');
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(wedding, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wedding-${wedding.slug}.json`;
    a.click();
    URL.revokeObjectURL(url);
    flashNotice('Đã xuất JSON cấu hình.');
  };

  const handleImportJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed.couple || !parsed.date || !parsed.venue) {
          flashNotice('Tệp JSON không hợp lệ.');
          return;
        }
        updateWeddingConfig({ ...parsed, slug: parsed.slug || wedding.slug });
        flashNotice('Đã nhập cấu hình từ JSON.');
      } catch {
        flashNotice('Không đọc được tệp JSON.');
      }
    };
    reader.readAsText(file);
  };

  const handleExportCsv = () => {
    const headers = ['Họ Tên', 'Email', 'SĐT', 'Tham dự', 'Số khách', 'Thực đơn', 'Lời nhắn'];
    const rows = rsvps.map((r) => [
      `"${(r.name || '').replace(/"/g, '""')}"`,
      `"${r.email || ''}"`,
      `"${r.phone || ''}"`,
      r.attending === 'yes' ? 'Có' : 'Không',
      r.guestsCount || 0,
      `"${r.dietary || ''}"`,
      `"${(r.message || '').replace(/"/g, '""')}"`,
    ]);
    const csv = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rsvp-${wedding.slug}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const isoToDatetimeLocal = (isoStr) => {
    try {
      const d = new Date(isoStr);
      const pad = (n) => String(n).padStart(2, '0');
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    } catch {
      return '2026-12-20T18:00';
    }
  };

  const confirmedCount = rsvps.filter((r) => r.attending === 'yes').length;
  const totalGuests = rsvps.reduce((s, r) => (r.attending === 'yes' ? s + (Number(r.guestsCount) || 1) : s), 0);
  const clientList = Object.values(registry);
  const isCloudImageReady = Boolean(
    (cloudCfg.cloudinaryCloudName && cloudCfg.cloudinaryUploadPreset) || (cloudCfg.supabaseUrl && cloudCfg.supabaseKey)
  );

  return (
    <div
      role="region"
      aria-label="Trang Quản Trị CMS Thiệp Cưới 3D"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 95,
        background: '#110b0e',
        color: '#f8f2ec',
        display: 'grid',
        gridTemplateColumns: 'minmax(260px, 300px) 1fr',
        overflow: 'hidden',
      }}
      className="admin-portal-shell"
    >
      {/* Left Sidebar */}
      <aside
        style={{
          background: '#181014',
          borderRight: '1px solid rgba(212, 175, 114, 0.22)',
          display: 'flex',
          flexDirection: 'column',
          overflowY: 'auto',
          padding: '20px 16px',
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <span style={{ fontSize: '0.64rem', letterSpacing: '0.24em', textTransform: 'uppercase', color: '#e4c486' }}>
              Protected CMS
            </span>
            <h2 className="font-display" style={{ fontSize: '1.4rem', fontWeight: 600, color: '#fff' }}>
              Quản Trị Bán Hàng
            </h2>
          </div>
          <button type="button" onClick={logoutAdmin} title="Khóa & Đăng xuất" style={iconBtnStyle}>
            <LogOut size={16} />
          </button>
        </div>

        {/* Client Switcher + Clone from 4 Templates */}
        <div style={cardBoxStyleCompact}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: '0.74rem', fontWeight: 600, color: '#e4c486' }}>
              Khách hàng ({clientList.length})
            </span>
            <button
              type="button"
              onClick={() => setShowCreateForm((v) => !v)}
              style={{
                background: 'rgba(212,175,114,0.2)',
                border: '1px solid rgba(212,175,114,0.45)',
                color: '#fff',
                borderRadius: 8,
                padding: '4px 8px',
                fontSize: '0.7rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                cursor: 'pointer',
              }}
            >
              <FolderPlus size={12} />
              <span>Tạo từ mẫu</span>
            </button>
          </div>

          {showCreateForm && (
            <form onSubmit={handleCreateClient} style={{ display: 'flex', flexDirection: 'column', gap: 7, marginBottom: 10 }}>
              <select value={templateSlug} onChange={(e) => setTemplateSlug(e.target.value)} style={adminInputStyle}>
                {Object.values(DEFAULT_WEDDINGS).map((tpl) => (
                  <option key={tpl.slug} value={tpl.slug}>
                    {tpl.templateName || `${tpl.couple.bride} & ${tpl.couple.groom}`}
                  </option>
                ))}
              </select>
              <input type="text" required placeholder="Tên cô dâu *" value={newBride} onChange={(e) => setNewBride(e.target.value)} style={adminInputStyle} />
              <input type="text" required placeholder="Tên chú rể *" value={newGroom} onChange={(e) => setNewGroom(e.target.value)} style={adminInputStyle} />
              <input type="text" placeholder="Slug URL khách (tùy chọn)" value={newSlug} onChange={(e) => setNewSlug(e.target.value)} style={adminInputStyle} />
              <button type="submit" className="btn-gold-shimmer" style={{ padding: '7px 12px', fontSize: '0.74rem' }}>
                Khởi tạo thiệp khách hàng
              </button>
            </form>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 5, maxHeight: 155, overflowY: 'auto' }}>
            {clientList.map((c) => {
              const active = c.slug === wedding.slug;
              return (
                <div
                  key={c.slug}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '6px 9px',
                    borderRadius: 10,
                    background: active ? 'rgba(212,175,114,0.22)' : 'transparent',
                    border: active ? '1px solid rgba(212,175,114,0.5)' : '1px solid transparent',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => selectClientWedding(c.slug)}
                    style={{ background: 'none', border: 'none', color: active ? '#fff' : '#cbb9be', textAlign: 'left', cursor: 'pointer', flex: 1, minWidth: 0 }}
                  >
                    <div style={{ fontSize: '0.79rem', fontWeight: active ? 600 : 400, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {c.couple.bride} &amp; {c.couple.groom}
                    </div>
                    <div style={{ fontSize: '0.65rem', opacity: 0.65 }}>/{c.slug}</div>
                  </button>
                  {clientList.length > 1 && (
                    <button type="button" onClick={() => deleteClientWedding(c.slug)} title="Xóa thiệp" style={{ background: 'none', border: 'none', color: '#c4838e', cursor: 'pointer', padding: 4 }}>
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {ADMIN_TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '9px 11px',
                  borderRadius: 12,
                  border: active ? '1px solid rgba(212,175,114,0.45)' : '1px solid transparent',
                  background: active ? 'rgba(212, 175, 114, 0.16)' : 'transparent',
                  color: active ? '#f6dca8' : '#d2c2c6',
                  fontSize: '0.8rem',
                  fontWeight: active ? 600 : 400,
                  textAlign: 'left',
                  cursor: 'pointer',
                }}
              >
                <Icon size={15} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </nav>

        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button
            type="button"
            onClick={() => {
              setScenePhase('world');
              exitAdminView();
            }}
            className="btn-gold-shimmer"
            style={{ width: '100%', padding: '10px 14px', fontSize: '0.76rem' }}
          >
            <ExternalLink size={14} />
            <span>Xem Thiệp Thực Tế</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setScenePhase('invitation');
              exitAdminView();
            }}
            className="btn-glass-outline"
            style={{ width: '100%', padding: '9px 14px', fontSize: '0.74rem' }}
          >
            Xem Cảnh Mở Thư 3D
          </button>
        </div>
      </aside>

      {/* Main Editor */}
      <main style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div
          style={{
            padding: '15px 28px',
            borderBottom: '1px solid rgba(212, 175, 114, 0.2)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            background: '#140d11',
          }}
        >
          <div>
            <h3 className="font-display" style={{ fontSize: '1.5rem', color: '#fff' }}>
              {ADMIN_TABS.find((t) => t.id === tab)?.label}
            </h3>
            <p style={{ fontSize: '0.75rem', color: '#baa8ad' }}>
              Đang chỉnh sửa: <strong style={{ color: '#f4d9a6' }}>{wedding.couple.bride} &amp; {wedding.couple.groom}</strong> ·{' '}
              <span style={{ color: isCloudImageReady ? '#b7f4c9' : '#f4d9a6' }}>
                {isCloudImageReady ? 'Cloud CDN Ready (Vercel)' : 'Chế độ Local Preview'}
              </span>
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {uploading && <span style={{ fontSize: '0.76rem', color: '#f4d9a6' }}>Đang tải tệp lên...</span>}
            {statusMsg && (
              <span style={{ fontSize: '0.75rem', padding: '6px 12px', borderRadius: 999, background: 'rgba(104, 185, 132, 0.2)', border: '1px solid rgba(104, 185, 132, 0.45)', color: '#baf4cc' }}>
                {statusMsg}
              </span>
            )}
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.74rem', color: '#e4c486', padding: '6px 12px', borderRadius: 999, border: '1px solid rgba(212,175,114,0.3)' }}>
              <Save size={13} /> Tự động lưu
            </span>
          </div>
        </div>

        <div style={{ padding: '24px 28px 60px', overflowY: 'auto', flex: 1 }}>
          {/* TAB 1: COUPLE + OPENING + VISIBILITY */}
          {tab === 'couple' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <div style={cardBoxStyle}>
                <h4 style={cardHeadingStyle}>Thông Tin Cô Dâu, Chú Rể &amp; Gia Đình</h4>
                <div style={grid2Col}>
                  <Field label="Tên ngắn Cô dâu" value={wedding.couple.bride} onChange={(v) => updateWeddingConfig((p) => ({ ...p, couple: { ...p.couple, bride: v } }))} />
                  <Field label="Tên ngắn Chú rể" value={wedding.couple.groom} onChange={(v) => updateWeddingConfig((p) => ({ ...p, couple: { ...p.couple, groom: v } }))} />
                  <Field label="Họ tên đầy đủ Cô dâu" value={wedding.couple.brideFull} onChange={(v) => updateWeddingConfig((p) => ({ ...p, couple: { ...p.couple, brideFull: v } }))} />
                  <Field label="Họ tên đầy đủ Chú rể" value={wedding.couple.groomFull} onChange={(v) => updateWeddingConfig((p) => ({ ...p, couple: { ...p.couple, groomFull: v } }))} />
                  <Field label="Chữ lồng con dấu sáp (Initials)" value={wedding.couple.initials} onChange={(v) => updateWeddingConfig((p) => ({ ...p, couple: { ...p.couple, initials: v } }))} />
                  <Field label="Email nhận thông báo RSVP (Chủ tiệc)" value={wedding.contactEmail} onChange={(v) => updateWeddingConfig((p) => ({ ...p, contactEmail: v }))} />
                  <Field label="Song thân Nhà Gái" value={wedding.couple.brideParents} onChange={(v) => updateWeddingConfig((p) => ({ ...p, couple: { ...p.couple, brideParents: v } }))} />
                  <Field label="Song thân Nhà Trai" value={wedding.couple.groomParents} onChange={(v) => updateWeddingConfig((p) => ({ ...p, couple: { ...p.couple, groomParents: v } }))} />
                  <div style={{ gridColumn: '1 / -1', padding: '10px 12px', borderRadius: 10, background: 'rgba(212,175,114,0.08)', border: '1px solid rgba(212,175,114,0.22)' }}>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: '0.84rem', fontWeight: 600 }}>
                      <input
                        type="checkbox"
                        checked={Boolean(wedding.couple.showFamilyOrder)}
                        onChange={(e) =>
                          updateWeddingConfig((p) => ({
                            ...p,
                            couple: { ...p.couple, showFamilyOrder: e.target.checked },
                          }))
                        }
                      />
                      <span>Hiển thị vai vế gia đình (tùy chọn thêm)</span>
                    </label>
                  </div>
                  {wedding.couple.showFamilyOrder && (
                    <>
                      <Field label="Vai vế Cô dâu (tùy chọn)" value={wedding.couple.brideTitle || ''} onChange={(v) => updateWeddingConfig((p) => ({ ...p, couple: { ...p.couple, brideTitle: v } }))} />
                      <Field label="Vai vế Chú rể (tùy chọn)" value={wedding.couple.groomTitle || ''} onChange={(v) => updateWeddingConfig((p) => ({ ...p, couple: { ...p.couple, groomTitle: v } }))} />
                    </>
                  )}
                  <Field label="Tagline" value={wedding.couple.tagline} onChange={(v) => updateWeddingConfig((p) => ({ ...p, couple: { ...p.couple, tagline: v } }))} />
                  <Field label="Tiêu đề Thiệp mời" value={wedding.couple.invitationGreeting} onChange={(v) => updateWeddingConfig((p) => ({ ...p, couple: { ...p.couple, invitationGreeting: v } }))} />
                  <div style={{ gridColumn: '1 / -1' }}>
                    <Field label="Câu trích dẫn tình yêu" value={wedding.couple.quote} multiline onChange={(v) => updateWeddingConfig((p) => ({ ...p, couple: { ...p.couple, quote: v } }))} />
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <Field label="Nội dung lời mời" value={wedding.couple.invitationMessage} multiline onChange={(v) => updateWeddingConfig((p) => ({ ...p, couple: { ...p.couple, invitationMessage: v } }))} />
                  </div>
                </div>
              </div>

              <div style={cardBoxStyle}>
                <h4 style={cardHeadingStyle}>Tùy Biến Cảnh Mở Thư &amp; Bật/Tắt Các Phân Đoạn</h4>
                <div style={grid2Col}>
                  <Field
                    label="Chữ lời mời ở Cảnh 01"
                    value={wedding.opening?.topLabel || 'Trân Trọng Kính Mời'}
                    onChange={(v) => updateWeddingConfig((p) => ({ ...p, opening: { ...(p.opening || {}), topLabel: v } }))}
                  />
                  <Field
                    label="Chữ trên nút mở phong thư 3D"
                    value={wedding.opening?.buttonLabel || 'Mở Thiệp'}
                    onChange={(v) => updateWeddingConfig((p) => ({ ...p, opening: { ...(p.opening || {}), buttonLabel: v } }))}
                  />
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 16 }}>
                  {[
                    { key: 'countdown', label: 'Đếm Ngược' },
                    { key: 'calendar', label: 'Lịch Tháng Cưới' },
                    { key: 'details', label: 'Lễ Cưới & Lịch Trình' },
                    { key: 'story', label: 'Câu Chuyện Tình Yêu' },
                    { key: 'gallery', label: 'Album Ảnh Cưới' },
                    { key: 'location', label: 'Địa Điểm & Google Maps' },
                    { key: 'giftBox', label: 'Hộp Mừng Cưới VietQR' },
                    { key: 'wishes', label: 'Sổ Lưu Bút Lời Chúc' },
                  ].map((sec) => {
                    const checked = wedding.visibleSections?.[sec.key] !== false;
                    return (
                      <label key={sec.key} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '7px 12px', borderRadius: 10, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(212,175,114,0.22)', fontSize: '0.82rem', cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            updateWeddingConfig((p) => ({
                              ...p,
                              visibleSections: { ...(p.visibleSections || {}), [sec.key]: e.target.checked },
                            }))
                          }
                        />
                        <span>Hiện {sec.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SCHEDULE + GOOGLE MAPS PICKER */}
          {tab === 'schedule' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div style={cardBoxStyle}>
                <h4 style={cardHeadingStyle}>Ngày Cưới &amp; Đồng Hồ Đếm Ngược</h4>
                <div style={grid2Col}>
                  <div>
                    <label style={labelStyle}>Ngày giờ diễn ra (Real-time Countdown)</label>
                    <input
                      type="datetime-local"
                      value={isoToDatetimeLocal(wedding.date.iso)}
                      onChange={(e) => {
                        if (!e.target.value) return;
                        updateWeddingConfig((p) => ({ ...p, date: { ...p.date, iso: `${e.target.value}:00+07:00` } }));
                      }}
                      style={adminInputStyle}
                    />
                  </div>
                  <Field label="Ngày hiển thị (VD: 20 . 12 . 2026)" value={wedding.date.display} onChange={(v) => updateWeddingConfig((p) => ({ ...p, date: { ...p.date, display: v } }))} />
                  <Field label="Thứ" value={wedding.date.dayOfWeek} onChange={(v) => updateWeddingConfig((p) => ({ ...p, date: { ...p.date, dayOfWeek: v } }))} />
                  <Field label="Ngày Âm lịch" value={wedding.date.lunarDate} onChange={(v) => updateWeddingConfig((p) => ({ ...p, date: { ...p.date, lunarDate: v } }))} />
                </div>
              </div>

              <div style={cardBoxStyle}>
                <h4 style={cardHeadingStyle}>Địa Điểm Lễ &amp; Tiệc Cưới</h4>
                <div style={grid2Col}>
                  <Field label="Giờ Lễ Vu Quy / Thành Hôn" value={wedding.date.ceremonyTime} onChange={(v) => updateWeddingConfig((p) => ({ ...p, date: { ...p.date, ceremonyTime: v } }))} />
                  <Field label="Tên địa điểm làm Lễ" value={wedding.venue.ceremonyName} onChange={(v) => updateWeddingConfig((p) => ({ ...p, venue: { ...p.venue, ceremonyName: v } }))} />
                  <div style={{ gridColumn: '1 / -1' }}>
                    <Field label="Địa chỉ làm Lễ" value={wedding.venue.ceremonyAddress} onChange={(v) => updateWeddingConfig((p) => ({ ...p, venue: { ...p.venue, ceremonyAddress: v } }))} />
                  </div>
                  <Field label="Giờ đón khách" value={wedding.date.receptionWelcome} onChange={(v) => updateWeddingConfig((p) => ({ ...p, date: { ...p.date, receptionWelcome: v } }))} />
                  <Field label="Giờ khai tiệc" value={wedding.date.receptionTime} onChange={(v) => updateWeddingConfig((p) => ({ ...p, date: { ...p.date, receptionTime: v } }))} />
                  <Field label="Tên Nhà hàng / Sảnh tiệc" value={wedding.venue.receptionName} onChange={(v) => updateWeddingConfig((p) => ({ ...p, venue: { ...p.venue, receptionName: v } }))} />
                  <Field label="Địa chỉ Nhà hàng / Sảnh tiệc" value={wedding.venue.receptionAddress} onChange={(v) => updateWeddingConfig((p) => ({ ...p, venue: { ...p.venue, receptionAddress: v } }))} />
                  <div style={{ gridColumn: '1 / -1' }}>
                    <Field label="Ghi chú đỗ xe / Chỉ đường" value={wedding.venue.directionsNote} multiline onChange={(v) => updateWeddingConfig((p) => ({ ...p, venue: { ...p.venue, directionsNote: v } }))} />
                  </div>
                </div>
              </div>

              {/* Google Maps Interactive Venue Picker */}
              <GoogleMapPicker
                venue={wedding.venue}
                onChangeVenue={(nextVenue) => updateWeddingConfig((p) => ({ ...p, venue: nextVenue }))}
              />

              {/* Schedule & Dress Code */}
              <div style={cardBoxStyle}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <h4 style={cardHeadingStyle}>Lịch Trình Sự Kiện</h4>
                  <button
                    type="button"
                    onClick={() => updateWeddingConfig((p) => ({ ...p, schedule: [...p.schedule, { time: '21:00', title: 'Sự kiện mới', desc: 'Mô tả...' }] }))}
                    className="btn-glass-outline"
                    style={{ padding: '6px 14px', fontSize: '0.78rem' }}
                  >
                    <Plus size={14} /> Thêm mốc
                  </button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {wedding.schedule.map((item, idx) => (
                    <div key={idx} style={{ display: 'grid', gridTemplateColumns: '88px 1fr 1.4fr auto', gap: 8, alignItems: 'center' }}>
                      <input type="text" value={item.time} onChange={(e) => { const v = e.target.value; updateWeddingConfig((p) => ({ ...p, schedule: p.schedule.map((s, i) => (i === idx ? { ...s, time: v } : s)) })); }} style={adminInputStyle} />
                      <input type="text" value={item.title} onChange={(e) => { const v = e.target.value; updateWeddingConfig((p) => ({ ...p, schedule: p.schedule.map((s, i) => (i === idx ? { ...s, title: v } : s)) })); }} style={adminInputStyle} />
                      <input type="text" value={item.desc} onChange={(e) => { const v = e.target.value; updateWeddingConfig((p) => ({ ...p, schedule: p.schedule.map((s, i) => (i === idx ? { ...s, desc: v } : s)) })); }} style={adminInputStyle} />
                      <button type="button" onClick={() => updateWeddingConfig((p) => ({ ...p, schedule: p.schedule.filter((_, i) => i !== idx) }))} style={iconBtnStyle}><Trash2 size={14} /></button>
                    </div>
                  ))}
                </div>
              </div>

              <div style={cardBoxStyle}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <h4 style={cardHeadingStyle}>Dress Code</h4>
                  <button
                    type="button"
                    onClick={() => updateWeddingConfig((p) => ({ ...p, dressCode: { ...p.dressCode, colors: [...p.dressCode.colors, { name: 'Màu mới', hex: '#D4AF72' }] } }))}
                    className="btn-glass-outline"
                    style={{ padding: '6px 14px', fontSize: '0.78rem' }}
                  >
                    <Plus size={14} /> Thêm màu
                  </button>
                </div>
                <div style={grid2Col}>
                  <Field label="Tiêu đề Dress Code" value={wedding.dressCode.title} onChange={(v) => updateWeddingConfig((p) => ({ ...p, dressCode: { ...p.dressCode, title: v } }))} />
                  <Field label="Ghi chú trang phục" value={wedding.dressCode.note} onChange={(v) => updateWeddingConfig((p) => ({ ...p, dressCode: { ...p.dressCode, note: v } }))} />
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 12 }}>
                  {wedding.dressCode.colors.map((c, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.04)', padding: '5px 9px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.1)' }}>
                      <input type="color" value={c.hex} onChange={(e) => { const hex = e.target.value; updateWeddingConfig((p) => ({ ...p, dressCode: { ...p.dressCode, colors: p.dressCode.colors.map((cl, i) => (i === idx ? { ...cl, hex } : cl)) } })); }} style={{ width: 26, height: 26, border: 'none', background: 'none', cursor: 'pointer' }} />
                      <input type="text" value={c.name} onChange={(e) => { const name = e.target.value; updateWeddingConfig((p) => ({ ...p, dressCode: { ...p.dressCode, colors: p.dressCode.colors.map((cl, i) => (i === idx ? { ...cl, name } : cl)) } })); }} style={{ ...adminInputStyle, width: 105, padding: '5px 8px' }} />
                      <button type="button" onClick={() => updateWeddingConfig((p) => ({ ...p, dressCode: { ...p.dressCode, colors: p.dressCode.colors.filter((_, i) => i !== idx) } }))} style={{ background: 'none', border: 'none', color: '#c4838e', cursor: 'pointer' }}><Trash2 size={13} /></button>
                    </div>
                  ))}
                </div>
              </div>

              {/* VietQR Mừng Cưới 2 Họ */}
              <div style={cardBoxStyle}>
                <h4 style={cardHeadingStyle}>Tài Khoản VietQR Mừng Cưới (Nhà Trai &amp; Nhà Gái)</h4>
                <div style={grid2Col}>
                  {['groom', 'bride'].map((side) => {
                    const acc = wedding.bankAccounts?.[side] || {};
                    return (
                      <div key={side} style={{ padding: 14, borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(212,175,114,0.18)', display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <strong style={{ color: '#f4d9a6', fontSize: '0.88rem' }}>
                          {side === 'groom' ? 'Tài khoản Nhà Trai' : 'Tài khoản Nhà Gái'}
                        </strong>
                        <Field
                          label="Mã Ngân Hàng (VCB, TCB, MB, ACB, BIDV, VPB...)"
                          value={acc.bankId || ''}
                          onChange={(v) =>
                            updateWeddingConfig((p) => ({
                              ...p,
                              bankAccounts: { ...(p.bankAccounts || {}), [side]: { ...acc, bankId: v, bankName: v } },
                            }))
                          }
                        />
                        <Field
                          label="Số Tài Khoản"
                          value={acc.accountNo || ''}
                          onChange={(v) =>
                            updateWeddingConfig((p) => ({
                              ...p,
                              bankAccounts: { ...(p.bankAccounts || {}), [side]: { ...acc, accountNo: v } },
                            }))
                          }
                        />
                        <Field
                          label="Tên Chủ Tài Khoản (Không dấu)"
                          value={acc.accountHolder || ''}
                          onChange={(v) =>
                            updateWeddingConfig((p) => ({
                              ...p,
                              bankAccounts: { ...(p.bankAccounts || {}), [side]: { ...acc, accountHolder: v } },
                            }))
                          }
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: PHOTOS + CLOUDINARY/SUPABASE */}
          {tab === 'photos' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {!isCloudImageReady && (
                <div style={{ padding: '14px 18px', borderRadius: 14, background: 'rgba(212,175,114,0.12)', border: '1px solid rgba(212,175,114,0.45)', fontSize: '0.84rem', color: '#f6dca8' }}>
                  <strong>Lưu ý khi deploy Vercel:</strong> Hiện chưa kết nối Cloudinary / Supabase Storage nên ảnh tải từ máy sẽ lưu nội bộ trên trình duyệt này. Vào tab <strong>Vercel Cloud, Email &amp; Bảo Mật</strong> để nhập Cloudinary Cloud Name (miễn phí) giúp ảnh upload hiển thị trên mọi điện thoại khách mời!
                </div>
              )}

              <div style={grid2Col}>
                <div style={cardBoxStyle}>
                  <h4 style={cardHeadingStyle}>Ảnh Cưới Chính (Hero)</h4>
                  <img src={wedding.heroPhoto} alt="Hero" style={{ width: '100%', height: 200, objectFit: 'cover', borderRadius: 12, marginBottom: 12 }} />
                  <label style={uploadBtnStyle}>
                    <Upload size={15} />
                    <span>Tải ảnh từ máy tính</span>
                    <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e.target.files?.[0], (url) => updateWeddingConfig((p) => ({ ...p, heroPhoto: url })))} style={{ display: 'none' }} />
                  </label>
                  <input type="text" placeholder="Hoặc dán URL ảnh..." value={wedding.heroPhoto} onChange={(e) => updateWeddingConfig((p) => ({ ...p, heroPhoto: e.target.value }))} style={{ ...adminInputStyle, marginTop: 8 }} />
                </div>

                <div style={cardBoxStyle}>
                  <h4 style={cardHeadingStyle}>Ảnh Không Gian Địa Điểm</h4>
                  <img src={wedding.venue.photo} alt="Venue" style={{ width: '100%', height: 200, objectFit: 'cover', borderRadius: 12, marginBottom: 12 }} />
                  <label style={uploadBtnStyle}>
                    <Upload size={15} />
                    <span>Tải ảnh địa điểm</span>
                    <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e.target.files?.[0], (url) => updateWeddingConfig((p) => ({ ...p, venue: { ...p.venue, photo: url } })))} style={{ display: 'none' }} />
                  </label>
                  <input type="text" placeholder="Hoặc dán URL ảnh..." value={wedding.venue.photo} onChange={(e) => updateWeddingConfig((p) => ({ ...p, venue: { ...p.venue, photo: e.target.value } }))} style={{ ...adminInputStyle, marginTop: 8 }} />
                </div>
              </div>

              <div style={cardBoxStyle}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <h4 style={cardHeadingStyle}>Album Ảnh Cưới ({wedding.gallery.length} ảnh)</h4>
                  <button
                    type="button"
                    onClick={() =>
                      updateWeddingConfig((p) => ({
                        ...p,
                        gallery: [...p.gallery, { id: `g-${Date.now()}`, src: '/images/couple-hero.jpg', title: 'Khoảnh Khắc Mới', caption: 'Chú thích ảnh...', aspect: 'portrait' }],
                      }))
                    }
                    className="btn-gold-shimmer"
                    style={{ padding: '8px 16px', fontSize: '0.78rem' }}
                  >
                    <Plus size={14} /> Thêm ảnh
                  </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
                  {wedding.gallery.map((g, idx) => (
                    <div key={g.id} style={{ padding: 12, borderRadius: 16, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(212,175,114,0.2)', display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <img src={g.src} alt={g.title} style={{ width: '100%', height: 150, objectFit: 'cover', borderRadius: 10 }} />
                      <label style={uploadBtnStyle}>
                        <Upload size={13} />
                        <span>Tải ảnh mới #{idx + 1}</span>
                        <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e.target.files?.[0], (url) => updateWeddingConfig((p) => ({ ...p, gallery: p.gallery.map((item, i) => (i === idx ? { ...item, src: url } : item)) })))} style={{ display: 'none' }} />
                      </label>
                      <input type="text" placeholder="URL ảnh" value={g.src} onChange={(e) => { const v = e.target.value; updateWeddingConfig((p) => ({ ...p, gallery: p.gallery.map((it, i) => (i === idx ? { ...it, src: v } : it)) })); }} style={adminInputStyle} />
                      <input type="text" placeholder="Tiêu đề" value={g.title} onChange={(e) => { const v = e.target.value; updateWeddingConfig((p) => ({ ...p, gallery: p.gallery.map((it, i) => (i === idx ? { ...it, title: v } : it)) })); }} style={adminInputStyle} />
                      <input type="text" placeholder="Chú thích" value={g.caption} onChange={(e) => { const v = e.target.value; updateWeddingConfig((p) => ({ ...p, gallery: p.gallery.map((it, i) => (i === idx ? { ...it, caption: v } : it)) })); }} style={adminInputStyle} />
                      <div style={{ display: 'flex', gap: 6 }}>
                        <select value={g.aspect} onChange={(e) => { const v = e.target.value; updateWeddingConfig((p) => ({ ...p, gallery: p.gallery.map((it, i) => (i === idx ? { ...it, aspect: v } : it)) })); }} style={{ ...adminInputStyle, flex: 1 }}>
                          <option value="portrait">Khung Dọc (3:4)</option>
                          <option value="landscape">Khung Ngang (4:3)</option>
                        </select>
                        <button type="button" disabled={idx === 0} onClick={() => updateWeddingConfig((p) => { const arr = [...p.gallery]; [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]]; return { ...p, gallery: arr }; })} style={iconBtnStyle}><ArrowUp size={13} /></button>
                        <button type="button" disabled={idx === wedding.gallery.length - 1} onClick={() => updateWeddingConfig((p) => { const arr = [...p.gallery]; [arr[idx + 1], arr[idx]] = [arr[idx], arr[idx + 1]]; return { ...p, gallery: arr }; })} style={iconBtnStyle}><ArrowDown size={13} /></button>
                        <button type="button" onClick={() => updateWeddingConfig((p) => ({ ...p, gallery: p.gallery.filter((_, i) => i !== idx) }))} style={iconBtnStyle}><Trash2 size={13} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: STORY */}
          {tab === 'story' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <p style={{ fontSize: '0.86rem', color: '#cbb9be' }}>Quản lý các chương chuyện tình yêu của cặp đôi.</p>
                <button
                  type="button"
                  onClick={() =>
                    updateWeddingConfig((p) => ({
                      ...p,
                      story: [...p.story, { id: `s-${Date.now()}`, date: '2026', title: 'Cột Mốc Mới', description: 'Kỷ niệm...', photo: '/images/story-garden.jpg' }],
                    }))
                  }
                  className="btn-gold-shimmer"
                  style={{ padding: '8px 16px', fontSize: '0.78rem' }}
                >
                  <Plus size={14} /> Thêm cột mốc
                </button>
              </div>
              {wedding.story.map((st, idx) => (
                <div key={st.id} style={{ ...cardBoxStyle, display: 'grid', gridTemplateColumns: '210px 1fr', gap: 16 }}>
                  <div>
                    <img src={st.photo} alt={st.title} style={{ width: '100%', height: 140, objectFit: 'cover', borderRadius: 12, marginBottom: 8 }} />
                    <label style={uploadBtnStyle}>
                      <Upload size={13} /> Đổi ảnh mốc
                      <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e.target.files?.[0], (url) => updateWeddingConfig((p) => ({ ...p, story: p.story.map((it, i) => (i === idx ? { ...it, photo: url } : it)) })))} style={{ display: 'none' }} />
                    </label>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr auto', gap: 8 }}>
                      <input type="text" value={st.date} onChange={(e) => { const v = e.target.value; updateWeddingConfig((p) => ({ ...p, story: p.story.map((it, i) => (i === idx ? { ...it, date: v } : it)) })); }} style={adminInputStyle} />
                      <input type="text" value={st.title} onChange={(e) => { const v = e.target.value; updateWeddingConfig((p) => ({ ...p, story: p.story.map((it, i) => (i === idx ? { ...it, title: v } : it)) })); }} style={adminInputStyle} />
                      <button type="button" onClick={() => updateWeddingConfig((p) => ({ ...p, story: p.story.filter((_, i) => i !== idx) }))} style={iconBtnStyle}><Trash2 size={14} /></button>
                    </div>
                    <textarea rows={3} value={st.description} onChange={(e) => { const v = e.target.value; updateWeddingConfig((p) => ({ ...p, story: p.story.map((it, i) => (i === idx ? { ...it, description: v } : it)) })); }} style={adminInputStyle} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 5: 3D THEME, CUSTOM COLORS & CUSTOM MP3 MUSIC */}
          {tab === 'theme' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div style={cardBoxStyle}>
                <h4 style={cardHeadingStyle}>Chọn Chủ Đề 3D WebGL2</h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
                  {THEME_LIST.map((t) => {
                    const active = t.id === wedding.themeId;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setThemeId(t.id)}
                        style={{
                          padding: 14,
                          borderRadius: 14,
                          border: active ? '2px solid #f4d9a6' : '1px solid rgba(212,175,114,0.28)',
                          background: active ? 'rgba(212,175,114,0.22)' : 'rgba(255,255,255,0.03)',
                          textAlign: 'left',
                          color: '#fff',
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                          <strong>{t.name}</strong>
                          <span style={{ width: 14, height: 14, borderRadius: '50%', background: t.scene3d.sealColor, border: '1px solid #fff' }} />
                        </div>
                        <p style={{ fontSize: '0.75rem', color: '#cbb9be' }}>{t.subtitle}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Color Overrides */}
              <div style={cardBoxStyle}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <h4 style={cardHeadingStyle}>Tùy Chỉnh Bảng Màu Riêng (Khác Bản Demo)</h4>
                  <button type="button" onClick={() => updateWeddingConfig((p) => ({ ...p, customColors: {} }))} className="btn-glass-outline" style={{ padding: '6px 12px', fontSize: '0.76rem' }}>
                    Khôi phục màu gốc
                  </button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 14 }}>
                  {[
                    { key: 'accentGold', label: 'Màu Vàng Ánh Kim', def: '#d4af72' },
                    { key: 'accentBlush', label: 'Màu Hoa Hồng Nhấn', def: '#e8a8b4' },
                    { key: 'sealColor', label: 'Màu Con Dấu Sáp 3D', def: '#9e3b4d' },
                    { key: 'envelopeColor', label: 'Màu Giấy Phong Thư 3D', def: '#faf3e8' },
                  ].map((item) => (
                    <div key={item.key} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 10, borderRadius: 12, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)' }}>
                      <input
                        type="color"
                        value={wedding.customColors?.[item.key] || item.def}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateWeddingConfig((p) => ({ ...p, customColors: { ...(p.customColors || {}), [item.key]: val } }));
                        }}
                        style={{ width: 34, height: 34, border: 'none', background: 'none', cursor: 'pointer' }}
                      />
                      <span style={{ fontSize: '0.8rem' }}>{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Custom Music & MP3 Upload */}
              <div style={cardBoxStyle}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Music size={18} style={{ color: '#f4d9a6' }} />
                    <h4 style={{ ...cardHeadingStyle, marginBottom: 0 }}>Quản Lý Nhạc Nền (Thư Viện 10 Bản / MP3 Riêng)</h4>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <select
                      defaultValue=""
                      onChange={(e) => {
                        const trk = allMusicTracks.find((t) => t.id === e.target.value);
                        if (!trk) return;
                        updateWeddingConfig((p) => ({
                          ...p,
                          music: [...p.music, { ...trk, id: `${trk.id}-${Date.now()}` }],
                        }));
                        e.target.value = '';
                      }}
                      style={{ ...adminInputStyle, width: 250, padding: '6px 10px', fontSize: '0.76rem' }}
                    >
                      <option value="">+ Thêm nhanh từ Kho Nhạc ({allMusicTracks.length} bài)...</option>
                      {allMusicTracks.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.isCustom ? '★ ' : ''}{t.title} ({t.formatBadge || t.category})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        updateWeddingConfig((p) => ({
                          ...p,
                          music: [...p.music, { id: `trk-${Date.now()}`, title: 'Bản Nhạc Riêng', artist: 'Custom Audio', synthPreset: 0, audioUrl: '' }],
                        }))
                      }
                      className="btn-gold-shimmer"
                      style={{ padding: '7px 14px', fontSize: '0.76rem' }}
                    >
                      <Plus size={14} /> Thêm nhạc tùy chỉnh
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {wedding.music.map((m, idx) => (
                    <div key={m.id} style={{ padding: 14, borderRadius: 14, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(212,175,114,0.22)', display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 200px auto auto', gap: 8, alignItems: 'center' }}>
                        <input type="text" value={m.title} placeholder="Tên bài hát" onChange={(e) => { const v = e.target.value; updateWeddingConfig((p) => ({ ...p, music: p.music.map((tr, i) => (i === idx ? { ...tr, title: v } : tr)) })); }} style={adminInputStyle} />
                        <input type="text" value={m.artist} placeholder="Ca sĩ / Nghệ sĩ" onChange={(e) => { const v = e.target.value; updateWeddingConfig((p) => ({ ...p, music: p.music.map((tr, i) => (i === idx ? { ...tr, artist: v } : tr)) })); }} style={adminInputStyle} />
                        <select value={m.synthPreset ?? 0} onChange={(e) => { const v = Number(e.target.value); updateWeddingConfig((p) => ({ ...p, music: p.music.map((tr, i) => (i === idx ? { ...tr, synthPreset: v } : tr)) })); }} style={adminInputStyle}>
                          {WEDDING_MUSIC_LIBRARY.map((preset) => (
                            <option key={preset.synthPreset} value={preset.synthPreset}>
                              Fallback Synth #{preset.synthPreset + 1} · {preset.title.split(' (')[0]}
                            </option>
                          ))}
                        </select>
                        <button type="button" onClick={() => selectTrack(idx)} title="Nghe thử" style={{ ...iconBtnStyle, background: trackIndex === idx ? 'rgba(212,175,114,0.3)' : undefined }}><Play size={13} /></button>
                        {wedding.music.length > 1 && (
                          <button type="button" onClick={() => updateWeddingConfig((p) => ({ ...p, music: p.music.filter((_, i) => i !== idx) }))} style={iconBtnStyle}><Trash2 size={13} /></button>
                        )}
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 10, alignItems: 'center' }}>
                        <label style={uploadBtnStyle}>
                          <Upload size={13} />
                          <span>Tải file MP3 / WAV lên</span>
                          <input type="file" accept="audio/*" onChange={(e) => handleAudioUpload(e.target.files?.[0], idx)} style={{ display: 'none' }} />
                        </label>
                        <input
                          type="text"
                          value={m.audioUrl || ''}
                          placeholder="Hoặc dán link MP3 trực tiếp (https://.../wedding.mp3) — để trống sẽ phát Piano mặc định"
                          onChange={(e) => {
                            const v = e.target.value;
                            updateWeddingConfig((p) => ({ ...p, music: p.music.map((tr, i) => (i === idx ? { ...tr, audioUrl: v } : tr)) }));
                          }}
                          style={adminInputStyle}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 14 }}>
                  <input id="rmToggle" type="checkbox" checked={reducedMotion} onChange={(e) => setReducedMotion(e.target.checked)} />
                  <label htmlFor="rmToggle" style={{ fontSize: '0.84rem', cursor: 'pointer' }}>
                    Giảm hiệu ứng chuyển động (Reduced Motion)
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: VERCEL CLOUD STORAGE, EMAIL & SECURITY */}
          {tab === 'cloud' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <form onSubmit={handleSaveCloudSettings} style={cardBoxStyle}>
                <h4 style={cardHeadingStyle}>1. Cấu Hình Lưu Trữ Ảnh / Nhạc Trên Vercel (Cloudinary &amp; Supabase)</h4>
                <p style={{ fontSize: '0.82rem', color: '#cbb9be', marginBottom: 14 }}>
                  Để ảnh upload từ Admin hiển thị cho <strong>tất cả khách mời</strong> khi deploy lên Vercel, hãy tạo 1 tài khoản Cloudinary miễn phí (bật Unsigned Upload Preset) hoặc Supabase Storage bucket <code>wedding-assets</code> rồi điền vào bên dưới (hoặc cài trong Vercel Environment Variables).
                </p>
                <div style={grid2Col}>
                  <Field label="Cloudinary Cloud Name" value={cloudCfg.cloudinaryCloudName} onChange={(v) => setCloudCfg((c) => ({ ...c, cloudinaryCloudName: v }))} />
                  <Field label="Cloudinary Unsigned Upload Preset" value={cloudCfg.cloudinaryUploadPreset} onChange={(v) => setCloudCfg((c) => ({ ...c, cloudinaryUploadPreset: v }))} />
                  <Field label="Supabase URL (tùy chọn)" value={cloudCfg.supabaseUrl} onChange={(v) => setCloudCfg((c) => ({ ...c, supabaseUrl: v }))} />
                  <Field label="Supabase Anon Key (tùy chọn)" value={cloudCfg.supabaseKey} onChange={(v) => setCloudCfg((c) => ({ ...c, supabaseKey: v }))} />
                </div>

                <h4 style={{ ...cardHeadingStyle, marginTop: 22 }}>2. Cấu Hình Gửi Email Xác Nhận Thật (Resend Vercel hoặc EmailJS)</h4>
                <p style={{ fontSize: '0.82rem', color: '#cbb9be', marginBottom: 12 }}>
                  Trên Vercel, ứng dụng đã tích hợp sẵn API serverless <code>/api/send-rsvp-email</code> (chỉ cần thêm biến <code>RESEND_API_KEY</code> trên Vercel). Hoặc bạn có thể dùng EmailJS ngay từ trình duyệt:
                </p>
                <div style={grid2Col}>
                  <Field label="EmailJS Service ID" value={cloudCfg.emailjsServiceId} onChange={(v) => setCloudCfg((c) => ({ ...c, emailjsServiceId: v }))} />
                  <Field label="EmailJS Template ID" value={cloudCfg.emailjsTemplateId} onChange={(v) => setCloudCfg((c) => ({ ...c, emailjsTemplateId: v }))} />
                  <Field label="EmailJS Public Key" value={cloudCfg.emailjsPublicKey} onChange={(v) => setCloudCfg((c) => ({ ...c, emailjsPublicKey: v }))} />
                </div>

                <button type="submit" className="btn-gold-shimmer" style={{ marginTop: 16 }}>
                  <Save size={15} /> Lưu Cấu Hình Cloud &amp; Email
                </button>
              </form>

              {/* Demo Gửi Thử Email Xác Nhận */}
              <div style={cardBoxStyle}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                  <Mail size={18} style={{ color: '#f4d9a6' }} />
                  <h4 style={{ ...cardHeadingStyle, marginBottom: 0 }}>Demo Gửi Email Xác Nhận Tham Dự Tới Khách Hàng</h4>
                </div>
                <form onSubmit={handleTestEmailSend} style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
                  <input
                    type="email"
                    required
                    value={testEmailTo}
                    onChange={(e) => setTestEmailTo(e.target.value)}
                    placeholder="Nhập email khách hàng muốn test gửi thư xác nhận..."
                    style={{ ...adminInputStyle, flex: 1, minWidth: 220 }}
                  />
                  <button type="submit" className="btn-gold-shimmer" style={{ padding: '10px 22px', fontSize: '0.8rem' }}>
                    Gửi Thử Email Xác Nhận
                  </button>
                </form>

                {previewEmailHtml && (
                  <div style={{ borderRadius: 14, overflow: 'hidden', border: '1px solid #d4af72', marginBottom: 14 }}>
                    <div style={{ padding: '8px 14px', background: '#20151a', fontSize: '0.78rem', color: '#f4d9a6' }}>
                      Xem trước giao diện Email HTML đã gửi:
                    </div>
                    <div dangerouslySetInnerHTML={{ __html: previewEmailHtml }} />
                  </div>
                )}

                {sentEmails.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <strong style={{ fontSize: '0.84rem', color: '#e4c486' }}>Nhật ký Email đã gửi ({sentEmails.length}):</strong>
                    {sentEmails.slice(0, 5).map((m) => (
                      <div key={m.id} style={{ padding: '8px 12px', borderRadius: 10, background: 'rgba(255,255,255,0.03)', fontSize: '0.78rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                        <div>
                          <strong>{m.to}</strong> — Mã: <span style={{ color: '#f4d9a6' }}>{m.rsvpCode}</span> ({m.mode})
                        </div>
                        <button type="button" onClick={() => setPreviewEmailHtml(m.html)} className="btn-glass-outline" style={{ padding: '4px 10px', fontSize: '0.72rem' }}>
                          Xem Email
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Admin Password Security */}
              <form onSubmit={handleUpdatePasscode} style={cardBoxStyle}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                  <ShieldCheck size={18} style={{ color: '#f4d9a6' }} />
                  <h4 style={{ ...cardHeadingStyle, marginBottom: 0 }}>Đổi Mật Khẩu Truy Cập /admin</h4>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  <input
                    type="password"
                    value={newPasscode}
                    onChange={(e) => setNewPasscode(e.target.value)}
                    placeholder="Nhập mật khẩu quản trị mới (>= 4 ký tự)..."
                    style={{ ...adminInputStyle, flex: 1, minWidth: 220 }}
                  />
                  <button type="submit" className="btn-glass-outline" style={{ padding: '10px 20px', fontSize: '0.8rem' }}>
                    Cập nhật mật khẩu
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 7: PUBLISH & QR */}
          {tab === 'publish' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <GuestLinksGenerator
                wedding={wedding}
                onOpenGuest={(guest) =>
                  navigateTo('invite', {
                    slug: wedding.slug,
                    preview: false,
                    weddingData: wedding,
                    guestName: guest,
                  })
                }
              />

              <div style={grid2Col}>
                <div style={{ ...cardBoxStyle, textAlign: 'center' }}>
                  <h4 style={cardHeadingStyle}>Mã QR In Lên Thiệp Giấy</h4>
                  {qrDataUrl && (
                    <div style={{ display: 'inline-block', padding: 14, borderRadius: 18, background: '#fbf6ef', border: '2px solid #d4af72', marginBottom: 14 }}>
                      <img src={qrDataUrl} alt="QR Code" style={{ width: 220, height: 220, display: 'block' }} />
                    </div>
                  )}
                  <p style={{ fontSize: '0.8rem', color: '#cbb9be', marginBottom: 14 }}>
                    Tải ảnh PNG độ phân giải cao gửi nhà in ép kim lên thiệp giấy hoặc gửi khách qua Zalo.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const a = document.createElement('a');
                      a.href = qrDataUrl;
                      a.download = `qr-${wedding.slug}.png`;
                      a.click();
                    }}
                    className="btn-gold-shimmer"
                  >
                    <Download size={15} /> Tải Ảnh QR PNG
                  </button>
                </div>

                <div style={{ ...cardBoxStyle, display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <h4 style={cardHeadingStyle}>Link Bàn Giao Cho Khách Hàng (Không nút Kho mẫu)</h4>
                  <div>
                    <label style={labelStyle}>Link theo Slug (Chuẩn Vercel /invite/slug)</label>
                    <input type="text" readOnly value={simpleClientUrl} style={adminInputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Link Đóng Gói Dữ Liệu (Gửi ngay mọi nơi)</label>
                    <textarea rows={3} readOnly value={shareUrl} style={{ ...adminInputStyle, fontSize: '0.73rem' }} />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(shareUrl);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 2000);
                    }}
                    className="btn-glass-outline"
                  >
                    {copied ? <Check size={15} /> : <Copy size={15} />}
                    <span>{copied ? 'Đã sao chép!' : 'Sao chép Link Thiệp'}</span>
                  </button>

                  <div style={{ borderTop: '1px solid rgba(212,175,114,0.2)', paddingTop: 14, display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    <button type="button" onClick={handleExportJson} className="btn-glass-outline" style={{ fontSize: '0.78rem' }}>
                      <Download size={14} /> Xuất JSON Cấu Hình
                    </button>
                    <label className="btn-glass-outline" style={{ fontSize: '0.78rem', cursor: 'pointer' }}>
                      <Upload size={14} /> Nhập JSON Cấu Hình
                      <input type="file" accept=".json,application/json" onChange={handleImportJson} style={{ display: 'none' }} />
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: GUESTS RSVP & WISHES */}
          {tab === 'guests' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
                <div style={cardBoxStyle}>
                  <span style={labelStyle}>Khách đã xác nhận</span>
                  <strong className="font-display" style={{ fontSize: '2.1rem', color: '#f4d9a6' }}>
                    {confirmedCount} / {rsvps.length}
                  </strong>
                </div>
                <div style={cardBoxStyle}>
                  <span style={labelStyle}>Tổng số ghế dự kiến</span>
                  <strong className="font-display" style={{ fontSize: '2.1rem', color: '#fff' }}>
                    {totalGuests} khách
                  </strong>
                </div>
                <div style={cardBoxStyle}>
                  <span style={labelStyle}>Backend Đồng Bộ</span>
                  <strong style={{ fontSize: '0.9rem', color: '#e8a8b4' }}>
                    {isSupabaseConnected() ? 'Supabase Cloud + Local' : 'LocalStorage / IndexedDB'}
                  </strong>
                </div>
              </div>

              <div style={cardBoxStyle}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <h4 style={cardHeadingStyle}>Danh Sách Khách Tham Dự (RSVP)</h4>
                  <button type="button" onClick={handleExportCsv} className="btn-glass-outline" style={{ padding: '7px 14px', fontSize: '0.78rem' }}>
                    <FileSpreadsheet size={14} /> Xuất CSV
                  </button>
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
                    <thead>
                      <tr style={{ textAlign: 'left', color: '#e4c486', borderBottom: '1px solid rgba(212,175,114,0.28)' }}>
                        <th style={{ padding: '10px 8px' }}>Khách mời</th>
                        <th style={{ padding: '10px 8px' }}>Trạng thái</th>
                        <th style={{ padding: '10px 8px' }}>Số khách</th>
                        <th style={{ padding: '10px 8px' }}>Thực đơn &amp; Ghi chú</th>
                        <th style={{ padding: '10px 8px' }}>Xóa</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rsvps.map((r) => (
                        <tr key={r.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                          <td style={{ padding: '10px 8px' }}>
                            <strong>{r.name}</strong>
                            {r.email && <div style={{ fontSize: '0.72rem', color: '#f4d9a6' }}>{r.email}</div>}
                            {r.phone && <div style={{ fontSize: '0.72rem', color: '#baa8ad' }}>{r.phone}</div>}
                          </td>
                          <td style={{ padding: '10px 8px' }}>{r.attending === 'yes' ? 'Tham dự' : 'Báo vắng'}</td>
                          <td style={{ padding: '10px 8px' }}>{r.guestsCount}</td>
                          <td style={{ padding: '10px 8px', color: '#cbb9be' }}>
                            <div>{r.dietary}</div>
                            {r.message && <div style={{ fontStyle: 'italic' }}>“{r.message}”</div>}
                          </td>
                          <td style={{ padding: '10px 8px' }}>
                            <button type="button" onClick={() => deleteRsvpEntry(r.id)} style={iconBtnStyle}><Trash2 size={13} /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div style={cardBoxStyle}>
                <h4 style={cardHeadingStyle}>Kiểm Duyệt Sổ Lưu Bút ({wishes.length})</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {wishes.map((w) => (
                    <div key={w.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '10px 14px', borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
                      <div style={{ fontSize: '0.84rem' }}>
                        <strong>{w.name}</strong> <span style={{ color: '#e4c486', fontSize: '0.74rem' }}>({w.relation})</span>:{' '}
                        <span style={{ color: '#cbb9be' }}>{w.message}</span>
                      </div>
                      <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                        <button type="button" onClick={() => toggleWishApproval(w.id)} className="btn-glass-outline" style={{ padding: '5px 10px', fontSize: '0.74rem' }}>
                          {w.approved !== false ? <Eye size={13} /> : <EyeOff size={13} />}
                          <span>{w.approved !== false ? 'Đang hiện' : 'Đang ẩn'}</span>
                        </button>
                        <button type="button" onClick={() => deleteWishEntry(w.id)} style={iconBtnStyle}><Trash2 size={13} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <style>{`
        @media (max-width: 860px) {
          .admin-portal-shell {
            grid-template-columns: 1fr !important;
            grid-template-rows: auto auto !important;
            overflow-y: auto !important;
          }
          .admin-portal-shell > aside {
            border-right: none !important;
            border-bottom: 1px solid rgba(212, 175, 114, 0.22);
            overflow: visible !important;
          }
          .admin-portal-shell > main {
            overflow: visible !important;
          }
        }
      `}</style>
    </div>
  );
}

function Field({ label, value, onChange, multiline = false }) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      {multiline ? (
        <textarea rows={3} value={value || ''} onChange={(e) => onChange(e.target.value)} style={{ ...adminInputStyle, resize: 'vertical' }} />
      ) : (
        <input type="text" value={value || ''} onChange={(e) => onChange(e.target.value)} style={adminInputStyle} />
      )}
    </div>
  );
}

const grid2Col = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
  gap: 14,
};

const cardBoxStyle = {
  padding: 20,
  borderRadius: 18,
  background: 'rgba(255,255,255,0.03)',
  border: '1px solid rgba(212, 175, 114, 0.22)',
};

const cardBoxStyleCompact = {
  padding: 12,
  borderRadius: 14,
  background: 'rgba(255,255,255,0.03)',
  border: '1px solid rgba(212,175,114,0.2)',
};

const cardHeadingStyle = {
  fontFamily: 'var(--font-display)',
  fontSize: '1.35rem',
  color: '#f6dca8',
  marginBottom: 14,
};

const labelStyle = {
  display: 'block',
  fontSize: '0.76rem',
  color: '#cbb9be',
  marginBottom: 6,
};

const adminInputStyle = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: 10,
  border: '1px solid rgba(212, 175, 114, 0.32)',
  background: 'rgba(12, 8, 10, 0.72)',
  color: '#fff',
  fontSize: '0.84rem',
  outline: 'none',
  fontFamily: 'inherit',
};

const iconBtnStyle = {
  width: 34,
  height: 34,
  borderRadius: 10,
  border: '1px solid rgba(212,175,114,0.3)',
  background: 'rgba(255,255,255,0.05)',
  color: '#fff',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
};

const uploadBtnStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
  padding: '8px 12px',
  borderRadius: 10,
  border: '1px dashed rgba(212,175,114,0.48)',
  background: 'rgba(212,175,114,0.1)',
  color: '#f4d9a6',
  fontSize: '0.78rem',
  cursor: 'pointer',
};
