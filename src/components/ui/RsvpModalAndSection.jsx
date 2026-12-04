import React, { useState } from 'react';
import { X, CheckCircle2, Users, HeartHandshake, AlertCircle, Loader2, Check, Mail } from 'lucide-react';
import { useWedding } from '../../context/WeddingContext';

function RsvpFormFields({ onSuccess }) {
  const { submitRsvp } = useWedding();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [attending, setAttending] = useState('yes');
  const [guestsCount, setGuestsCount] = useState(1);
  const [dietary, setDietary] = useState('Không yêu cầu đặc biệt');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submittedReceipt, setSubmittedReceipt] = useState(null);
  const [showEmailModal, setShowEmailModal] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Vui lòng nhập họ tên của bạn để cô dâu chú rể tiện đón tiếp.');
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Địa chỉ email chưa đúng định dạng.');
      return;
    }

    setLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 500));
      const { emailReceipt } = await submitRsvp({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        attending,
        guestsCount: attending === 'yes' ? Number(guestsCount) : 0,
        dietary,
        message: message.trim(),
      });
      setSubmittedReceipt(emailReceipt);
      if (onSuccess) onSuccess();
    } catch {
      setError('Có lỗi kết nối nhỏ, vui lòng thử gửi lại.');
    } finally {
      setLoading(false);
    }
  };

  if (submittedReceipt) {
    return (
      <div style={{ textAlign: 'center', padding: '18px 8px' }}>
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: '50%',
            background: 'rgba(212, 175, 114, 0.2)',
            border: '1px solid var(--accent-gold-bright)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px',
            color: 'var(--accent-gold-bright)',
          }}
        >
          <CheckCircle2 size={32} />
        </div>
        <h3 className="font-display" style={{ fontSize: '1.9rem', color: '#fff', marginBottom: 8 }}>
          {attending === 'yes' ? 'Hẹn Gặp Bạn Trong Ngày Trọng Đại!' : 'Cảm Ơn Tấm Lòng Của Bạn!'}
        </h3>
        <p style={{ color: 'var(--text-muted-dark)', fontSize: '0.9rem', maxWidth: 420, margin: '0 auto 14px' }}>
          Mã xác nhận RSVP: <strong style={{ color: 'var(--accent-gold-bright)' }}>{submittedReceipt.rsvpCode}</strong>
        </p>

        {email.trim() && (
          <div
            style={{
              padding: '10px 14px',
              borderRadius: 12,
              background: 'rgba(212,175,114,0.12)',
              border: '1px solid var(--border-gold)',
              fontSize: '0.8rem',
              color: '#f4d9a6',
              marginBottom: 18,
            }}
          >
            {submittedReceipt.note}
          </div>
        )}

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>
          <button
            type="button"
            onClick={() => setShowEmailModal(true)}
            className="btn-gold-shimmer"
            style={{ padding: '11px 22px', fontSize: '0.8rem' }}
          >
            <Mail size={15} />
            <span>Xem Thư Xác Nhận Đã Gửi</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSubmittedReceipt(null);
              setName('');
              setEmail('');
              setPhone('');
              setMessage('');
            }}
            className="btn-glass-outline"
            style={{ padding: '11px 18px', fontSize: '0.8rem' }}
          >
            Gửi phản hồi khác
          </button>
        </div>

        {/* Live Rendered Confirmation Email Receipt Preview */}
        {showEmailModal && (
          <div
            onClick={() => setShowEmailModal(false)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 99,
              background: 'rgba(10,6,9,0.82)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 16,
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: 620,
                maxHeight: '88vh',
                borderRadius: 20,
                overflow: 'hidden',
                background: '#fffdf9',
                border: '1px solid #d4af72',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div
                style={{
                  padding: '12px 18px',
                  background: '#1e1418',
                  color: '#fff',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '0.82rem',
                }}
              >
                <div>
                  <strong>Email xác nhận tới:</strong> {submittedReceipt.to}
                  <div style={{ fontSize: '0.72rem', color: '#e4c486' }}>
                    Tiêu đề: {submittedReceipt.subject}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowEmailModal(false)}
                  style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}
                >
                  <X size={18} />
                </button>
              </div>
              <div
                style={{ overflowY: 'auto', flex: 1 }}
                dangerouslySetInnerHTML={{ __html: submittedReceipt.html }}
              />
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {error && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 14px',
            borderRadius: 12,
            background: 'rgba(205, 68, 92, 0.22)',
            border: '1px solid rgba(255, 148, 168, 0.45)',
            color: '#ffd7de',
            fontSize: '0.84rem',
          }}
        >
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      <div>
        <label style={labelStyle}>Họ và tên khách mời *</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ví dụ: Nguyễn Thảo Vy"
          style={inputStyle}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
        <div>
          <label style={labelStyle}>Email nhận thư xác nhận</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tenban@gmail.com"
            style={inputStyle}
          />
        </div>
        <div>
          <label style={labelStyle}>Số điện thoại (tùy chọn)</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="09xx xxx xxx"
            style={inputStyle}
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
        <div>
          <label style={labelStyle}>Xác nhận tham dự *</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {[
              { val: 'yes', label: 'Tham dự' },
              { val: 'no', label: 'Báo vắng' },
            ].map((opt) => {
              const active = attending === opt.val;
              return (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setAttending(opt.val)}
                  style={{
                    padding: '10px 8px',
                    borderRadius: 12,
                    border: active ? '1px solid var(--accent-gold-bright)' : '1px solid rgba(255,255,255,0.16)',
                    background: active ? 'rgba(212, 175, 114, 0.24)' : 'rgba(255,255,255,0.04)',
                    color: '#fff',
                    fontSize: '0.82rem',
                    fontWeight: active ? 600 : 400,
                    cursor: 'pointer',
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label style={labelStyle}>Số lượng người tham dự</label>
          <select
            value={guestsCount}
            onChange={(e) => setGuestsCount(Number(e.target.value))}
            disabled={attending !== 'yes'}
            style={inputStyle}
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n} style={{ color: '#221519' }}>
                {n} khách
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label style={labelStyle}>Lưu ý thực đơn (tùy chọn)</label>
        <select value={dietary} onChange={(e) => setDietary(e.target.value)} style={inputStyle}>
          <option value="Không yêu cầu đặc biệt" style={{ color: '#221519' }}>
            Không yêu cầu đặc biệt
          </option>
          <option value="Thực đơn chay thanh đạm" style={{ color: '#221519' }}>
            Thực đơn chay thanh đạm
          </option>
          <option value="Dị ứng hải sản" style={{ color: '#221519' }}>
            Dị ứng hải sản
          </option>
          <option value="Có trẻ em đi cùng" style={{ color: '#221519' }}>
            Có trẻ em đi cùng (Ghế trẻ em)
          </option>
        </select>
      </div>

      <div>
        <label style={labelStyle}>Lời nhắn gửi cô dâu chú rể</label>
        <textarea
          rows={2}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Chia sẻ lời chúc hoặc ghi chú thời gian đến dự..."
          style={{ ...inputStyle, resize: 'vertical' }}
        />
      </div>

      <button type="submit" disabled={loading} className="btn-gold-shimmer" style={{ width: '100%', marginTop: 4 }}>
        {loading ? <Loader2 size={16} /> : <Check size={16} />}
        <span>{loading ? 'Đang gửi xác nhận & email...' : 'Gửi xác nhận tham dự'}</span>
      </button>
    </form>
  );
}

const labelStyle = {
  display: 'block',
  fontSize: '0.78rem',
  color: 'var(--text-muted-dark)',
  marginBottom: 5,
};

const inputStyle = {
  width: '100%',
  padding: '10px 13px',
  borderRadius: 12,
  border: '1px solid var(--border-gold)',
  background: 'rgba(18, 11, 15, 0.55)',
  color: '#fff',
  fontSize: '0.86rem',
  outline: 'none',
  fontFamily: 'inherit',
};

export function RsvpModal() {
  const { rsvpOpen, setRsvpOpen, wedding } = useWedding();
  if (!rsvpOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={() => setRsvpOpen(false)}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 75,
        background: 'rgba(10, 6, 9, 0.72)',
        backdropFilter: 'blur(14px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        overflowY: 'auto',
      }}
    >
      <div
        className="glass-panel ornate-border"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 530,
          background: 'rgba(26, 15, 19, 0.94)',
          color: '#fff',
          borderRadius: 26,
          padding: 'clamp(22px, 4vw, 34px)',
          position: 'relative',
          maxHeight: '92vh',
          overflowY: 'auto',
        }}
      >
        <button
          type="button"
          onClick={() => setRsvpOpen(false)}
          aria-label="Đóng RSVP"
          style={{
            position: 'absolute',
            top: 16,
            right: 16,
            width: 36,
            height: 36,
            borderRadius: '50%',
            border: '1px solid var(--border-gold)',
            background: 'rgba(255,255,255,0.06)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <X size={18} />
        </button>

        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <span className="section-kicker">R.S.V.P</span>
          <h3 className="font-display" style={{ fontSize: '1.95rem', color: '#fff', lineHeight: 1.15 }}>
            Xác Nhận Tham Dự
          </h3>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted-dark)', marginTop: 6 }}>
            Hôn lễ của {wedding.couple.bride} &amp; {wedding.couple.groom} · {wedding.date.display}
          </p>
        </div>

        <RsvpFormFields />
      </div>
    </div>
  );
}

