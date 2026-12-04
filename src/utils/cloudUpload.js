// Cloud Media Uploader for Vercel Deployment
// Supports Cloudinary Unsigned Upload (Images + MP3 Audio), Supabase Storage, and Compressed Local Fallback.
import { compressImageFile } from './imageCompressor';
import { getCloudSettings } from './storage';

export function getActiveCloudConfig() {
  const saved = getCloudSettings();
  return {
    cloudinaryCloudName: saved.cloudinaryCloudName || import.meta.env?.VITE_CLOUDINARY_CLOUD_NAME || '',
    cloudinaryUploadPreset: saved.cloudinaryUploadPreset || import.meta.env?.VITE_CLOUDINARY_UPLOAD_PRESET || '',
    supabaseUrl: saved.supabaseUrl || import.meta.env?.VITE_SUPABASE_URL || '',
    supabaseKey: saved.supabaseKey || import.meta.env?.VITE_SUPABASE_ANON_KEY || '',
    emailjsServiceId: saved.emailjsServiceId || '',
    emailjsTemplateId: saved.emailjsTemplateId || '',
    emailjsPublicKey: saved.emailjsPublicKey || '',
  };
}

export async function uploadWeddingImage(file, slug = 'wedding') {
  const cfg = getActiveCloudConfig();
  const compressedDataUrl = await compressImageFile(file, 1440, 0.84);

  // 1. Cloudinary Unsigned Upload (recommended for Vercel production)
  if (cfg.cloudinaryCloudName && cfg.cloudinaryUploadPreset) {
    try {
      const form = new FormData();
      form.append('file', compressedDataUrl);
      form.append('upload_preset', cfg.cloudinaryUploadPreset);
      form.append('folder', `eternal-bloom/${slug}`);

      const res = await fetch(`https://api.cloudinary.com/v1_1/${cfg.cloudinaryCloudName}/image/upload`, {
        method: 'POST',
        body: form,
      });
      const json = await res.json();
      if (res.ok && json.secure_url) {
        return { url: json.secure_url, provider: 'cloudinary' };
      }
    } catch {}
  }

  // 2. Supabase Storage Fallback (bucket: wedding-assets)
  if (cfg.supabaseUrl && cfg.supabaseKey) {
    try {
      const blob = await (await fetch(compressedDataUrl)).blob();
      const filePath = `${slug}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`;
      const res = await fetch(`${cfg.supabaseUrl}/storage/v1/object/wedding-assets/${filePath}`, {
        method: 'POST',
        headers: {
          apikey: cfg.supabaseKey,
          Authorization: `Bearer ${cfg.supabaseKey}`,
          'Content-Type': 'image/jpeg',
        },
        body: blob,
      });
      if (res.ok) {
        return {
          url: `${cfg.supabaseUrl}/storage/v1/object/public/wedding-assets/${filePath}`,
          provider: 'supabase',
        };
      }
    } catch {}
  }

  // 3. Compressed Local Fallback (works offline & in local browser preview)
  return { url: compressedDataUrl, provider: 'local' };
}

export async function uploadWeddingAudio(file, slug = 'wedding') {
  if (!file) throw new Error('Vui lòng chọn tệp âm thanh MP3/WAV/M4A.');
  const cfg = getActiveCloudConfig();

  if (cfg.cloudinaryCloudName && cfg.cloudinaryUploadPreset) {
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('upload_preset', cfg.cloudinaryUploadPreset);
      form.append('folder', `eternal-bloom/${slug}/audio`);

      const res = await fetch(`https://api.cloudinary.com/v1_1/${cfg.cloudinaryCloudName}/video/upload`, {
        method: 'POST',
        body: form,
      });
      const json = await res.json();
      if (res.ok && json.secure_url) {
        return { url: json.secure_url, provider: 'cloudinary' };
      }
    } catch {}
  }

  if (cfg.supabaseUrl && cfg.supabaseKey) {
    try {
      const ext = file.name.split('.').pop() || 'mp3';
      const filePath = `${slug}/audio-${Date.now()}.${ext}`;
      const res = await fetch(`${cfg.supabaseUrl}/storage/v1/object/wedding-assets/${filePath}`, {
        method: 'POST',
        headers: {
          apikey: cfg.supabaseKey,
          Authorization: `Bearer ${cfg.supabaseKey}`,
          'Content-Type': file.type || 'audio/mpeg',
        },
        body: file,
      });
      if (res.ok) {
        return {
          url: `${cfg.supabaseUrl}/storage/v1/object/public/wedding-assets/${filePath}`,
          provider: 'supabase',
        };
      }
    } catch {}
  }

  // Local DataURL (limit ~4MB to prevent storage quota failure)
  if (file.size > 4.5 * 1024 * 1024) {
    throw new Error('File nhạc lớn hơn 4.5MB: hãy cấu hình Cloudinary/Supabase trong tab Cloud để tải trực tiếp lên CDN Vercel, hoặc dán link MP3.');
  }

  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Không thể đọc tệp nhạc.'));
    reader.readAsDataURL(file);
  });
  return { url: dataUrl, provider: 'local' };
}
