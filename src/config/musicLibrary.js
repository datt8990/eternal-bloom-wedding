// Curated Audio Warehouse: V-Pop Drill & Remix + Official YouTube V-Pop + Real CC0 MP3s + User Upload

export const WEDDING_MUSIC_CATEGORIES = [
  'Tất cả',
  'V-Pop Drill & Remix Hot',
  'Nhạc Việt & YouTube Hot',
  'Nhạc Bạn Tự Tải Lên',
  'Dạ Khúc & Lễ Đường (MP3)',
  'Waltz Cổ Điển (MP3)',
  'Tối Giản & Sâu Lắng',
];

export function extractYouTubeId(input = '') {
  const s = String(input).trim();
  if (!s) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /[?&]v=([a-zA-Z0-9_-]{11})/,
  ];
  for (const re of patterns) {
    const m = s.match(re);
    if (m && m[1]) return m[1];
  }
  return null;
}

export function isZingMp3Url(input = '') {
  return /zingmp3\.vn/i.test(String(input || ''));
}

export const WEDDING_MUSIC_LIBRARY = [
  // Verified YouTube Drill & Remix Versions
  {
    id: 'yt-dam-cuoi-tren-duong-que-drill',
    title: 'Đám Cưới Trên Đường Quê (Drill Remix)',
    artist: 'Lar3nt · YouTube Drill',
    category: 'V-Pop Drill & Remix Hot',
    duration: '03:18',
    mood: 'Wedding Drill · Cuốn hút',
    formatBadge: 'YouTube Drill',
    synthPreset: 4,
    youtubeId: 'qywNwOuS__M',
    audioUrl: '',
  },
  {
    id: 'yt-mua-xuan-dau-tien-drill',
    title: 'Mùa Xuân Đầu Tiên (Jerk Drill Prod. Neyun)',
    artist: 'Hương Ly · YouTube Jerk Drill',
    category: 'V-Pop Drill & Remix Hot',
    duration: '03:24',
    mood: 'Jerk Drill · Hiện đại',
    formatBadge: 'YouTube Drill',
    synthPreset: 3,
    youtubeId: '21wZz4GuIP0',
    audioUrl: '',
  },
  {
    id: 'yt-ngay-dau-tien-remix',
    title: 'Ngày Đầu Tiên (Orinn Remix) — Đức Phúc',
    artist: 'Đức Phúc x Orinn Mix · YouTube Remix',
    category: 'V-Pop Drill & Remix Hot',
    duration: '03:54',
    mood: 'V-Pop Remix · Rộn ràng',
    formatBadge: 'YouTube Remix',
    synthPreset: 3,
    youtubeId: 'u8W6Bp1jDh4',
    audioUrl: '',
  },
  {
    id: 'yt-ngay-dau-tien-nora-remix',
    title: 'Ngày Đầu Tiên (Nora Remix) — Đức Phúc',
    artist: 'Đức Phúc x Còrn Remix · YouTube Remix',
    category: 'V-Pop Drill & Remix Hot',
    duration: '03:42',
    mood: 'TikTok Remix · Nhẹ nhàng',
    formatBadge: 'YouTube Remix',
    synthPreset: 3,
    youtubeId: 'wf1O575gtS8',
    audioUrl: '',
  },
  {
    id: 'yt-hon-ca-yeu-remix',
    title: 'Hơn Cả Yêu Remix — Đức Phúc x AM',
    artist: 'Đức Phúc x AM · YouTube Remix',
    category: 'V-Pop Drill & Remix Hot',
    duration: '04:12',
    mood: 'Lãng mạn · Beat Remix',
    formatBadge: 'YouTube Remix',
    synthPreset: 0,
    youtubeId: 'czDU9dCPimU',
    audioUrl: '',
  },
  {
    id: 'yt-50-nam-ve-sau-remix',
    title: '50 Năm Về Sau x Saxophone (BT Remix)',
    artist: 'BT Remix · YouTube Hot TikTok',
    category: 'V-Pop Drill & Remix Hot',
    duration: '03:48',
    mood: 'Saxophone Remix · Sâu lắng',
    formatBadge: 'YouTube Remix',
    synthPreset: 2,
    youtubeId: 'q_Vv3tr-fGs',
    audioUrl: '',
  },
  {
    id: 'yt-cuoi-thoi-em-remix',
    title: 'Cưới Thôi Em (Remix) — Thái Học',
    artist: 'Thái Học · YouTube Remix',
    category: 'V-Pop Drill & Remix Hot',
    duration: '03:50',
    mood: 'Nhạc Cưới · Sôi động',
    formatBadge: 'YouTube Remix',
    synthPreset: 4,
    youtubeId: '5avBCyxM8tc',
    audioUrl: '',
  },
  {
    id: 'yt-cuoi-thoi-qtrung-remix',
    title: 'Cưới Thôi Ver2 (QTrung Remix)',
    artist: 'QTrung Remix · HT Music',
    category: 'V-Pop Drill & Remix Hot',
    duration: '03:36',
    mood: 'V-Pop Remix · Tươi vui',
    formatBadge: 'YouTube Remix',
    synthPreset: 4,
    youtubeId: 'EvuutXuj7ek',
    audioUrl: '',
  },
  {
    id: 'yt-beautiful-in-white-trap',
    title: 'Beautiful In White (DJ Slow Trap Remix)',
    artist: 'Trap SadXane · YouTube Trap Remix',
    category: 'V-Pop Drill & Remix Hot',
    duration: '03:45',
    mood: 'Slow Trap · Chill Bass',
    formatBadge: 'YouTube Trap',
    synthPreset: 5,
    youtubeId: 'rBQwg1Zkyjg',
    audioUrl: '',
  },
  {
    id: 'yt-beautiful-in-white-remix',
    title: 'Beautiful In White (Đăng Long Remix)',
    artist: 'Đăng Long Remix · RSS Music',
    category: 'V-Pop Drill & Remix Hot',
    duration: '04:02',
    mood: 'Remix Cực Cuốn',
    formatBadge: 'YouTube Remix',
    synthPreset: 5,
    youtubeId: 'cOLC9OUoqqY',
    audioUrl: '',
  },

  // Original Official YouTube V-Pop & Pop MVs
  {
    id: 'yt-ngay-dau-tien',
    title: 'Ngày Đầu Tiên — Đức Phúc (Bản Gốc MV)',
    artist: 'Đức Phúc · YouTube Official',
    category: 'Nhạc Việt & YouTube Hot',
    duration: '03:28',
    mood: 'V-Pop Cưới Quốc Dân',
    formatBadge: 'YouTube MV',
    synthPreset: 3,
    youtubeId: 'rIXhXaQ8tiM',
    audioUrl: '',
  },
  {
    id: 'yt-hon-ca-yeu',
    title: 'Hơn Cả Yêu — Đức Phúc (Bản Gốc MV)',
    artist: 'Đức Phúc · YouTube Official',
    category: 'Nhạc Việt & YouTube Hot',
    duration: '04:08',
    mood: 'Lãng mạn · Xúc động',
    formatBadge: 'YouTube MV',
    synthPreset: 0,
    youtubeId: '__kGJZ-kPno',
    audioUrl: '',
  },
  {
    id: 'yt-50-nam-ve-sau',
    title: '50 Năm Về Sau — Anh Quân Idol',
    artist: 'Anh Quân Idol · YouTube Official',
    category: 'Nhạc Việt & YouTube Hot',
    duration: '04:15',
    mood: 'Ấm áp · Trọn đời bên nhau',
    formatBadge: 'YouTube Audio',
    synthPreset: 2,
    youtubeId: '0Pp6_SUQwBQ',
    audioUrl: '',
  },
  {
    id: 'yt-cuoi-thoi-em',
    title: 'Cưới Thôi Em — Thái Học (Bản Gốc MV)',
    artist: 'Thái Học · YouTube Official',
    category: 'Nhạc Việt & YouTube Hot',
    duration: '03:45',
    mood: 'Tươi vui · Hiện đại',
    formatBadge: 'YouTube MV',
    synthPreset: 4,
    youtubeId: 'TS0sPb3FX-M',
    audioUrl: '',
  },
  {
    id: 'yt-beautiful-in-white',
    title: 'Beautiful In White — Shane Filan (Bản Gốc)',
    artist: 'Shane Filan · YouTube Official',
    category: 'Nhạc Việt & YouTube Hot',
    duration: '03:52',
    mood: 'Lễ đường kinh điển',
    formatBadge: 'YouTube MV',
    synthPreset: 5,
    youtubeId: '06-XXOTP3Gc',
    audioUrl: '',
  },

  // Real CC0 / Public Domain Concert Piano Recordings in /public/audio
  {
    id: 'nocturne-op9-no2',
    title: 'Chopin: Nocturne Op. 9 No. 2 (Bản Dạ Khúc Lễ Đường)',
    artist: 'Musopen Concert Grand Piano (CC0)',
    category: 'Dạ Khúc & Lễ Đường (MP3)',
    duration: '04:36',
    mood: 'Lãng mạn · Kinh điển',
    formatBadge: 'Real MP3',
    synthPreset: 0,
    audioUrl: '/audio/nocturne-op9-no2.mp3',
  },
  {
    id: 'satie-gymnopedie-1',
    title: 'Erik Satie: Gymnopédie No. 1 (Tối Giản Hàn Quốc)',
    artist: 'Musopen Solo Piano (Public Domain)',
    category: 'Tối Giản & Sâu Lắng',
    duration: '03:04',
    mood: 'Tối giản · Dịu nhẹ',
    formatBadge: 'Real Audio',
    synthPreset: 9,
    audioUrl: '/audio/satie-gymnopedie-1.ogg',
  },
  {
    id: 'waltz-op64-no1',
    title: 'Chopin: Minute Waltz Op. 64 No. 1 (Vũ Điệu Hạnh Phúc)',
    artist: 'Musopen Concert Grand Piano (CC0)',
    category: 'Waltz Cổ Điển (MP3)',
    duration: '01:47',
    mood: 'Rộn ràng · Tươi vui',
    formatBadge: 'Real MP3',
    synthPreset: 4,
    audioUrl: '/audio/waltz-op64-no1.mp3',
  },
  {
    id: 'waltz-op64-no2',
    title: 'Chopin: Romantic Waltz Op. 64 No. 2 (Dạ Tiệc Nhung Đỏ)',
    artist: 'Musopen Concert Grand Piano (CC0)',
    category: 'Waltz Cổ Điển (MP3)',
    duration: '03:50',
    mood: 'Quý phái · Lãng mạn',
    formatBadge: 'Real MP3',
    synthPreset: 1,
    audioUrl: '/audio/waltz-op64-no2.mp3',
  },
  {
    id: 'nocturne-op15-no1',
    title: 'Chopin: Nocturne Op. 15 No. 1 (Nắng Vườn Hoa)',
    artist: 'Musopen Concert Grand Piano (CC0)',
    category: 'Dạ Khúc & Lễ Đường (MP3)',
    duration: '05:05',
    mood: 'Êm ái · Tự nhiên',
    formatBadge: 'Real MP3',
    synthPreset: 3,
    audioUrl: '/audio/nocturne-op15-no1.mp3',
  },
  {
    id: 'waltz-op69-no1',
    title: 'Chopin: Valse Op. 69 No. 1 (Lời Hứa Trăm Năm)',
    artist: 'Musopen Concert Grand Piano (CC0)',
    category: 'Waltz Cổ Điển (MP3)',
    duration: '04:08',
    mood: 'Hoài niệm · Sâu lắng',
    formatBadge: 'Real MP3',
    synthPreset: 6,
    audioUrl: '/audio/waltz-op69-no1.mp3',
  },
  {
    id: 'waltz-op70-no1',
    title: 'Chopin: Waltz Op. 70 No. 1 (Xuân Hỷ Thanh Tân)',
    artist: 'Musopen Concert Grand Piano (CC0)',
    category: 'Waltz Cổ Điển (MP3)',
    duration: '01:40',
    mood: 'Hân hoan · Thanh lịch',
    formatBadge: 'Real MP3',
    synthPreset: 2,
    audioUrl: '/audio/waltz-op70-no1.mp3',
  },
  {
    id: 'prelude-op28-no15',
    title: 'Chopin: Raindrop Prelude Op. 28 No. 15 (Mưa Hoa Nhẹ Rơi)',
    artist: 'Musopen Concert Grand Piano (CC0)',
    category: 'Tối Giản & Sâu Lắng',
    duration: '04:55',
    mood: 'Ánh nến · Trầm lắng',
    formatBadge: 'Real MP3',
    synthPreset: 8,
    audioUrl: '/audio/prelude-op28-no15.mp3',
  },
  {
    id: 'valse-romantic',
    title: 'Valse Lãng Mạn (Classic Grand Piano)',
    artist: 'Musopen Archive (CC0)',
    category: 'Dạ Khúc & Lễ Đường (MP3)',
    duration: '02:10',
    mood: 'Nhẹ nhàng · Cổ điển',
    formatBadge: 'Real MP3',
    synthPreset: 5,
    audioUrl: '/audio/valse-romantic.mp3',
  },
];

