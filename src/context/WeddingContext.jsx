import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { THEMES } from '../config/themes';
import { DEFAULT_WEDDINGS, getActiveWeddingSlug } from '../config/weddings';
import { WEDDING_MUSIC_LIBRARY } from '../config/musicLibrary';
import { audioEngine } from '../utils/audioEngine';
import {
  DEFAULT_ACCOUNT_ID,
  getActiveAccountId,
  setActiveAccountId,
  loadKnownAccounts,
  upsertKnownAccount,
  getGuestNameFromUrl,
  loadAllWeddingsRegistry,
  loadAccountWeddings,
  idbGetWeddingBySlug,
  idbSaveWedding,
  idbDeleteWedding,
  loadCustomMusicTracks,
  saveCustomMusicTrack,
  deleteCustomMusicTrack,
  loadLocalRsvps,
  saveRsvp,
  persistRsvpsList,
  loadWishes,
  saveWish,
  persistWishesList,
  decodeWeddingShareHash,
  isAdminAuthenticated,
  setAdminAuthenticated,
  loadSentEmails,
} from '../utils/storage';
import { sendRsvpConfirmationEmail } from '../utils/emailService';

const WeddingContext = createContext(null);

function applyStudioShareToWedding(fallbackWedding, shared) {
  if (!shared) return fallbackWedding;
  const tplBase =
    (shared.bs && DEFAULT_WEDDINGS[shared.bs]) ||
    Object.values(DEFAULT_WEDDINGS).find((w) => w.themeId === shared.t) ||
    fallbackWedding ||
    DEFAULT_WEDDINGS['minh-anh-quoc-bao'];
  const merged = structuredClone(tplBase);
  if (shared.s) merged.slug = shared.s;
  merged.themeId = shared.t || merged.themeId;
  merged.couple = {
    ...merged.couple,
    bride: shared.b || merged.couple.bride,
    groom: shared.g || merged.couple.groom,
    brideFull: shared.bf || shared.b || merged.couple.brideFull,
    groomFull: shared.gf || shared.g || merged.couple.groomFull,
    initials: shared.i || merged.couple.initials,
    brideParents: shared.bp || merged.couple.brideParents,
    groomParents: shared.gp || merged.couple.groomParents,
    brideTitle: shared.bt !== undefined ? shared.bt : merged.couple.brideTitle,
    groomTitle: shared.gt !== undefined ? shared.gt : merged.couple.groomTitle,
    showFamilyOrder: shared.sf === true,
    quote: shared.q || merged.couple.quote,
  };
  merged.date = {
    ...merged.date,
    iso: shared.d || merged.date.iso,
    display: shared.dd || merged.date.display,
    lunarDate: shared.dl || merged.date.lunarDate,
    dayOfWeek: shared.dw || merged.date.dayOfWeek,
    receptionTime: shared.rt || merged.date.receptionTime,
    ceremonyTime: shared.ct || merged.date.ceremonyTime,
  };
  merged.venue = {
    ...merged.venue,
    receptionName: shared.rn || merged.venue.receptionName,
    receptionAddress: shared.ra || merged.venue.receptionAddress,
    ceremonyName: shared.cn || merged.venue.ceremonyName,
    ceremonyAddress: shared.ca || merged.venue.ceremonyAddress,
    lat: shared.lat || merged.venue.lat,
    lng: shared.lng || merged.venue.lng,
  };
  if (shared.hp) {
    merged.heroPhoto = shared.hp;
    merged.gallery = [shared.hp, ...(merged.gallery || []).filter((u) => u !== shared.hp)];
  }
  if (shared.m && shared.m.t) {
    merged.music = [
      {
        id: 'shared-custom-track',
        title: shared.m.t,
        artist: shared.m.a || 'Nhạc cưới riêng',
        youtubeId: shared.m.y || undefined,
        synthPreset: shared.m.p || 'piano',
        audioUrl: shared.m.u || undefined,
      },
      ...(merged.music || []),
    ];
  }
  return merged;
}

function resolveInitialRoute() {
  if (typeof window === 'undefined') return { page: 'home', preview: false };
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(window.location.search);

  if (path === '/admin' || params.get('admin') === '1') {
    return { page: 'admin', preview: false };
  }
  if (params.get('invite') || params.get('studio') || path.startsWith('/invite/')) {
    return { page: 'invite', preview: params.get('preview') === '1' };
  }
  if (path === '/templates') return { page: 'templates', preview: false };
  if (path === '/music') return { page: 'music', preview: false };
  if (path === '/pricing') return { page: 'pricing', preview: false };
  return { page: 'home', preview: false };
}

