import React, { useMemo, useState } from 'react';
import { Check, Copy, ExternalLink, QrCode, Users, Plus, Sparkles } from 'lucide-react';
import QRCode from 'qrcode';
import { buildGuestInviteUrl } from '../../utils/storage';

const QUICK_GUEST_PRESETS = ['Bạn A', 'Bạn B', 'Bạn C', 'Anh Minh & Gia Đình', 'Chị Lan & Gia Đình'];

export default function GuestLinksGenerator({ wedding, onOpenGuest, compact = false }) {
  const [guestText, setGuestText] = useState('Bạn A\nBạn B\nBạn C');
  const [portableMode, setPortableMode] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');

  const guestList = useMemo(() => {
    const seen = new Set();
    return guestText
      .split(/\r?\n|,|;/)
      .map((s) => s.trim())
      .filter((name) => {
        if (!name || seen.has(name.toLowerCase())) return false;
        seen.add(name.toLowerCase());
        return true;
      });
  }, [guestText]);

  const rows = useMemo(() => {
    return guestList.map((name) => ({
      name,
      url: buildGuestInviteUrl(wedding, name, portableMode),
    }));
  }, [guestList, wedding, portableMode]);

  const cleanGeneralUrl = useMemo(
    () => buildGuestInviteUrl(wedding, '', portableMode),
    [wedding, portableMode]
  );

  const handleCopy = (key, text) => {
    if (!text) return;
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey((prev) => (prev === key ? '' : prev)), 2000);
  };

  const handleCopyAll = () => {
    if (!rows.length) return;
    const summary = rows.map((r) => `${r.name}: ${r.url}`).join('\n');
    handleCopy('__all__', summary);
  };

  const handleDownloadQr = async (guestName, url) => {
    try {
      const dataUrl = await QRCode.toDataURL(url, {
        width: 520,
        margin: 2,
        color: { dark: '#24171a', light: '#ffffff' },
      });
      const safeName = guestName
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/[^a-z0-9]+/g, '-');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `qr-${wedding?.slug || 'thiep'}-${safeName || 'khach'}.png`;
      a.click();
    } catch {}
  };

  const handleAppendGuest = (label) => {
    const existing = guestList.map((g) => g.toLowerCase());
    if (existing.includes(label.toLowerCase())) return;
    setGuestText((prev) => (prev.trim() ? `${prev.trim()}\n${label}` : label));
  };

  return (
    <div
      style={{
        borderRadius: 14,
        border: '1px solid rgba(232,76,97,0.22)',
        background: 'rgba(255,255,255,0.92)',
        color: '#22171a',
        padding: compact ? 14 : 18,
      }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Users size={16} color="#e84c61" />
          <div>
            <p style={{ fontWeight: 700, fontSize: '0.88rem', margin: 0 }}>
              Xuất URL Riêng Cho Từng Khách Mời ({rows.length})
            </p>
            <p style={{ fontSize: '0.73rem', color: '#75666b', margin: 0 }}>
              Mỗi khách một link sạch có chữ &ldquo;Kính mời: Tên khách&rdquo; — đã bỏ toàn bộ thanh Kho mẫu &amp; Setting.
            </p>
          </div>
        </div>

        <label
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: '0.74rem',
            color: '#5a4a50',
            cursor: 'pointer',
            padding: '5px 10px',
            borderRadius: 999,
            background: '#faf4f5',
            border: '1px solid rgba(24,20,22,0.1)',
          }}
          title="Nhúng toàn bộ thông tin thiệp vào URL để mở được trên mọi điện thoại không cần server"
        >
          <input
            type="checkbox"
            checked={portableMode}
            onChange={(e) => setPortableMode(e.target.checked)}
            style={{ accentColor: '#e84c61' }}
          />
          <span>Đóng gói đa thiết bị (Zalo)</span>
        </label>
      </div>

      {/* General clean link bar */}
      <div
        className="glg-general-row"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 8,
          padding: '8px 10px',
          borderRadius: 10,
          background: '#fbf6f7',
          border: '1px solid rgba(24,20,22,0.08)',
          marginBottom: 12,
        }}
      >
        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#e84c61', flexShrink: 0 }}>Link chung:</span>
        <input
          type="text"
          readOnly
          value={cleanGeneralUrl}
          style={{
            flex: '1 1 160px',
            border: 'none',
            background: 'transparent',
            fontSize: '0.75rem',
            color: '#4e3f45',
            outline: 'none',
            minWidth: 0,
          }}
        />
        <button
          type="button"
          onClick={() => handleCopy('__general__', cleanGeneralUrl)}
          style={{
            padding: '5px 10px',
            borderRadius: 999,
            border: '1px solid rgba(24,20,22,0.12)',
            background: '#fff',
            color: '#22171a',
            fontSize: '0.72rem',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            flexShrink: 0,
          }}
        >
          {copiedKey === '__general__' ? <Check size={12} color="#16a34a" /> : <Copy size={12} />}
          <span>{copiedKey === '__general__' ? 'Đã copy' : 'Copy'}</span>
        </button>
        <a
          href={cleanGeneralUrl}
          onClick={(e) => {
            if (onOpenGuest) {
              e.preventDefault();
              onOpenGuest('');
            }
          }}
          target={onOpenGuest ? undefined : '_blank'}
          rel="noopener noreferrer"
          style={{
            padding: '5px 10px',
            borderRadius: 999,
            background: '#e84c61',
            color: '#fff',
            fontSize: '0.72rem',
            fontWeight: 600,
            textDecoration: 'none',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            flexShrink: 0,
          }}
        >
          <ExternalLink size={12} />
          <span>Mở thiệp</span>
        </a>
      </div>

      {/* Multi-line guest input */}
      <div style={{ marginBottom: 10 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 6, marginBottom: 6 }}>
          <label style={{ fontSize: '0.75rem', fontWeight: 600, color: '#4c3c42' }}>
            Danh sách tên khách mời (mỗi người một dòng hoặc cách nhau dấu phẩy)
          </label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {QUICK_GUEST_PRESETS.slice(3).map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => handleAppendGuest(preset)}
                style={{
                  padding: '3px 8px',
                  borderRadius: 999,
                  border: '1px solid rgba(232,76,97,0.3)',
                  background: '#fff',
                  color: '#c9344a',
                  fontSize: '0.68rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 3,
                }}
              >
                <Plus size={10} />
                {preset}
              </button>
            ))}
          </div>
        </div>
        <textarea
          rows={compact ? 3 : 4}
          value={guestText}
          onChange={(e) => setGuestText(e.target.value)}
          placeholder={'Bạn A\nBạn B\nBạn C'}
          style={{
            width: '100%',
            padding: '9px 12px',
            borderRadius: 10,
            border: '1px solid rgba(24,20,22,0.14)',
            background: '#fff',
            color: '#22171a',
            fontSize: '0.82rem',
            lineHeight: 1.5,
            outline: 'none',
            resize: 'vertical',
          }}
        />
      </div>

      {/* Action bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <span style={{ fontSize: '0.74rem', color: '#75666b', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <Sparkles size={12} color="#e84c61" />
          Đã tạo {rows.length} URL cá nhân hóa:
        </span>
        <button
          type="button"
          onClick={handleCopyAll}
          disabled={!rows.length}
          style={{
            padding: '6px 12px',
            borderRadius: 999,
            border: 'none',
            background: copiedKey === '__all__' ? '#16a34a' : '#22171a',
            color: '#fff',
            fontSize: '0.74rem',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
          }}
        >
          {copiedKey === '__all__' ? <Check size={12} /> : <Copy size={12} />}
          <span>{copiedKey === '__all__' ? 'Đã sao chép tất cả!' : `Copy tất cả (${rows.length} link)`}</span>
        </button>
      </div>

      {/* Per-guest rows */}
      <div style={{ display: 'grid', gap: 6, maxHeight: compact ? 210 : 280, overflowY: 'auto' }}>
        {rows.map((r) => (
          <div
            key={r.name}
            className="glg-guest-row"
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(88px, auto) 1fr auto',
              alignItems: 'center',
              gap: 8,
              padding: '7px 10px',
              borderRadius: 9,
              background: '#fff',
              border: '1px solid rgba(24,20,22,0.08)',
            }}
          >
            <span
              style={{
                padding: '4px 9px',
                borderRadius: 999,
                background: 'rgba(232,76,97,0.1)',
                color: '#c83249',
                fontSize: '0.74rem',
                fontWeight: 700,
                whiteSpace: 'nowrap',
              }}
            >
              {r.name}
            </span>
            <input
              type="text"
              readOnly
              value={r.url}
              style={{
                border: 'none',
                background: 'transparent',
                fontSize: '0.74rem',
                color: '#645459',
                outline: 'none',
                minWidth: 0,
              }}
            />
            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <button
                type="button"
                onClick={() => handleCopy(r.name, r.url)}
                style={{
                  padding: '4px 9px',
                  borderRadius: 999,
                  border: '1px solid rgba(24,20,22,0.12)',
                  background: '#fff',
                  color: '#22171a',
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                {copiedKey === r.name ? <Check size={11} color="#16a34a" /> : <Copy size={11} />}
                <span>{copiedKey === r.name ? 'Copied' : 'Copy'}</span>
              </button>
              <a
                href={r.url}
                onClick={(e) => {
                  if (onOpenGuest) {
                    e.preventDefault();
                    onOpenGuest(r.name);
                  }
                }}
                target={onOpenGuest ? undefined : '_blank'}
                rel="noopener noreferrer"
                style={{
                  padding: '4px 9px',
                  borderRadius: 999,
                  background: '#fdf0f2',
                  color: '#c9344a',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 3,
                }}
              >
                <ExternalLink size={11} />
                <span>Xem</span>
              </a>
              <button
                type="button"
                onClick={() => handleDownloadQr(r.name, r.url)}
                title={`Tải mã QR cho ${r.name}`}
                style={{
                  padding: '4px 7px',
                  borderRadius: 999,
                  border: '1px solid rgba(24,20,22,0.12)',
                  background: '#fff',
                  color: '#4c3c42',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                }}
              >
                <QrCode size={12} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <style>{`
        @media (max-width: 540px) {
          .glg-guest-row {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