const LEGACY_TRACK_ALIAS = {
  'thien-duong-voi-nguoi-thuong': 'nocturne-op9-no2',
  'moonlight-waltz': 'waltz-op64-no2',
  '50-nam-ve-sau': 'yt-50-nam-ve-sau-remix',
  'ngay-dau-tien': 'yt-ngay-dau-tien-remix',
  'cuoi-hong-chot-nha': 'yt-dam-cuoi-tren-duong-que-drill',
  'beautiful-in-white': 'yt-beautiful-in-white-trap',
  'a-thousand-promises': 'yt-hon-ca-yeu-remix',
  'sakura-promise': 'satie-gymnopedie-1',
  'candlelight-nocturne': 'waltz-op64-no2',
  'ordinary-morning': 'satie-gymnopedie-1',
};

export const getMusicPlaylistPreset = (ids = []) => {
  const seen = new Set();
  const selected = [];
  ids.forEach((rawId) => {
    const resolved = LEGACY_TRACK_ALIAS[rawId] || rawId;
    const found = WEDDING_MUSIC_LIBRARY.find((t) => t.id === resolved);
    if (found && !seen.has(found.id)) {
      seen.add(found.id);
      selected.push(found);
    }
  });
  return selected.length > 0 ? selected : WEDDING_MUSIC_LIBRARY.slice(0, 4);
};
