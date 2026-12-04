// Vercel Serverless Function: /api/send-rsvp-email
// Sends real luxury HTML RSVP confirmation email via Resend when RESEND_API_KEY is configured on Vercel.

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return res.status(200).json({
      delivered: false,
      mode: 'demo-preview',
      message: 'RESEND_API_KEY chưa được cấu hình trên server — đã ghi nhận ở chế độ demo preview.',
    });
  }

  try {
    const { to, subject, html, coupleEmail } = req.body || {};
    if (!to || !html) {
      return res.status(400).json({ error: 'Missing recipient or email HTML' });
    }

    const from = process.env.RESEND_FROM_EMAIL || 'Eternal Bloom Wedding <onboarding@resend.dev>';
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [to],
        cc: coupleEmail ? [coupleEmail] : undefined,
        subject: subject || 'Xác nhận tham dự lễ thành hôn',
        html,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({ delivered: false, error: data });
    }

    return res.status(200).json({ delivered: true, mode: 'resend-live', id: data.id });
  } catch (err) {
    return res.status(500).json({ delivered: false, error: err.message });
  }
}
