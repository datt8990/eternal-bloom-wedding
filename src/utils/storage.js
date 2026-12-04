// Multi-client Wedding CMS Persistence (IndexedDB + LocalStorage + Optional Supabase REST + Admin Auth + Email Logs)
import { DEFAULT_WEDDINGS } from '../config/weddings';

const SUPABASE_URL = import.meta.env?.VITE_SUPABASE_URL || '';
const SUPABASE_KEY = import.meta.env?.VITE_SUPABASE_ANON_KEY || '';
const KEY_PREFIX = 'eb_cms_v2_';
const DB_NAME = 'EternalBloomStudioDB';
const DB_STORE = 'weddings';
const MUSIC_STORE = 'custom_music';

function openDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 2);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(DB_STORE)) {
        db.createObjectStore(DB_STORE, { keyPath: 'slug' });
      }
      if (!db.objectStoreNames.contains(MUSIC_STORE)) {
        db.createObjectStore(MUSIC_STORE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function loadCustomMusicTracks() {
  const tracks = [];
  try {
    const db = await openDB();
    const idbList = await new Promise((resolve) => {
      const tx = db.transaction(MUSIC_STORE, 'readonly');
      const req = tx.objectStore(MUSIC_STORE).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => resolve([]);
    });
    tracks.push(...idbList);
  } catch {}
  try {
    const raw = localStorage.getItem(`${KEY_PREFIX}custom_music_list`);
    if (raw) {
      const parsed = JSON.parse(raw);
      parsed.forEach((p) => {
        if (!tracks.some((t) => t.id === p.id)) tracks.push(p);
      });
    }
  } catch {}
  return tracks.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}

export async function saveCustomMusicTrack(track) {
  const item = { ...track, createdAt: track.createdAt || new Date().toISOString() };
  try {
    const db = await openDB();
    await new Promise((resolve) => {
      const tx = db.transaction(MUSIC_STORE, 'readwrite');
      tx.objectStore(MUSIC_STORE).put(item);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {}
  try {
    const raw = localStorage.getItem(`${KEY_PREFIX}custom_music_list`);
    const prev = raw ? JSON.parse(raw) : [];
    const next = [item, ...prev.filter((t) => t.id !== item.id)];
    localStorage.setItem(`${KEY_PREFIX}custom_music_list`, JSON.stringify(next));
  } catch {}
  return item;
}

export async function deleteCustomMusicTrack(id) {
  try {
    const db = await openDB();
    await new Promise((resolve) => {
      const tx = db.transaction(MUSIC_STORE, 'readwrite');
      tx.objectStore(MUSIC_STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {}
  try {
    const raw = localStorage.getItem(`${KEY_PREFIX}custom_music_list`);
    const prev = raw ? JSON.parse(raw) : [];
    localStorage.setItem(`${KEY_PREFIX}custom_music_list`, JSON.stringify(prev.filter((t) => t.id !== id)));
  } catch {}
}

export async function idbGetAllWeddings() {
  try {
    const db = await openDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(DB_STORE, 'readonly');
      const store = tx.objectStore(DB_STORE);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export async function idbSaveWedding(weddingData) {
  try {
    const db = await openDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, 'readwrite');
      tx.objectStore(DB_STORE).put({ ...weddingData, updatedAt: new Date().toISOString() });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {}
  try {
    localStorage.setItem(`${KEY_PREFIX}wedding_${weddingData.slug}`, JSON.stringify(weddingData));
  } catch {}
}

export async function idbDeleteWedding(slug) {
  try {
    const db = await openDB();
    await new Promise((resolve) => {
      const tx = db.transaction(DB_STORE, 'readwrite');
      tx.objectStore(DB_STORE).delete(slug);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {}
  try {
    localStorage.removeItem(`${KEY_PREFIX}wedding_${slug}`);
  } catch {}
}

function mergeWithWeddingDefaults(item) {
  const base = DEFAULT_WEDDINGS[item.slug] || DEFAULT_WEDDINGS['minh-anh-quoc-bao'];
  const hasRealAudio = Array.isArray(item.music) && item.music.some((m) => Boolean(m.audioUrl || m.youtubeId));
  return {
    ...structuredClone(base),
    ...item,
    templateName: item.templateName || base.templateName,
    category: base.category || item.category,
    tier: item.tier || base.tier,
    music: hasRealAudio ? item.music : structuredClone(base.music),
    stats: { ...base.stats, ...(item.stats || {}) },
    opening: { ...base.opening, ...(item.opening || {}) },
    visibleSections: { ...base.visibleSections, ...(item.visibleSections || {}) },
    couple: { ...base.couple, ...(item.couple || {}) },
    date: { ...base.date, ...(item.date || {}) },
    venue: { ...base.venue, ...(item.venue || {}) },
    bankAccounts: {
      groom: { ...base.bankAccounts.groom, ...(item.bankAccounts?.groom || {}) },
      bride: { ...base.bankAccounts.bride, ...(item.bankAccounts?.bride || {}) },
    },
  };
}

export async function loadAllWeddingsRegistry() {
  const registry = {};
  Object.entries(DEFAULT_WEDDINGS).forEach(([slug, data]) => {
    registry[slug] = structuredClone(data);
  });

  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(`${KEY_PREFIX}wedding_`)) {
        const parsed = JSON.parse(localStorage.getItem(k));
        if (parsed?.slug) registry[parsed.slug] = mergeWithWeddingDefaults(parsed);
      }
    }
  } catch {}

  const idbItems = await idbGetAllWeddings();
  idbItems.forEach((item) => {
    if (item?.slug) registry[item.slug] = mergeWithWeddingDefaults(item);
  });

  return registry;
}

// Cloud & Email Integration Settings
export function getCloudSettings() {
  try {
    const raw = localStorage.getItem(`${KEY_PREFIX}cloud_settings`);
    if (raw) return JSON.parse(raw);
  } catch {}
  return {};
}

export function saveCloudSettings(settings) {
  try {
    localStorage.setItem(`${KEY_PREFIX}cloud_settings`, JSON.stringify(settings));
  } catch {}
}

// Sent Email Logs
export function loadSentEmails(slug) {
  try {
    const raw = localStorage.getItem(`${KEY_PREFIX}emails_${slug}`);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [];
}

export function recordSentEmail(slug, emailRecord) {
  const list = loadSentEmails(slug);
  const updated = [emailRecord, ...list].slice(0, 30);
  try {
    localStorage.setItem(`${KEY_PREFIX}emails_${slug}`, JSON.stringify(updated));
  } catch {}
  return updated;
}

// Admin Passcode Verification (SHA-256)
export async function sha256Hex(str) {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const buf = new TextEncoder().encode(str);
    const hash = await crypto.subtle.digest('SHA-256', buf);
    return Array.from(new Uint8Array(hash))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return str;
}

export async function verifyAdminPasscode(inputPassword) {
  const customHash = localStorage.getItem(`${KEY_PREFIX}admin_pass_hash`);
  if (customHash) {
    const inputHash = await sha256Hex(inputPassword);
    return inputHash === customHash;
  }
  const expected = import.meta.env?.VITE_ADMIN_PASSWORD || 'admin2026';
  return inputPassword === expected;
}

export async function setCustomAdminPasscode(newPassword) {
  const hash = await sha256Hex(newPassword);
  localStorage.setItem(`${KEY_PREFIX}admin_pass_hash`, hash);
}

export function isAdminAuthenticated() {
  return sessionStorage.getItem(`${KEY_PREFIX}admin_auth`) === 'true';
}

export function setAdminAuthenticated(val) {
  if (val) sessionStorage.setItem(`${KEY_PREFIX}admin_auth`, 'true');
  else sessionStorage.removeItem(`${KEY_PREFIX}admin_auth`);
}

async function supabaseFetch(table, method = 'GET', body = null, query = '') {
  if (!SUPABASE_URL || !SUPABASE_KEY) return null;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}${query}`, {
      method,
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        'Content-Type': 'application/json',
        Prefer: method === 'POST' ? 'return=representation' : undefined,
      },
      body: body ? JSON.stringify(body) : null,
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export function isSupabaseConnected() {
  const saved = getCloudSettings();
  return Boolean((saved.supabaseUrl || SUPABASE_URL) && (saved.supabaseKey || SUPABASE_KEY));
}

export function loadLocalRsvps(slug) {
  try {
    const raw = localStorage.getItem(`${KEY_PREFIX}rsvps_${slug}`);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [
    {
      id: 'rsvp-demo-1',
      name: 'Nguyễn Minh Quân',
      email: 'minhquan.demo@example.com',
      phone: '0912 345 678',
      attending: 'yes',
      guestsCount: 2,
      dietary: 'Không ăn hải sản',
      message: 'Rất mong chờ được chung vui cùng hai bạn!',
      createdAt: '2026-11-28T11:20:00+07:00',
    },
    {
      id: 'rsvp-demo-2',
      name: 'Lê Thanh Hằng',
      email: 'thanhhang.demo@example.com',
      phone: '0988 221 904',
      attending: 'yes',
      guestsCount: 1,
      dietary: 'Thực đơn chay thanh đạm',
      message: 'Chúc hai bạn trăm năm hạnh phúc!',
      createdAt: '2026-11-29T16:40:00+07:00',
    },
  ];
}

export async function saveRsvp(slug, entry) {
  const item = {
    ...entry,
    id: `rsvp-${Date.now()}`,
    slug,
    createdAt: new Date().toISOString(),
  };

  if (isSupabaseConnected()) {
    await supabaseFetch('wedding_rsvps', 'POST', {
      wedding_slug: slug,
      guest_name: item.name,
      guest_email: item.email || '',
      phone: item.phone,
      attending: item.attending === 'yes',
      guests_count: item.guestsCount,
      dietary: item.dietary,
      message: item.message,
    });
  }

  const list = loadLocalRsvps(slug);
  const updated = [item, ...list];
  try {
    localStorage.setItem(`${KEY_PREFIX}rsvps_${slug}`, JSON.stringify(updated));
  } catch {}
  return updated;
}

export function persistRsvpsList(slug, list) {
  try {
    localStorage.setItem(`${KEY_PREFIX}rsvps_${slug}`, JSON.stringify(list));
  } catch {}
}

export function loadWishes(slug, fallbackWishes = []) {
  try {
    const raw = localStorage.getItem(`${KEY_PREFIX}wishes_${slug}`);
    if (raw) return JSON.parse(raw);
  } catch {}
  return fallbackWishes.map((w) => ({ ...w, approved: true }));
}

export async function saveWish(slug, wish, existingWishes = []) {
  const item = {
    ...wish,
    id: `wish-${Date.now()}`,
    approved: true,
    createdAt: new Date().toISOString(),
  };

  if (isSupabaseConnected()) {
    await supabaseFetch('wedding_wishes', 'POST', {
      wedding_slug: slug,
      guest_name: item.name,
      relation: item.relation,
      message: item.message,
      approved: true,
    });
  }

  const updated = [item, ...existingWishes];
  try {
    localStorage.setItem(`${KEY_PREFIX}wishes_${slug}`, JSON.stringify(updated));
  } catch {}
  return updated;
}

export function persistWishesList(slug, list) {
  try {
    localStorage.setItem(`${KEY_PREFIX}wishes_${slug}`, JSON.stringify(list));
  } catch {}
}

export function encodeWeddingShareHash(customData) {
  try {
    const minimal = {
      t: customData.themeId,
      b: customData.couple.bride,
      g: customData.couple.groom,
      bf: customData.couple.brideFull,
      gf: customData.couple.groomFull,
      i: customData.couple.initials,
      d: customData.date.iso,
      dd: customData.date.display,
      rn: customData.venue.receptionName,
      ra: customData.venue.receptionAddress,
      lat: customData.venue.lat,
      lng: customData.venue.lng,
      q: customData.couple.quote,
    };
    return btoa(unescape(encodeURIComponent(JSON.stringify(minimal))));
  } catch {
    return '';
  }
}

export function decodeWeddingShareHash() {
  try {
    const params = new URLSearchParams(window.location.search);
    const dataStr = params.get('studio');
    if (!dataStr) return null;
    return JSON.parse(decodeURIComponent(escape(atob(dataStr))));
  } catch {
    return null;
  }
}
