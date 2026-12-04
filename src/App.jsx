import React, { useEffect } from 'react';
import { WeddingProvider, useWedding } from './context/WeddingContext';
import WeddingCanvas from './components/three/WeddingCanvas';
import OpeningOverlay from './components/ui/OpeningOverlay';
import FloatingNavRail from './components/ui/FloatingNavRail';
import MusicPlayerWidget from './components/ui/MusicPlayerWidget';
import HeroSection from './components/ui/HeroSection';
import LaceStationerySection from './components/ui/LaceStationerySection';
import CalendarWidgetSection from './components/ui/CalendarWidgetSection';
import DetailsScheduleSection from './components/ui/DetailsScheduleSection';
import StoryTimelineSection from './components/ui/StoryTimelineSection';
import GallerySection from './components/ui/GallerySection';
import LocationSection from './components/ui/LocationSection';
import { GiftAndVietQRSection, VirtualGiftModal } from './components/ui/GiftAndVietQRSection';
import { RsvpInlineSection, RsvpModal } from './components/ui/RsvpModalAndSection';
import GuestWishesSection from './components/ui/GuestWishesSection';
import ThankYouSection from './components/ui/ThankYouSection';
import GuestBottomInteractionBar from './components/ui/GuestBottomInteractionBar';
import DualViewportPreviewShell from './components/ui/DualViewportPreviewShell';
import AdminPortal from './components/admin/AdminPortal';
import AdminLoginGate from './components/admin/AdminLoginGate';
import LandingHome from './components/platform/LandingHome';
import TemplatesCatalogPage from './components/platform/TemplatesCatalogPage';
import MusicLibraryPage from './components/platform/MusicLibraryPage';
import PricingPage from './components/platform/PricingPage';
import QuickCreatorModal from './components/platform/QuickCreatorModal';

function WeddingExperienceShell() {
  const {
    routePage,
    isTemplatePreview,
    desktopViewportMode,
    wedding,
    theme,
    scenePhase,
    setScrollProgress,
    setActiveSection,
    reducedMotion,
    setFireworksActive,
    adminAuthed,
    loginAdminSuccess,
    exitAdminView,
  } = useWedding();

  useEffect(() => {
    if (routePage !== 'invite' || scenePhase !== 'world') return;

    const sectionIds = [
      'hero',
      'invitation-card',
      'calendar-section',
      'details',
      'story',
      'gallery',
      'location',
      'gift-box',
      'rsvp',
      'wishes',
      'thankyou',
    ];

    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      setScrollProgress(ratio);

      if (ratio > 0.9) {
        setFireworksActive(true);
      } else {
        setFireworksActive(false);
      }

      let current = 'hero';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= window.innerHeight * 0.42) {
            current = id;
          }
        }
      }
      setActiveSection(current);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [routePage, scenePhase, setScrollProgress, setActiveSection, setFireworksActive]);

  // 1. Protected /admin CMS Route
  if (routePage === 'admin') {
    return adminAuthed ? (
      <AdminPortal />
    ) : (
      <AdminLoginGate onSuccess={loginAdminSuccess} onBackToInvite={exitAdminView} />
    );
  }

  // 2. Commercial Platform Pages (Landing / Templates / Music Library / Pricing)
  if (routePage === 'home' || routePage === 'templates' || routePage === 'music' || routePage === 'pricing') {
    return (
      <>
        {routePage === 'home' && <LandingHome />}
        {routePage === 'templates' && <TemplatesCatalogPage />}
        {routePage === 'music' && <MusicLibraryPage />}
        {routePage === 'pricing' && <PricingPage />}
        <QuickCreatorModal />
      </>
    );
  }

  // 3. Invitation Experience (/invite/:slug or ?invite=:slug)
  const vis = wedding.visibleSections || {};
  const isPhonePreviewFrame = isTemplatePreview && desktopViewportMode === 'mobile-frame';
  const conceptClass = `concept-${theme?.layoutVariant || 'cinematic-3d'}`;

  return (
    <DualViewportPreviewShell>
      <div className={`${reducedMotion ? 'reduced-motion ' : ''}${conceptClass}`} style={{ position: 'relative', minHeight: '100vh' }}>
        <WeddingCanvas />
        <OpeningOverlay />
        <MusicPlayerWidget />
        {!isPhonePreviewFrame && <FloatingNavRail />}

        {scenePhase === 'world' && (
          <main
            style={{
              position: 'relative',
              zIndex: 10,
              paddingLeft: isPhonePreviewFrame ? 0 : 'clamp(0px, 5vw, 76px)',
              animation: reducedMotion ? 'none' : 'fadeInWorld 1.2s cubic-bezier(0.22, 1, 0.36, 1) forwards',
            }}
          >
            <HeroSection />
            <LaceStationerySection />
            {vis.calendar !== false && <CalendarWidgetSection />}
            {vis.details !== false && <DetailsScheduleSection />}
            {vis.story !== false && <StoryTimelineSection />}
            {vis.gallery !== false && <GallerySection />}
            {vis.location !== false && <LocationSection />}
            {vis.giftBox !== false && <GiftAndVietQRSection />}
            <RsvpInlineSection />
            {vis.wishes !== false && <GuestWishesSection />}
            <ThankYouSection />
          </main>
        )}

        <GuestBottomInteractionBar />
        <RsvpModal />
        <VirtualGiftModal />
        <QuickCreatorModal />

        <style>{`
          @keyframes fadeInWorld {
            from { opacity: 0; transform: translateY(18px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @media (max-width: 1024px) {
            main { padding-left: 0 !important; }
          }
        `}</style>
      </div>
    </DualViewportPreviewShell>
  );
}

export default function App() {
  return (
    <WeddingProvider>
      <WeddingExperienceShell />
    </WeddingProvider>
  );
}
