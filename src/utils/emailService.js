// Luxury HTML RSVP Confirmation Email Builder + Delivery Service
// Works via Vercel /api/send-rsvp-email (Resend), EmailJS, or Live Demo Preview Receipt.
import { getActiveCloudConfig } from './cloudUpload';
import { recordSentEmail } from './storage';

export function buildRsvpEmailHtml(wedding, entry, rsvpCode) {
  const attendingText =
    entry.attending === 'yes'
      ? `Xác nhận tham dự (${entry.guestsCount || 1} khách)`
      : 'Rất tiếc không thể tham dự trực tiếp';

  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    wedding.venue.lat && wedding.venue.lng
      ? `${wedding.venue.lat},${wedding.venue.lng}`
      : `${wedding.venue.receptionName} ${wedding.venue.receptionAddress}`
  )}`;

  return `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; background-color: #f8f2ea; padding: 32px 16px; color: #362428;">
      <div style="max-width: 560px; margin: 0 auto; background: #fffdf9; border: 1px solid #d4af72; border-radius: 18px; padding: 36px 28px; text-align: center;">
        <p style="font-size: 11px; letter-spacing: 3px; text-transform: uppercase; color: #a3783b; margin: 0 0 8px;">
          Xác Nhận Tham Dự Lễ Thành Hôn
        </p>
        <h1 style="font-family: 'Cormorant Garamond', 'Times New Roman', serif; font-size: 32px; font-weight: 600; font-style: italic; margin: 0 0 6px; color: #2b1a1e;">
          ${wedding.couple.brideFull} &amp; ${wedding.couple.groomFull}
        </h1>
        <p style="font-size: 14px; color: #7a5f64; margin: 0 0 24px;">
          ${wedding.date.dayOfWeek}, ${wedding.date.display} · ${wedding.date.receptionTime}
        </p>

        <div style="border-top: 1px solid #e6d3b3; border-bottom: 1px solid #e6d3b3; padding: 18px 12px; margin-bottom: 22px; text-align: left; font-family: Arial, sans-serif; font-size: 13px; line-height: 1.7;">
          <p style="margin: 0 0 6px;"><strong>Kính gửi:</strong> ${entry.name}</p>
          <p style="margin: 0 0 6px;"><strong>Mã xác nhận (RSVP Code):</strong> <span style="color: #9e6b2b; font-weight: bold;">${rsvpCode}</span></p>
          <p style="margin: 0 0 6px;"><strong>Trạng thái:</strong> ${attendingText}</p>
          ${entry.dietary ? `<p style="margin: 0 0 6px;"><strong>Lưu ý thực đơn:</strong> ${entry.dietary}</p>` : ''}
          <p style="margin: 0 0 6px;"><strong>Địa điểm tiệc cưới:</strong> ${wedding.venue.receptionName}</p>
          <p style="margin: 0;"><strong>Địa chỉ:</strong> ${wedding.venue.receptionAddress}</p>
        </div>

        <a href="${mapsLink}" style="display: inline-block; background: #d4af72; color: #24171a; text-decoration: none; font-family: Arial, sans-serif; font-size: 13px; font-weight: bold; padding: 12px 26px; border-radius: 999px;">
          Xem Chỉ Đường Google Maps
        </a>

        <p style="font-size: 12px; color: #8c7075; margin: 24px 0 0; font-style: italic;">
          “${wedding.couple.quote}”
        </p>
      </div>
    </div>
  `;
}

export async function sendRsvpConfirmationEmail(wedding, entry) {
  const recipient = (entry.email || '').trim();
  const rsvpCode = `EB-${Math.floor(1000 + Math.random() * 9000)}`;
  const subject = `Xác nhận tham dự lễ cưới ${wedding.couple.bride} & ${wedding.couple.groom} (${wedding.date.display})`;
  const html = buildRsvpEmailHtml(wedding, entry, rsvpCode);

  const cfg = getActiveCloudConfig();
  let mode = 'demo-preview';
  let delivered = false;
  let note = 'Đã tạo email xác nhận ở chế độ Demo Preview (nhập Resend / EmailJS để gửi inbox thật).';

  if (recipient) {
    // 1. Try Vercel Serverless Function (/api/send-rsvp-email)
    try {
      const res = await fetch('/api/send-rsvp-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: recipient,
          coupleEmail: wedding.contactEmail || '',
          subject,
          html,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.delivered) {
          delivered = true;
          mode = 'resend-live';
          note = `Email xác nhận đã được gửi thật tới ${recipient} qua Resend API.`;
        }
      }
    } catch {}

    // 2. Fallback to EmailJS if configured in Admin Cloud Settings
    if (!delivered && cfg.emailjsServiceId && cfg.emailjsTemplateId && cfg.emailjsPublicKey) {
      try {
        const ejRes = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            service_id: cfg.emailjsServiceId,
            template_id: cfg.emailjsTemplateId,
            user_id: cfg.emailjsPublicKey,
            template_params: {
              to_email: recipient,
              to_name: entry.name,
              couple_names: `${wedding.couple.bride} & ${wedding.couple.groom}`,
              wedding_date: wedding.date.display,
              venue_name: wedding.venue.receptionName,
              venue_address: wedding.venue.receptionAddress,
              attending: entry.attending === 'yes' ? 'Tham dự' : 'Báo vắng',
              guests_count: entry.guestsCount || 1,
              rsvp_code: rsvpCode,
            },
          }),
        });
        if (ejRes.ok) {
          delivered = true;
          mode = 'emailjs-live';
          note = `Email xác nhận đã được gửi thật tới ${recipient} qua EmailJS.`;
        }
      } catch {}
    }
  }

  const record = {
    id: `mail-${Date.now()}`,
    to: recipient || '(Khách chưa nhập email)',
    guestName: entry.name,
    subject,
    rsvpCode,
    mode,
    delivered,
    note,
    html,
    sentAt: new Date().toISOString(),
  };

  recordSentEmail(wedding.slug, record);
  return record;
}
