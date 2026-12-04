import React, { Suspense, useEffect, useState } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { useWedding } from '../../context/WeddingContext';
import CameraRig from './CameraRig';
import { PetalPhysics3D, Fireflies3D, HeartParticles3D, Fireworks3D } from './Particles3D';

class WebGLErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

// Lightweight Transparent WebGL2 Particle & Petal Overlay
// Dedicated purely to smooth floating petals, warm bokeh sparks, 3D heart bursts, and fireworks
// without clunky low-poly trees blocking the real photography & stationery craft.
export default function WeddingCanvas() {
  const {
    theme,
    scenePhase,
    scrollProgress,
    reducedMotion,
    webglAvailable,
    heartBurstId,
    fireworksActive,
  } = useWedding();

  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  if (!webglAvailable || scenePhase === 'invitation') {
    return null;
  }

  const petalCount = reducedMotion ? 12 : isMobile ? 28 : 55;
  const fireflyCount = reducedMotion ? 10 : isMobile ? 22 : 42;

  return (
    <WebGLErrorBoundary>
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 28,
          pointerEvents: 'none',
        }}
      >
        <Canvas
          dpr={isMobile ? [1, 1.25] : [1, 1.75]}
          camera={{ position: [0, 0.2, 5.2], fov: 44, near: 0.1, far: 80 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.0,
          }}
        >
          <ambientLight color="#fff6ee" intensity={0.95} />
          <directionalLight position={[4, 6, 5]} color={theme.scene3d.sunColor} intensity={1.15} />

          <Suspense fallback={null}>
            <CameraRig scenePhase={scenePhase} scrollProgress={scrollProgress} reducedMotion={reducedMotion} />

            <PetalPhysics3D
              colors={theme.scene3d.petalColors}
              count={petalCount}
              reducedMotion={reducedMotion}
            />

            <Fireflies3D
              color={theme.scene3d.fireflyColor}
              count={fireflyCount}
              reducedMotion={reducedMotion}
            />

            <HeartParticles3D burstId={heartBurstId} color={theme.scene3d.petalColors[0]} />
            <Fireworks3D active={fireworksActive} colors={theme.scene3d.fireworkColors} />
          </Suspense>
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
