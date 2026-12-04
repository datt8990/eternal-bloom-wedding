import React, { useState } from 'react';
import { Search, MapPin, Link2, ExternalLink, Compass } from 'lucide-react';

const PRESET_VENUES = [
  { label: 'Riverside Long Biên, HN', lat: 21.0452, lng: 105.8768, address: '123 Nguyễn Văn Cừ, Long Biên, Hà Nội' },
  { label: 'Park Hyatt Saigon, Q1', lat: 10.7777, lng: 106.7031, address: '2 Công Trường Lam Sơn, Quận 1, TP.HCM' },
  { label: 'Gem Center, Q1 HCM', lat: 10.7897, lng: 106.7011, address: '8 Nguyễn Bỉnh Khiêm, Quận 1, TP.HCM' },
  { label: 'Dalat Palace, Đà Lạt', lat: 11.9385, lng: 108.4408, address: '02 Trần Phú, TP. Đà Lạt' },
  { label: 'InterContinental Đà Nẵng', lat: 16.1204, lng: 108.3052, address: 'Bãi Bắc, Bán đảo Sơn Trà, Đà Nẵng' },
];

export default function GoogleMapPicker({ venue, onChangeVenue }) {
  const [searchQuery, setSearchQuery] = useState(venue.receptionAddress || '');
  const [gmapUrlInput, setGmapUrlInput] = useState('');
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState('');
  const [showLiveGmap, setShowLiveGmap] = useState(false);

  const lat = Number(venue.lat) || 21.0452;
  const lng = Number(venue.lng) || 105.8768;

  const googleEmbedSrc = `https://maps.google.com/maps?q=${lat},${lng}&z=16&output=embed`;
  const googleExternalUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

  const handleParseGoogleMapsLink = (urlStr) => {
    setGmapUrlInput(urlStr);
    if (!urlStr.trim()) return;

    // Extract @lat,lng or q=lat,lng or !3dlat!4dlng from pasted Google Maps links
    const atMatch = urlStr.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
    const qMatch = urlStr.match(/[?&](?:q|ll)=(-?\d+\.\d+),(-?\d+\.\d+)/);
    const dMatch = urlStr.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
    const match = atMatch || dMatch || qMatch;

    if (match) {
      const parsedLat = parseFloat(match[1]);
      const parsedLng = parseFloat(match[2]);
      onChangeVenue({
        ...venue,
        lat: Number(parsedLat.toFixed(6)),
        lng: Number(parsedLng.toFixed(6)),
      });
      setStatus(`Đã trích xuất tọa độ Google Maps: ${parsedLat.toFixed(5)}, ${parsedLng.toFixed(5)}`);
    } else {
      setStatus('Chưa tìm thấy @lat,lng trong đường link. Hãy copy URL thanh địa chỉ khi đang ghim điểm trên Google Maps.');
    }
  };

  const handleGeocodeSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    setStatus('');
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(searchQuery)}`
      );
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        setResults(data);
      } else {
        setResults([]);
        setStatus('Không tìm thấy địa điểm trên Nominatim — bạn có thể dán thẳng link Google Maps hoặc nhập tọa độ.');
      }
    } catch {
      setStatus('Môi trường hiện tại không kết nối tới máy chủ tìm kiếm địa chỉ; hãy dùng Preset hoặc dán link Google Maps.');
    } finally {
      setSearching(false);
    }
  };

  return (
    <div
      style={{
        padding: 18,
        borderRadius: 16,
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(212, 175, 114, 0.25)',
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
      }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Compass size={17} style={{ color: '#f4d9a6' }} />
          <h4 className="font-display" style={{ fontSize: '1.3rem', color: '#f6dca8', margin: 0 }}>
            Chọn Vị Trí Tiệc Cưới Trên Google Maps
          </h4>
        </div>
        <a
          href="https://www.google.com/maps"
          target="_blank"
          rel="noopener noreferrer"
          style={{ fontSize: '0.76rem', color: '#f4d9a6', display: 'inline-flex', alignItems: 'center', gap: 5, textDecoration: 'none' }}
        >
          <span>Mở Google Maps lấy link ghim</span>
          <ExternalLink size={13} />
        </a>
      </div>

      {/* Paste Google Maps URL */}
      <div>
        <label style={labelStyle}>Cách 1: Dán trực tiếp Link Google Maps của sảnh tiệc (tự động đọc tọa độ)</label>
        <div style={{ position: 'relative' }}>
          <Link2 size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#e4c486' }} />
          <input
            type="text"
            value={gmapUrlInput}
            onChange={(e) => handleParseGoogleMapsLink(e.target.value)}
            placeholder="VD: https://www.google.com/maps/place/.../@21.0452,105.8768,17z"
            style={{ ...inputStyle, paddingLeft: 34 }}
          />
        </div>
      </div>

      {/* Search Address */}
      <form onSubmit={handleGeocodeSearch} style={{ display: 'flex', gap: 8 }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#e4c486' }} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cách 2: Tìm tên nhà hàng, khách sạn hoặc địa chỉ..."
            style={{ ...inputStyle, paddingLeft: 34 }}
          />
        </div>
        <button type="submit" disabled={searching} className="btn-glass-outline" style={{ padding: '8px 16px', fontSize: '0.78rem' }}>
          {searching ? 'Đang tìm...' : 'Tìm vị trí'}
        </button>
      </form>

      {results.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {results.map((r) => (
            <button
              key={r.place_id}
              type="button"
              onClick={() => {
                onChangeVenue({
                  ...venue,
                  lat: Number(parseFloat(r.lat).toFixed(6)),
                  lng: Number(parseFloat(r.lon).toFixed(6)),
                  receptionAddress: r.display_name,
                  mapQuery: r.display_name,
                });
                setResults([]);
                setStatus(`Đã chọn: ${r.display_name}`);
              }}
              style={{
                padding: '8px 12px',
                borderRadius: 10,
                border: '1px solid rgba(212,175,114,0.28)',
                background: 'rgba(212,175,114,0.1)',
                color: '#fff',
                textAlign: 'left',
                fontSize: '0.78rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <MapPin size={14} style={{ color: '#f4d9a6', flexShrink: 0 }} />
              <span>{r.display_name}</span>
            </button>
          ))}
        </div>
      )}

      {/* Quick Presets */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
        <span style={{ fontSize: '0.72rem', color: '#baa8ad', marginRight: 4 }}>Điểm phổ biến:</span>
        {PRESET_VENUES.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              onChangeVenue({
                ...venue,
                lat: p.lat,
                lng: p.lng,
                receptionAddress: p.address,
                mapQuery: p.address,
              });
              setStatus(`Đã ghim ${p.label}`);
            }}
            style={{
              padding: '4px 10px',
              borderRadius: 999,
              border: '1px solid rgba(212,175,114,0.3)',
              background: 'rgba(255,255,255,0.04)',
              color: '#f4d9a6',
              fontSize: '0.72rem',
              cursor: 'pointer',
            }}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Exact Coordinates Inputs */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div>
          <label style={labelStyle}>Vĩ độ (Latitude)</label>
          <input
            type="number"
            step="0.00001"
            value={lat}
            onChange={(e) => onChangeVenue({ ...venue, lat: parseFloat(e.target.value) || 0 })}
            style={inputStyle}
          />
        </div>
        <div>
          <label style={labelStyle}>Kinh độ (Longitude)</label>
          <input
            type="number"
            step="0.00001"
            value={lng}
            onChange={(e) => onChangeVenue({ ...venue, lng: parseFloat(e.target.value) || 0 })}
            style={inputStyle}
          />
        </div>
      </div>

      {status && <p style={{ fontSize: '0.76rem', color: '#b7f4c9', margin: 0 }}>{status}</p>}

      {/* Interactive Pin Preview + Optional Live Google Maps Embed Toggle */}
      <div style={{ borderRadius: 14, overflow: 'hidden', border: '1px solid rgba(212,175,114,0.32)', height: 240, position: 'relative', background: 'radial-gradient(circle at 50% 45%, #2d1d24, #140d11)' }}>
        {showLiveGmap ? (
          <iframe
            title="Google Maps Preview"
            src={googleEmbedSrc}
            style={{ width: '100%', height: '100%', border: 0 }}
            loading="lazy"
          />
        ) : (
          <svg viewBox="0 0 600 240" preserveAspectRatio="xMidYMid slice" style={{ width: '100%', height: '100%', display: 'block' }}>
            {[80, 160, 240, 320, 400, 480, 560].map((x) => (
              <line key={x} x1={x} y1="0" x2={x} y2="240" stroke="rgba(212,175,114,0.08)" strokeWidth="1" />
            ))}
            {[40, 80, 120, 160, 200].map((y) => (
              <line key={y} x1="0" y1={y} x2="600" y2={y} stroke="rgba(212,175,114,0.08)" strokeWidth="1" />
            ))}
            <path d="M 30 210 Q 240 130 570 90" fill="none" stroke="rgba(244,217,166,0.35)" strokeWidth="4" />
            <path d="M 140 20 L 430 220" fill="none" stroke="rgba(212,175,114,0.22)" strokeWidth="2.5" strokeDasharray="6 6" />
            <g transform="translate(300, 118)">
              <circle cx="0" cy="0" r="46" fill="rgba(244,217,166,0.14)" />
              <circle cx="0" cy="0" r="22" fill="none" stroke="#f4d9a6" strokeWidth="1.5" opacity="0.6" />
              <circle cx="0" cy="0" r="8" fill="#f4d9a6" />
              <text x="0" y="-30" textAnchor="middle" fill="#fff8f3" fontSize="13" fontWeight="600">
                ★ {venue.receptionName || 'Địa điểm tiệc cưới'}
              </text>
              <text x="0" y="42" textAnchor="middle" fill="#e4c486" fontSize="11">
                GPS: {lat.toFixed(5)}, {lng.toFixed(5)}
              </text>
            </g>
          </svg>
        )}
        <div style={{ position: 'absolute', bottom: 10, left: 10, right: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            onClick={() => setShowLiveGmap((v) => !v)}
            style={{
              padding: '6px 12px',
              borderRadius: 999,
              background: 'rgba(18,10,14,0.88)',
              border: '1px solid rgba(212,175,114,0.5)',
              color: '#fff',
              fontSize: '0.72rem',
              cursor: 'pointer',
            }}
          >
            {showLiveGmap ? 'Xem sơ đồ tọa độ' : 'Thử tải Google Maps nhúng'}
          </button>
          <a
            href={googleExternalUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              padding: '6px 12px',
              borderRadius: 999,
              background: 'rgba(18,10,14,0.88)',
              border: '1px solid rgba(212,175,114,0.5)',
              color: '#f4d9a6',
              fontSize: '0.72rem',
              textDecoration: 'none',
            }}
          >
            Mở Google Maps ({lat.toFixed(4)}, {lng.toFixed(4)}) →
          </a>
        </div>
      </div>
    </div>
  );
}

const labelStyle = {
  display: 'block',
  fontSize: '0.75rem',
  color: '#cbb9be',
  marginBottom: 5,
};

const inputStyle = {
  width: '100%',
  padding: '9px 12px',
  borderRadius: 10,
  border: '1px solid rgba(212, 175, 114, 0.32)',
  background: 'rgba(12, 8, 10, 0.72)',
  color: '#fff',
  fontSize: '0.83rem',
  outline: 'none',
};
