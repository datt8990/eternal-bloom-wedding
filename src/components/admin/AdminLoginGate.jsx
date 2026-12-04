import React, { useState } from 'react';
import { Lock, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { verifyAdminPasscode } from '../../utils/storage';

export default function AdminLoginGate({ onSuccess, onBackToInvite }) {
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setChecking(true);
    const ok = await verifyAdminPasscode(password);
    setChecking(false);
    if (ok) {
      onSuccess();
    } else {
      setError('Mật khẩu quản trị không chính xác.');
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 95,
        background: 'radial-gradient(circle at 50% 35%, #2a1821, #0d080a 75%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
    >
      <div
        className="glass-panel ornate-border"
        style={{
          width: '100%',
          maxWidth: 420,
          borderRadius: 24,
          padding: '36px 28px',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            background: 'rgba(212, 175, 114, 0.16)',
            border: '1px solid var(--border-gold)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px',
            color: 'var(--accent-gold-bright)',
          }}
        >
          <Lock size={24} />
        </div>

        <p style={{ fontSize: '0.7rem', letterSpacing: '0.26em', textTransform: 'uppercase', color: 'var(--accent-gold-bright)' }}>
          Protected Workspace
        </p>
        <h1 className="font-display" style={{ fontSize: '1.9rem', color: '#fff', marginTop: 4, marginBottom: 8 }}>
          Đăng Nhập Quản Trị
        </h1>
        <p style={{ fontSize: '0.84rem', color: 'var(--text-muted-dark)', marginBottom: 22 }}>
          Khu vực cấu hình thiệp cưới thương mại dành riêng cho quản trị viên.
        </p>

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 14, textAlign: 'left' }}>
          <div style={{ position: 'relative' }}>
            <input
              type={showPass ? 'text' : 'password'}
              required
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu quản trị..."
              style={{
                width: '100%',
                padding: '12px 42px 12px 14px',
                borderRadius: 12,
                border: '1px solid var(--border-gold)',
                background: 'rgba(12, 8, 10, 0.72)',
                color: '#fff',
                fontSize: '0.9rem',
                outline: 'none',
              }}
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              aria-label="Hiện/ẩn mật khẩu"
              style={{
                position: 'absolute',
                right: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                color: 'var(--text-muted-dark)',
                cursor: 'pointer',
              }}
            >
              {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          {error && (
            <p style={{ fontSize: '0.8rem', color: '#ffadb9', margin: 0 }}>{error}</p>
          )}

          <button type="submit" disabled={checking} className="btn-gold-shimmer" style={{ width: '100%' }}>
            <span>{checking ? 'Đang kiểm tra...' : 'Mở Trang Quản Trị'}</span>
          </button>
        </form>

        <button
          type="button"
          onClick={onBackToInvite}
          style={{
            marginTop: 18,
            background: 'none',
            border: 'none',
            color: 'var(--text-muted-dark)',
            fontSize: '0.8rem',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            cursor: 'pointer',
          }}
        >
          <ArrowLeft size={14} />
          <span>Quay lại thiệp cưới</span>
        </button>

        <p style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.42)', marginTop: 16 }}>
          Mật khẩu mặc định ban đầu: <code>admin2026</code> (có thể đổi trong Cài đặt bảo mật)
        </p>
      </div>
    </div>
  );
}