export function RsvpInlineSection() {
  const { rsvps, setRsvpOpen } = useWedding();
  const confirmedHeadcount = rsvps.reduce((sum, r) => (r.attending === 'yes' ? sum + (Number(r.guestsCount) || 1) : sum), 0);

  return (
    <section id="rsvp" className="wedding-section" style={{ paddingTop: 48, paddingBottom: 48 }}>
      <div
        className="glass-panel ornate-border"
        style={{
          borderRadius: 28,
          padding: 'clamp(28px, 4.5vw, 48px)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 32,
          alignItems: 'center',
        }}
      >
        <div>
          <span className="section-kicker">Join Our Celebration</span>
          <h2 className="section-heading" style={{ fontSize: 'clamp(1.9rem, 3.5vw, 2.9rem)' }}>
            Sự Hiện Diện Của Bạn Là Niềm Vinh Hạnh
          </h2>
          <p style={{ color: 'var(--text-muted-dark)', marginTop: 12, fontSize: '0.94rem', lineHeight: 1.7 }}>
            Xin vui lòng xác nhận tham dự để gia đình chúng tôi đón tiếp chu đáo nhất và gửi thư mời xác nhận về email của bạn.
          </p>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              marginTop: 18,
              padding: '10px 16px',
              borderRadius: 14,
              background: 'rgba(212, 175, 114, 0.14)',
              border: '1px solid var(--border-gold)',
              fontSize: '0.84rem',
              color: 'var(--accent-gold-bright)',
            }}
          >
            <Users size={16} />
            <span>Đã có {confirmedHeadcount} khách quý xác nhận tham dự</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'flex-start' }}>
          <button type="button" onClick={() => setRsvpOpen(true)} className="btn-gold-shimmer" style={{ width: '100%' }}>
            <HeartHandshake size={18} />
            <span>Mở Thẻ Xác Nhận Tham Dự (RSVP)</span>
          </button>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted-dark)' }}>
            * Nhận mã xác nhận RSVP &amp; chỉ đường Google Maps trực tiếp qua email.
          </span>
        </div>
      </div>
    </section>
  );
}