export function WeddingProvider({ children }) {
  const initialRoute = useMemo(() => resolveInitialRoute(), []);
  const [routePage, setRoutePage] = useState(initialRoute.page); // 'home' | 'templates' | 'pricing' | 'invite' | 'admin'
  const [isTemplatePreview, setIsTemplatePreview] = useState(initialRoute.preview);
  const [guestName, setGuestName] = useState(() => getGuestNameFromUrl());

  const [accountId, setAccountIdState] = useState(() => getActiveAccountId());
  const [accounts, setAccounts] = useState(() => loadKnownAccounts());
  const [myWeddings, setMyWeddings] = useState([]);
  const [workspaceOpen, setWorkspaceOpen] = useState(false);

  const [slug, setSlug] = useState(() => getActiveWeddingSlug());
  const [registry, setRegistry] = useState(() => structuredClone(DEFAULT_WEDDINGS));
  const [adminAuthed, setAdminAuthed] = useState(() => isAdminAuthenticated());

  // Platform Light/Dark mode for Landing/Catalog/Pricing (like ZenLove Sun/Moon toggle)
  const [platformTheme, setPlatformTheme] = useState('light'); // 'light' | 'dark'

  const [wedding, setWedding] = useState(() => {
    const base = DEFAULT_WEDDINGS[getActiveWeddingSlug()] || DEFAULT_WEDDINGS['minh-anh-quoc-bao'];
    const shared = decodeWeddingShareHash();
    return applyStudioShareToWedding(structuredClone(base), shared);
  });

  useEffect(() => {
    const onPop = async () => {
      const next = resolveInitialRoute();
      setRoutePage(next.page);
      setIsTemplatePreview(next.preview);
      setGuestName(getGuestNameFromUrl());
      if (next.page === 'invite') {
        const s = getActiveWeddingSlug();
        setSlug(s);
        const shared = decodeWeddingShareHash();
        if (shared) {
          setWedding(applyStudioShareToWedding(registry[s] || DEFAULT_WEDDINGS['minh-anh-quoc-bao'], shared));
        } else if (registry[s]) {
          setWedding(registry[s]);
        } else {
          const direct = await idbGetWeddingBySlug(s);
          if (direct) setWedding(direct);
        }
        audioEngine.pause();
        setIsPlaying(false);
        setTrackIndex(0);
        setAutoScrolling(false);
        setScenePhase('invitation');
      } else {
        audioEngine.pause();
        setIsPlaying(false);
        setAutoScrolling(false);
        setScenePhase('invitation');
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [registry]);

  useEffect(() => {
    let active = true;
    (async () => {
      const [all, mine, tracks] = await Promise.all([
        loadAllWeddingsRegistry(accountId),
        loadAccountWeddings(accountId),
        loadCustomMusicTracks(accountId),
      ]);
      if (!active) return;
      setRegistry(all);
      setMyWeddings(mine);
      setCustomMusicTracks(tracks);

      const shared = decodeWeddingShareHash();
      if (shared) {
        setWedding(applyStudioShareToWedding(all[slug] || DEFAULT_WEDDINGS['minh-anh-quoc-bao'], shared));
        return;
      }
      if (all[slug]) {
        setWedding(all[slug]);
      } else {
        const direct = await idbGetWeddingBySlug(slug);
        if (active && direct) setWedding(direct);
      }
    })();
    return () => {
      active = false;
    };
  }, [accountId, slug]);

  const navigateTo = useCallback(
    (page, options = {}) => {
      setRoutePage(page);
      window.scrollTo({ top: 0, behavior: 'instant' });

      if (page !== 'invite') {
        audioEngine.pause();
        setIsPlaying(false);
        setAutoScrolling(false);
        setScenePhase('invitation');
      }

      if (page === 'home') {
        setIsTemplatePreview(false);
        setGuestName('');
        window.history.pushState({}, '', '/');
      } else if (page === 'templates') {
        setIsTemplatePreview(false);
        setGuestName('');
        window.history.pushState({}, '', '/templates');
      } else if (page === 'music') {
        setIsTemplatePreview(false);
        setGuestName('');
        window.history.pushState({}, '', '/music');
      } else if (page === 'pricing') {
        setIsTemplatePreview(false);
        setGuestName('');
        window.history.pushState({}, '', '/pricing');
      } else if (page === 'admin') {
        setIsTemplatePreview(false);
        setGuestName('');
        window.history.pushState({}, '', '/admin');
      } else if (page === 'invite') {
        const targetSlug = options.slug || slug;
        const previewFlag = Boolean(options.preview);
        const nextGuest = options.guestName !== undefined ? String(options.guestName || '').trim() : '';
        setIsTemplatePreview(previewFlag);
        setGuestName(nextGuest);
        setScenePhase(options.skipEnvelope ? 'world' : 'invitation');
        if (targetSlug !== slug) {
          audioEngine.pause();
          setIsPlaying(false);
          setTrackIndex(0);
          setAutoScrolling(false);
        }
        const activeObj = options.weddingData || registry[targetSlug];
        if (activeObj) {
          setSlug(targetSlug);
          setWedding(activeObj);
          setRsvps(loadLocalRsvps(targetSlug));
          setWishes(loadWishes(targetSlug, activeObj.initialWishes || []));
          setSentEmails(loadSentEmails(targetSlug));
        }
        const q = new URLSearchParams();
        if (previewFlag) q.set('preview', '1');
        if (nextGuest) q.set('to', nextGuest);
        const qs = q.toString();
        window.history.pushState({}, '', `/invite/${targetSlug}${qs ? `?${qs}` : ''}`);
      }
    },
    [slug, registry]
  );

  // Invitation internal experience states
  const [scenePhase, setScenePhase] = useState('invitation');
  const [activeSection, setActiveSection] = useState('hero');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [desktopViewportMode, setDesktopViewportMode] = useState('cinematic-wide'); // 'cinematic-wide' | 'mobile-frame'
  const [autoScrolling, setAutoScrolling] = useState(false);

  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false;
  });

  const [webglAvailable] = useState(() => {
    if (typeof document === 'undefined') return true;
    try {
      const canvas = document.createElement('canvas');
      return Boolean(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')));
    } catch {
      return false;
    }
  });

  const [isPlaying, setIsPlaying] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [volume, setVolumeState] = useState(0.55);

  const [heartBurstId, setHeartBurstId] = useState(0);
  const [fireworksActive, setFireworksActive] = useState(false);
  const [rsvpOpen, setRsvpOpen] = useState(false);
  const [giftModalOpen, setGiftModalOpen] = useState(false);
  const [creatorModalOpen, setCreatorModalOpen] = useState(false);
  const [creatorTemplateSlug, setCreatorTemplateSlug] = useState('minh-anh-quoc-bao');
  const [creatorInitialTrack, setCreatorInitialTrack] = useState(null);
  const [customMusicTracks, setCustomMusicTracks] = useState([]);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const allMusicTracks = useMemo(
    () => [...customMusicTracks, ...WEDDING_MUSIC_LIBRARY],
    [customMusicTracks]
  );

  const addCustomMusicTrack = useCallback(
    async (track) => {
      const saved = await saveCustomMusicTrack(track, accountId);
      setCustomMusicTracks((prev) => [saved, ...prev.filter((t) => t.id !== saved.id)]);
      return saved;
    },
    [accountId]
  );

  const removeCustomMusicTrack = useCallback(async (id) => {
    await deleteCustomMusicTrack(id);
    setCustomMusicTracks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const [rsvps, setRsvps] = useState(() => loadLocalRsvps(slug));
  const [wishes, setWishes] = useState(() => loadWishes(slug, wedding.initialWishes));
  const [sentEmails, setSentEmails] = useState(() => loadSentEmails(slug));
  const [latestEmailReceipt, setLatestEmailReceipt] = useState(null);
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(() => wedding.stats?.likes || 146);

  useEffect(() => {
    setLikesCount(wedding.stats?.likes || 146);
    setLiked(false);
  }, [wedding.slug, wedding.stats?.likes]);

  useEffect(() => {
    audioEngine.setTracks(wedding.music || []);
  }, [wedding.music]);

  const baseTheme = useMemo(() => THEMES[wedding.themeId] || THEMES['eternal-bloom'], [wedding.themeId]);

  const theme = useMemo(() => {
    const cc = wedding.customColors || {};
    return {
      ...baseTheme,
      cssVars: {
        ...baseTheme.cssVars,
        ...(cc.accentGold ? { '--accent-gold': cc.accentGold, '--accent-gold-bright': cc.accentGold } : {}),
        ...(cc.accentBlush ? { '--accent-blush': cc.accentBlush } : {}),
      },
      scene3d: {
        ...baseTheme.scene3d,
        ...(cc.sealColor ? { sealColor: cc.sealColor } : {}),
        ...(cc.envelopeColor ? { envelopeColor: cc.envelopeColor } : {}),
        ...(cc.accentGold ? { archGold: cc.accentGold } : {}),
      },
    };
  }, [baseTheme, wedding.customColors]);

  useEffect(() => {
    if (routePage === 'invite') {
      const root = document.documentElement;
      Object.entries(theme.cssVars).forEach(([k, v]) => {
        root.style.setProperty(k, v);
      });
    } else {
      audioEngine.pause();
      setIsPlaying(false);
      setAutoScrolling(false);
    }
  }, [theme, routePage]);

  useEffect(() => {
    return () => audioEngine.pause();
  }, []);

  const openInvitation = useCallback(() => {
    if (scenePhase !== 'invitation') return;
    setScenePhase('opening');
    audioEngine.playWaxBreakSfx();
    audioEngine.start(trackIndex, wedding.music);
    setIsPlaying(true);

    const delay = reducedMotion ? 450 : 2150;
    setTimeout(() => {
      setScenePhase('world');
    }, delay);
  }, [scenePhase, trackIndex, wedding.music, reducedMotion]);

  const replayOpening = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setFireworksActive(false);
    setAutoScrolling(false);
    setScenePhase('invitation');
  }, []);

  const toggleMusic = useCallback(() => {
    if (isPlaying) {
      audioEngine.pause();
      setIsPlaying(false);
    } else {
      audioEngine.start(trackIndex, wedding.music);
      setIsPlaying(true);
    }
  }, [isPlaying, trackIndex, wedding.music]);

  const selectTrack = useCallback(
    (idx) => {
      const len = Math.max(1, wedding.music?.length || 1);
      const next = ((idx % len) + len) % len;
      setTrackIndex(next);
      audioEngine.switchTrack(next, wedding.music);
      if (!isPlaying) {
        audioEngine.start(next, wedding.music);
        setIsPlaying(true);
      }
    },
    [wedding.music, isPlaying]
  );

  const setVolume = useCallback((v) => {
    setVolumeState(v);
    audioEngine.setVolume(v);
  }, []);

  const updateWeddingConfig = useCallback((updater) => {
    setWedding((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
      setRegistry((reg) => ({ ...reg, [next.slug]: next }));
      if (next.isClientCreated || next.ownerId) {
        setMyWeddings((list) => {
          const exists = list.some((w) => w.slug === next.slug);
          return exists ? list.map((w) => (w.slug === next.slug ? next : w)) : list;
        });
      }
      idbSaveWedding(next);
      return next;
    });
  }, []);

  const setThemeId = useCallback(
    (themeId) => {
      updateWeddingConfig((prev) => ({ ...prev, themeId }));
    },
    [updateWeddingConfig]
  );

  const selectClientWedding = useCallback(
    (targetSlug) => {
      const found = registry[targetSlug] || DEFAULT_WEDDINGS[targetSlug];
      if (!found) return;
      setSlug(targetSlug);
      setWedding(found);
      setRsvps(loadLocalRsvps(targetSlug));
      setWishes(loadWishes(targetSlug, found.initialWishes || []));
      setSentEmails(loadSentEmails(targetSlug));
    },
    [registry]
  );

  const switchAccount = useCallback((accountIdOrName) => {
    const clean = String(accountIdOrName || '').trim();
    if (!clean) return DEFAULT_ACCOUNT_ID;
    const known = loadKnownAccounts();
    const matched = known.find((a) => a.id === clean || a.name.toLowerCase() === clean.toLowerCase());
    if (matched) {
      setActiveAccountId(matched.id);
      setAccountIdState(matched.id);
      setAccounts(known);
      return matched;
    }
    const { account, accounts: nextAccounts } = upsertKnownAccount(clean);
    setAccounts(nextAccounts);
    setAccountIdState(account.id);
    return account;
  }, []);

  const activeAccount = useMemo(
    () => accounts.find((a) => a.id === accountId) || accounts[0] || { id: DEFAULT_ACCOUNT_ID, name: 'Tài khoản của tôi' },
    [accounts, accountId]
  );

  const createClientWedding = useCallback(
    async ({ bride, groom, customSlug, templateSlug = 'minh-anh-quoc-bao', overrides = {} }) => {
      const cleanSlug =
        (customSlug || `${bride}-${groom}`)
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/đ/g, 'd')
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || `client-${Date.now()}`;

      const existingInDb = registry[cleanSlug] || (await idbGetWeddingBySlug(cleanSlug));
      const finalSlug =
        DEFAULT_WEDDINGS[cleanSlug] || existingInDb
          ? `${cleanSlug}-${Date.now().toString(36).slice(-4)}`
          : cleanSlug;
      const template = structuredClone(DEFAULT_WEDDINGS[templateSlug] || DEFAULT_WEDDINGS['minh-anh-quoc-bao']);
      const initials = `${(bride[0] || 'C').toUpperCase()} & ${(groom[0] || 'R').toUpperCase()}`;

      const newClient = {
        ...template,
        ...overrides,
        slug: finalSlug,
        ownerId: accountId,
        isClientCreated: true,
        baseTemplateSlug: templateSlug,
        createdAt: new Date().toISOString(),
        couple: {
          ...template.couple,
          ...(overrides.couple || {}),
          bride,
          groom,
          brideFull: overrides.couple?.brideFull || bride,
          groomFull: overrides.couple?.groomFull || groom,
          initials,
          showFamilyOrder: Boolean(overrides.couple?.showFamilyOrder),
        },
        date: {
          ...template.date,
          ...(overrides.date || {}),
        },
        venue: {
          ...template.venue,
          ...(overrides.venue || {}),
        },
        bankAccounts: {
          ...template.bankAccounts,
          ...(overrides.bankAccounts || {}),
        },
        initialWishes: [],
      };

      const saved = await idbSaveWedding(newClient);
      setRegistry((reg) => ({ ...reg, [finalSlug]: saved }));
      setMyWeddings((prev) => [saved, ...prev.filter((w) => w.slug !== finalSlug)]);
      setSlug(finalSlug);
      setWedding(saved);
      setRsvps([]);
      setWishes([]);
      setSentEmails([]);
      return saved;
    },
    [registry, accountId]
  );

  const deleteClientWedding = useCallback(
    async (targetSlug) => {
      if (Object.keys(registry).length <= 1) return;
      await idbDeleteWedding(targetSlug);
      setMyWeddings((prev) => prev.filter((w) => w.slug !== targetSlug));
      setRegistry((prev) => {
        const next = { ...prev };
        delete next[targetSlug];
        const firstSlug = Object.keys(next)[0];
        if (slug === targetSlug && firstSlug) {
          setSlug(firstSlug);
          setWedding(next[firstSlug]);
        }
        return next;
      });
    },
    [registry, slug]
  );

  const openCreatorWithTemplate = useCallback((tplSlug) => {
    setCreatorInitialTrack(null);
    setCreatorTemplateSlug(tplSlug || 'minh-anh-quoc-bao');
    setCreatorModalOpen(true);
  }, []);

  const openCreatorWithTrack = useCallback((track) => {
    setCreatorInitialTrack(track || null);
    setCreatorModalOpen(true);
  }, []);

  const exitAdminView = useCallback(() => {
    navigateTo('invite', { slug: wedding.slug, preview: false });
  }, [navigateTo, wedding.slug]);

  const logoutAdmin = useCallback(() => {
    setAdminAuthenticated(false);
    setAdminAuthed(false);
  }, []);

  const loginAdminSuccess = useCallback(() => {
    setAdminAuthenticated(true);
    setAdminAuthed(true);
  }, []);

  const submitRsvp = useCallback(
    async (entry) => {
      const updated = await saveRsvp(wedding.slug, entry);
      setRsvps(updated);
      setHeartBurstId((id) => id + 1);
      if (entry.attending === 'yes') {
        setFireworksActive(true);
        setTimeout(() => setFireworksActive(false), 6000);
      }
      const emailReceipt = await sendRsvpConfirmationEmail(wedding, entry);
      setSentEmails(loadSentEmails(wedding.slug));
      setLatestEmailReceipt(emailReceipt);
      return { updated, emailReceipt };
    },
    [wedding]
  );

  const sendTestEmailDemo = useCallback(
    async (testRecipientEmail) => {
      const receipt = await sendRsvpConfirmationEmail(wedding, {
        name: 'Khách Mời Demo',
        email: testRecipientEmail,
        attending: 'yes',
        guestsCount: 2,
        dietary: 'Không yêu cầu đặc biệt',
        message: 'Chúc hai bạn trăm năm hạnh phúc!',
      });
      setSentEmails(loadSentEmails(wedding.slug));
      return receipt;
    },
    [wedding]
  );

  const deleteRsvpEntry = useCallback(
    (id) => {
      setRsvps((prev) => {
        const updated = prev.filter((r) => r.id !== id);
        persistRsvpsList(wedding.slug, updated);
        return updated;
      });
    },
    [wedding.slug]
  );

  const submitWish = useCallback(
    async (wish) => {
      const updated = await saveWish(wedding.slug, wish, wishes);
      setWishes(updated);
      setHeartBurstId((id) => id + 1);
      audioEngine.playWishChime();
      return updated;
    },
    [wedding.slug, wishes]
  );

  const sendVirtualGift = useCallback(
    async ({ guestName, giftName, giftScore }) => {
      await submitWish({
        name: guestName || 'Khách quý',
        relation: `Gửi quà · ${giftName}`,
        message: `Đã gửi tặng món quà "${giftName}" (+${giftScore} điểm chúc phúc) tới cô dâu chú rể!`,
      });
      setFireworksActive(true);
      setTimeout(() => setFireworksActive(false), 5000);
    },
    [submitWish]
  );

  const toggleLike = useCallback(() => {
    setLiked((prev) => {
      setLikesCount((c) => (prev ? Math.max(0, c - 1) : c + 1));
      if (!prev) setHeartBurstId((id) => id + 1);
      return !prev;
    });
  }, []);

  const toggleWishApproval = useCallback(
    (id) => {
      setWishes((prev) => {
        const updated = prev.map((w) => (w.id === id ? { ...w, approved: !w.approved } : w));
        persistWishesList(wedding.slug, updated);
        return updated;
      });
    },
    [wedding.slug]
  );

  const deleteWishEntry = useCallback(
    (id) => {
      setWishes((prev) => {
        const updated = prev.filter((w) => w.id !== id);
        persistWishesList(wedding.slug, updated);
        return updated;
      });
    },
    [wedding.slug]
  );

  const triggerCelebration = useCallback(() => {
    setHeartBurstId((id) => id + 1);
    setFireworksActive(true);
    audioEngine.playWishChime();
    setTimeout(() => setFireworksActive(false), 6500);
  }, []);

  const scrollToSection = useCallback((sectionId) => {
    setActiveSection(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return (
    <WeddingContext.Provider
      value={{
        routePage,
        navigateTo,
        isTemplatePreview,
        guestName,
        setGuestName,
        accountId,
        activeAccount,
        accounts,
        switchAccount,
        myWeddings,
        workspaceOpen,
        setWorkspaceOpen,
        platformTheme,
        setPlatformTheme,
        desktopViewportMode,
        setDesktopViewportMode,
        autoScrolling,
        setAutoScrolling,
        wedding,
        registry,
        theme,
        scenePhase,
        setScenePhase,
        openInvitation,
        replayOpening,
        activeSection,
        setActiveSection,
        scrollProgress,
        setScrollProgress,
        scrollToSection,
        reducedMotion,
        setReducedMotion,
        webglAvailable,
        isPlaying,
        toggleMusic,
        trackIndex,
        selectTrack,
        volume,
        setVolume,
        setThemeId,
        updateWeddingConfig,
        selectClientWedding,
        createClientWedding,
        deleteClientWedding,
        isAdminRoute: routePage === 'admin',
        adminAuthed,
        loginAdminSuccess,
        logoutAdmin,
        exitAdminView,
        rsvps,
        submitRsvp,
        deleteRsvpEntry,
        sentEmails,
        sendTestEmailDemo,
        latestEmailReceipt,
        setLatestEmailReceipt,
        wishes,
        submitWish,
        sendVirtualGift,
        toggleWishApproval,
        deleteWishEntry,
        liked,
        likesCount,
        toggleLike,
        heartBurstId,
        fireworksActive,
        setFireworksActive,
        triggerCelebration,
        rsvpOpen,
        setRsvpOpen,
        giftModalOpen,
        setGiftModalOpen,
        creatorModalOpen,
        setCreatorModalOpen,
        creatorTemplateSlug,
        creatorInitialTrack,
        openCreatorWithTemplate,
        openCreatorWithTrack,
        customMusicTracks,
        allMusicTracks,
        addCustomMusicTrack,
        removeCustomMusicTrack,
        lightboxIndex,
        setLightboxIndex,
      }}
    >
      {children}
    </WeddingContext.Provider>
  );
}

export function useWedding() {
  const ctx = useContext(WeddingContext);
  if (!ctx) throw new Error('useWedding must be used inside WeddingProvider');
  return ctx;
}
