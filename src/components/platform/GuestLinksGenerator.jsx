import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  QrCode,
  Users,
  Plus,
  Sparkles,
  FileSpreadsheet,
  Upload,
  Search,
  Download,
} from 'lucide-react';
import QRCode from 'qrcode';
import writeXlsxFile from 'write-excel-file/browser';
import { readSheet } from 'read-excel-file/browser';
import { buildGuestInviteUrl } from '../../utils/storage';

const QUICK_GUEST_PRESETS = ['Bạn A', 'Bạn B', 'Bạn C', 'Anh Minh & Gia Đình', 'Chị Lan & Gia Đình'];
const HEADER_SKIP_WORDS = new Set(['stt', 'họ tên', 'ho ten', 'tên', 'ten', 'tên khách', 'tên khách mời', 'name', 'guest']);

export default function GuestLinksGenerator({ wedding, onOpenGuest, compact = false }) {
  const [guestText, setGuestText] = useState('Bạn A\nBạn B\nBạn C');
  const [portableMode, setPortableMode] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');
  const [searchFilter, setSearchFilter] = useState('');
  const [exportStatus, setExportStatus] = useState('');
  const [exportingExcel, setExportingExcel] = useState(false);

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

  const filteredRows = useMemo(() => {
    const q = searchFilter.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => r.name.toLowerCase().includes(q));
  }, [rows, searchFilter]);

  const visiblePreviewRows = filteredRows.slice(0, 80);

  const cleanGeneralUrl = useMemo(
    () => buildGuestInviteUrl(wedding, '', portableMode),
    [wedding, portableMode]
  );

  const flashMsg = (msg) => {
    setExportStatus(msg);
    setTimeout(() => setExportStatus((prev) => (prev === msg ? '' : prev)), 3500);
  };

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

  const handleExportExcel = async () => {
    if (!rows.length || exportingExcel) return;
    setExportingExcel(true);
    try {
      const coupleLabel =
        wedding?.couple?.bride && wedding?.couple?.groom
          ? `${wedding.couple.bride} & ${wedding.couple.groom}`
          : 'Cô Dâu & Chú Rể';

      const headerStyle = {
        fontWeight: 'bold',
        textColor: '#ffffff',
        backgroundColor: '#e84c61',
        align: 'center',
        alignVertical: 'center',
        height: 28,
      };

      const sheetData = [
        [
          { value: 'STT', type: String, ...headerStyle },
          { value: 'Tên Khách Mời', type: String, ...headerStyle },
          { value: 'Link Thiệp Cưới Riêng', type: String, ...headerStyle },
          { value: 'Tin Nhắn Gửi Khách (Zalo)', type: String, ...headerStyle },
        ],
        ...rows.map((r, idx) => [
          { value: idx + 1, type: Number, align: 'center' },
          { value: r.name, type: String, fontWeight: 'bold', textColor: '#22171a' },
          { value: r.url, type: String, textColor: '#1d4ed8' },
          {
            value: `Trân trọng kính mời ${r.name} đến chung vui cùng ${coupleLabel}: ${r.url}`,
            type: String,
          },
        ]),
      ];

      await writeXlsxFile(sheetData, {
        sheet: 'Link Khach Moi',
        columns: [{ width: 8 }, { width: 32 }, { width: 68 }, { width: 78 }],
      }).toFile(`danh-sach-link-khach-${wedding?.slug || 'thiep'}.xlsx`);

      flashMsg(`✓ Đã xuất file Excel (.xlsx) gồm ${rows.length} khách mời!`);
    } catch (err) {
      flashMsg(`Lỗi xuất Excel: ${err?.message || 'Thử lại'}`);
    } finally {
      setExportingExcel(false);
    }
  };

  const handleExportCsv = () => {
    if (!rows.length) return;
    const coupleLabel =
      wedding?.couple?.bride && wedding?.couple?.groom
        ? `${wedding.couple.bride} & ${wedding.couple.groom}`
        : 'Cô Dâu & Chú Rể';
    const esc = (v) => `"${String(v || '').replace(/"/g, '""')}"`;
    const headers = ['STT', 'Tên Khách Mời', 'Link Thiệp Cưới Riêng', 'Tin Nhắn Gửi Khách (Zalo)'];
    const csvRows = rows.map((r, idx) => [
      idx + 1,
      esc(r.name),
      esc(r.url),
      esc(`Trân trọng kính mời ${r.name} đến chung vui cùng ${coupleLabel}: ${r.url}`),
    ]);
    const csv = '\uFEFF' + [headers.map(esc).join(','), ...csvRows.map((c) => c.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `danh-sach-link-khach-${wedding?.slug || 'thiep'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    flashMsg(`✓ Đã tải file CSV (${rows.length} khách)!`);
  };

  const handleImportGuestFile = async (file) => {
    if (!file) return;
    try {
      let extractedNames = [];
      if (/\.xlsx?$/i.test(file.name)) {
        const rawRows = await readSheet(file);
        extractedNames = rawRows
          .map((row) => {
            if (!Array.isArray(row)) return '';
            const cells = row.map((c) => (c == null ? '' : String(c).trim())).filter(Boolean);
            if (!cells.length) return '';
            // If col 0 is an index number like "1", "2", pick col 1 as guest name
            const first = cells[0];
            if (/^\d+$/.test(first) && cells[1]) return cells[1];
            return first;
          })
          .filter((val) => val && !HEADER_SKIP_WORDS.has(val.toLowerCase()));
      } else {
        const text = await file.text();
        extractedNames = text
          .split(/\r?\n/)
          .map((line) => {
            const parts = line.split(/[,\t;]/).map((p) => p.replace(/^"|"$/g, '').trim()).filter(Boolean);
            if (!parts.length) return '';
            if (/^\d+$/.test(parts[0]) && parts[1]) return parts[1];
            return parts[0];
          })
          .filter((val) => val && !HEADER_SKIP_WORDS.has(val.toLowerCase()));
      }

      if (!extractedNames.length) {
        flashMsg('Không tìm thấy tên khách trong file.');
        return;
      }

      const existingLower = new Set(guestList.map((g) => g.toLowerCase()));
      const additions = extractedNames.filter((n) => {
        const lower = n.toLowerCase();
        if (existingLower.has(lower)) return false;
        existingLower.add(lower);
        return true;
      });

      if (additions.length) {
        setGuestText((prev) => (prev.trim() ? `${prev.trim()}\n${additions.join('\n')}` : additions.join('\n')));
        flashMsg(`✓ Đã nhập thêm ${additions.length} khách mời từ file!`);
      } else {
        flashMsg('Tất cả tên trong file đã có sẵn trong danh sách.');
      }
    } catch {
      flashMsg('Không đọc được tệp Excel/CSV. Hãy thử lưu dạng .xlsx hoặc .csv UTF-8.');
    }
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
            Danh sách tên khách mời (dán cả cột Excel hoặc mỗi người 1 dòng)
          </label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            <label
              style={{
                padding: '3px 9px',
                borderRadius: 999,
                border: '1px solid #16a34a',
                background: '#f0fdf4',
                color: '#15803d',
                fontSize: '0.68rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
              title="Nhập hàng loạt danh sách tên khách từ file Excel (.xlsx), CSV hoặc TXT"
            >
              <Upload size={10} />
              <span>Nhập Excel/CSV</span>
              <input
                type="file"
                accept=".xlsx,.xls,.csv,.txt"
                onChange={(e) => {
                  handleImportGuestFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
                style={{ display: 'none' }}
              />
            </label>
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
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <span style={{ fontSize: '0.74rem', color: '#75666b', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <Sparkles size={12} color="#e84c61" />
          Đã tạo {rows.length} URL cá nhân hóa:
        </span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <button
            type="button"
            onClick={handleExportExcel}
            disabled={!rows.length || exportingExcel}
            style={{
              padding: '6px 12px',
              borderRadius: 999,
              border: 'none',
              background: '#16a34a',
              color: '#fff',
              fontSize: '0.74rem',
              fontWeight: 700,
              cursor: rows.length ? 'pointer' : 'not-allowed',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <FileSpreadsheet size={13} />
            <span>{exportingExcel ? 'Đang tạo Excel...' : `Xuất Excel .xlsx (${rows.length})`}</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={!rows.length}
            style={{
              padding: '6px 10px',
              borderRadius: 999,
              border: '1px solid rgba(24,20,22,0.16)',
              background: '#fff',
              color: '#32262a',
              fontSize: '0.72rem',
              fontWeight: 600,
              cursor: rows.length ? 'pointer' : 'not-allowed',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <Download size={12} />
            <span>CSV</span>
          </button>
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
            <span>{copiedKey === '__all__' ? 'Đã sao chép tất cả!' : 'Copy tất cả'}</span>
          </button>
        </div>
      </div>

      {exportStatus && (
        <p style={{ fontSize: '0.74rem', color: '#15803d', fontWeight: 600, marginBottom: 8 }}>
          {exportStatus}
        </p>
      )}

      {rows.length > 5 && (
        <div style={{ position: 'relative', marginBottom: 8 }}>
          <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#8a787e' }} />
          <input
            type="text"
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            placeholder={`Tìm nhanh trong ${rows.length} khách mời...`}
            style={{
              width: '100%',
              padding: '6px 10px 6px 30px',
              borderRadius: 999,
              border: '1px solid rgba(24,20,22,0.12)',
              background: '#faf6f7',
              fontSize: '0.75rem',
              color: '#22171a',
              outline: 'none',
            }}
          />
        </div>
      )}

      {/* Per-guest rows (windowed at 80 rows for instant UI responsiveness with large lists) */}
      <div style={{ display: 'grid', gap: 6, maxHeight: compact ? 210 : 280, overflowY: 'auto' }}>
        {visiblePreviewRows.map((r) => (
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
        {filteredRows.length > visiblePreviewRows.length && (
          <div style={{ textAlign: 'center', padding: '8px 10px', fontSize: '0.73rem', color: '#6b5e63', background: '#faf6f7', borderRadius: 8 }}>
            Đang hiển thị {visiblePreviewRows.length} / {filteredRows.length} khách đầu tiên. Hãy bấm <strong>Xuất Excel .xlsx</strong> ở trên để tải đủ tất cả {rows.length} link!
          </div>
        )}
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
