import React, { useState } from 'react';
import {
  X,
  UserCheck,
  UserPlus,
  ExternalLink,
  Trash2,
  Share2,
  Sparkles,
  ShieldCheck,
  Heart,
} from 'lucide-react';
import { useWedding } from '../../context/WeddingContext';
import GuestLinksGenerator from './GuestLinksGenerator';

export default function MyWorkspaceModal() {
  const {
    workspaceOpen,
    setWorkspaceOpen,
    accountId,
    activeAccount,
    accounts,
    switchAccount,
    myWeddings,
    deleteClientWedding,
    navigateTo,
    openCreatorWithTemplate,
  } = useWedding();

  const [newAccountName, setNewAccountName] = useState('');
  const [expandedSlug, setExpandedSlug] = useState(null);

  if (!workspaceOpen) return null;

  const handleCreateAccount = (e) => {
    e.preventDefault();
    if (!newAccountName.trim()) return;
    switchAccount(newAccountName.trim());
    setNewAccountName('');
    setExpandedSlug(null);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 96,
        background: 'rgba(14, 10, 14, 0.7)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
      onClick={() => setWorkspaceOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 760,
          maxHeight: '90vh',
          overflowY: 'auto',
          borderRadius: 22,
          background: '#fff',
          color: '#22171a',
          boxShadow: '0 28px 80px rgba(0,0,0,0.34)',
          padding: '24px 24px 28px',
        }}
      >
        {/* Top bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 18 }}>
          <div>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '4px 10px',
                borderRadius: 999,
                background: '#fdf0f2',
                color: '#d83a54',
                fontSize: '0.73rem',
                fontWeight: 700,
                marginBottom: 8,
              }}
            >
              <ShieldCheck size={13} />
              Không Gian Riêng Theo Từng Tài Khoản
            </span>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 700, margin: 0 }}>
              Thiệp Cưới Của <span style={{ color: '#e84c61' }}>{activeAccount?.name}</span> ({myWeddings.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setWorkspaceOpen(false)}
            aria-label="Đóng cửa sổ tài khoản"
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              border: '1px solid #ece3e6',
              background: '#fff',
              color: '#5a4d52',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Account switcher & creation */}
        <div
          style={{
            padding: 14,
            borderRadius: 14,
            background: '#faf6f7',
            border: '1px solid #eee4e7',
            marginBottom: 18,
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 10 }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#4d3e44', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <UserCheck size={14} color="#e84c61" />
              Đổi tài khoản để tách biệt thiệp tự tạo:
            </span>
            <span style={{ fontSize: '0.72rem', color: '#7a696f' }}>
              Mỗi tài khoản chỉ nhìn thấy bản thiệp của riêng mình, không ảnh hưởng Kho mẫu chung.
            </span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginBottom: 10 }}>
            {accounts.map((acct) => {
              const active = acct.id === accountId;
              return (
                <button
                  key={acct.id}
                  type="button"
                  onClick={() => {
                    switchAccount(acct.id);
                    setExpandedSlug(null);
                  }}
                  style={{
                    padding: '6px 13px',
                    borderRadius: 999,
                    border: active ? '1px solid #e84c61' : '1px solid #dfd3d7',
                    background: active ? '#e84c61' : '#fff',
                    color: active ? '#fff' : '#35292d',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {acct.name}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleCreateAccount} style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              value={newAccountName}
              onChange={(e) => setNewAccountName(e.target.value)}
              placeholder="Nhập tên tài khoản khác (VD: Studio Hoa Hồng, Cô Dâu Lan...)"
              style={{
                flex: 1,
                padding: '8px 12px',
                borderRadius: 10,
                border: '1px solid #ded2d6',
                background: '#fff',
                fontSize: '0.82rem',
                color: '#22171a',
                outline: 'none',
              }}
            />
            <button
              type="submit"
              style={{
                padding: '8px 14px',
                borderRadius: 10,
                border: 'none',
                background: '#22171a',
                color: '#fff',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                whiteSpace: 'nowrap',
              }}
            >
              <UserPlus size={14} />
              <span>Tạo / Vào tài khoản</span>
            </button>
          </form>
        </div>

        {/* User's scoped weddings */}
        {myWeddings.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '34px 20px',
              borderRadius: 16,
              border: '1px dashed #e5d8dc',
              background: '#fffbfc',
            }}
          >
            <Heart size={30} color="#e84c61" style={{ margin: '0 auto 10px' }} />
            <p style={{ fontWeight: 700, fontSize: '0.98rem', marginBottom: 6 }}>
              Tài khoản &ldquo;{activeAccount?.name}&rdquo; chưa tạo thiệp cưới nào
            </p>
            <p style={{ fontSize: '0.8rem', color: '#78686d', maxWidth: 440, margin: '0 auto 16px' }}>
              Các mẫu của tài khoản khác được tách biệt hoàn toàn. Hãy chọn mẫu từ Kho mẫu chung để tạo bản thiệp riêng của bạn.
            </p>
            <button
              type="button"
              onClick={() => {
                setWorkspaceOpen(false);
                openCreatorWithTemplate('minh-anh-quoc-bao');
              }}
              style={{
                padding: '10px 20px',
                borderRadius: 999,
                border: 'none',
                background: 'linear-gradient(135deg, #f25e74, #dc3b54)',
                color: '#fff',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <Sparkles size={15} />
              <span>Tạo thiệp mới ngay</span>
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 12 }}>
            {myWeddings.map((w) => {
              const isExpanded = expandedSlug === w.slug;
              return (
                <div
                  key={w.slug}
                  style={{
                    borderRadius: 16,
                    border: '1px solid #eadfe3',
                    background: '#fff',
                    padding: 14,
                  }}
                >
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <img
                        src={w.heroPhoto || w.media?.heroPhoto || '/images/couple-hero.jpg'}
                        alt={w.couple?.bride}
                        style={{ width: 58, height: 58, borderRadius: 12, objectFit: 'cover', flexShrink: 0 }}
                      />
                      <div>
                        <p style={{ fontWeight: 700, fontSize: '0.98rem', margin: '0 0 2px' }}>
                          {w.couple?.bride} &amp; {w.couple?.groom}
                        </p>
                        <p style={{ fontSize: '0.76rem', color: '#78686d', margin: 0 }}>
                          {w.templateName} · {w.date?.display} · /invite/{w.slug}
                        </p>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 7 }}>
                      <button
                        type="button"
                        onClick={() => {
                          setWorkspaceOpen(false);
                          navigateTo('invite', { slug: w.slug, preview: false, weddingData: w });
                        }}
                        style={{
                          padding: '7px 14px',
                          borderRadius: 999,
                          border: 'none',
                          background: '#e84c61',
                          color: '#fff',
                          fontSize: '0.77rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                        }}
                      >
                        <ExternalLink size={13} />
                        <span>Mở Thiệp Sạch</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setExpandedSlug(isExpanded ? null : w.slug)}
                        style={{
                          padding: '7px 13px',
                          borderRadius: 999,
                          border: '1px solid #e2d5d9',
                          background: isExpanded ? '#22171a' : '#fff',
                          color: isExpanded ? '#fff' : '#22171a',
                          fontSize: '0.77rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                        }}
                      >
                        <Share2 size={13} />
                        <span>Xuất link Bạn A, B, C</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteClientWedding(w.slug)}
                        title="Xóa bản thiệp này"
                        style={{
                          padding: '7px 9px',
                          borderRadius: 999,
                          border: '1px solid #f0d7dc',
                          background: '#fff5f7',
                          color: '#c9344a',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div style={{ marginTop: 14 }}>
                      <GuestLinksGenerator
                        wedding={w}
                        compact
                        onOpenGuest={(guest) => {
                          setWorkspaceOpen(false);
                          navigateTo('invite', {
                            slug: w.slug,
                            preview: false,
                            weddingData: w,
                            guestName: guest,
                          });
                        }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
