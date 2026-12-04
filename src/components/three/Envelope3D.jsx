import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import gsap from 'gsap';
import {
  createInvitationCardTexture,
  createSoftParticleTexture,
} from '../../utils/proceduralTextures';
import { createCottonRagMaps, createWaxSealMaps } from '../../utils/normalMapGenerator';
import { buildSculpted3DRoseGeometry, buildSculpted3DLeafGeometry } from '../../utils/sculptedBotanicals';

export default function Envelope3D({ wedding, theme, scenePhase, onOpenClick, reducedMotion }) {
  const rootRef = useRef();
  const flapRef = useRef();
  const cardRef = useRef();
  const ribbonRef = useRef();
  const sealWholeRef = useRef();
  const sealLeftRef = useRef();
  const sealRightRef = useRef();
  const cornerFloraRef = useRef();
  const innerLightRef = useRef();
  const sparkleBurstRef = useRef();
  const hoveredRef = useRef(false);

  const isDarkEnv = theme.mode === 'dark-luxury';

  const paperMaps = useMemo(
    () => createCottonRagMaps(theme.scene3d.envelopeColor, isDarkEnv),
    [theme.scene3d.envelopeColor, isDarkEnv]
  );

  const waxMaps = useMemo(
    () =>
      createWaxSealMaps(
        wedding.couple.initials || 'M & B',
        theme.scene3d.sealColor,
        theme.scene3d.sealAccent
      ),
    [wedding.couple.initials, theme.scene3d.sealColor, theme.scene3d.sealAccent]
  );

  const cardTexture = useMemo(() => createInvitationCardTexture(wedding, theme), [wedding, theme]);
  const sparkTex = useMemo(() => createSoftParticleTexture(), []);

  // True 3D Sculpted Fibonacci Roses & Leaves for luxury stationery flat-lay framing
  const roseGeo = useMemo(() => buildSculpted3DRoseGeometry(), []);
  const leafGeo = useMemo(() => buildSculpted3DLeafGeometry(), []);

  const pocketShadowTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, 'rgba(30, 16, 14, 0.36)');
    g.addColorStop(0.28, 'rgba(30, 16, 14, 0.06)');
    g.addColorStop(1, 'rgba(30, 16, 14, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
    return new THREE.CanvasTexture(c);
  }, []);

  const backGeo = useMemo(() => {
    const w = 3.36;
    const h = 2.24;
    const r = 0.04;
    const s = new THREE.Shape();
    s.moveTo(-w / 2 + r, -h / 2);
    s.lineTo(w / 2 - r, -h / 2);
    s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    s.lineTo(w / 2, h / 2 - r);
    s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    s.lineTo(-w / 2 + r, h / 2);
    s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    s.lineTo(-w / 2, -h / 2 + r);
    s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);

    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.012,
      bevelSegments: 4,
    });
    g.center();
    return g;
  }, []);

  const { leftFoldGeo, rightFoldGeo, bottomFoldGeo, topFlapGeo } = useMemo(() => {
    const makeFlap = (pts) => {
      const s = new THREE.Shape();
      s.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        if (pts[i].length === 4) {
          s.quadraticCurveTo(pts[i][0], pts[i][1], pts[i][2], pts[i][3]);
        } else {
          s.lineTo(pts[i][0], pts[i][1]);
        }
      }
      s.closePath();
      return new THREE.ExtrudeGeometry(s, {
        depth: 0.01,
        bevelEnabled: true,
        bevelThickness: 0.008,
        bevelSize: 0.008,
        bevelSegments: 3,
      });
    };

    const lf = makeFlap([
      [-1.68, -1.1],
      [-1.68, 1.1],
      [-0.1, 0.05],
      [-0.1, -0.05],
    ]);
    const rf = makeFlap([
      [1.68, -1.1],
      [0.1, -0.05],
      [0.1, 0.05],
      [1.68, 1.1],
    ]);
    const bf = makeFlap([
      [-1.66, -1.12],
      [1.66, -1.12],
      [0.24, 0.12],
      [0, 0.3, -0.24, 0.12],
    ]);
    const tf = makeFlap([
      [-1.67, 0],
      [1.67, 0],
      [0.36, -1.32],
      [0, -1.56, -0.36, -1.32],
    ]);

    return { leftFoldGeo: lf, rightFoldGeo: rf, bottomFoldGeo: bf, topFlapGeo: tf };
  }, []);

  // Wide Flowing Silk Satin Ribbon Band wrapping around the Envelope Waist
  const wideRibbonGeo = useMemo(() => {
    const bandW = 3.44;
    const bandH = 0.22;
    const geo = new THREE.PlaneGeometry(bandW, bandH, 36, 4);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      // Wrap smoothly backwards near envelope left/right edges + subtle soft fabric ripple
      const edgeT = Math.max(0, (Math.abs(x) - 1.56) / 0.16);
      const zWrap = 0.106 - edgeT * 0.14;
      const silkRipple = Math.sin(x * 5.2 + y * 12) * 0.004;
      pos.setZ(i, zWrap + silkRipple);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Softly draped silk ribbon tails tucked under the wax seal
  const ribbonTailGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(0.18, 0.92, 6, 18);
    geo.translate(0, -0.46, 0);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const t = Math.abs(y) / 0.92;
      pos.setZ(i, Math.sin(t * Math.PI * 1.3) * 0.028);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Dense Subdivided Molten Wax Disc
  const waxDiscGeo = useMemo(() => {
    const ringGeo = new THREE.RingGeometry(0.001, 0.42, 96, 28);
    const pos = ringGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const r = Math.sqrt(x * x + y * y);
      if (r > 0.25) {
        const a = Math.atan2(y, x);
        const wobble = 1 + Math.sin(a * 7 + 0.5) * 0.045 + Math.cos(a * 11) * 0.032 + Math.sin(a * 17) * 0.015;
        const factor = THREE.MathUtils.lerp(1, wobble, (r - 0.25) / 0.17);
        pos.setX(i, x * factor);
        pos.setY(i, y * factor);
      }
    }
    ringGeo.computeVertexNormals();
    return ringGeo;
  }, []);

  const { sealHalfLeft, sealHalfRight } = useMemo(() => {
    const makeHalf = (isLeft) => {
      const shape = new THREE.Shape();
      const segs = 36;
      const start = isLeft ? Math.PI * 0.5 : -Math.PI * 0.5;
      const end = isLeft ? Math.PI * 1.5 : Math.PI * 0.5;
      for (let i = 0; i <= segs; i++) {
        const a = start + (i / segs) * (end - start);
        const ripple = 1 + Math.sin(a * 7) * 0.05 + Math.cos(a * 11) * 0.03;
        const r = 0.38 * ripple;
        if (i === 0) shape.moveTo(0, Math.sin(a) * r);
        shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      shape.lineTo(0, isLeft ? 0.38 : -0.38);
      shape.closePath();

      return new THREE.ExtrudeGeometry(shape, {
        depth: 0.03,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.018,
        bevelSegments: 4,
      });
    };
    return { sealHalfLeft: makeHalf(true), sealHalfRight: makeHalf(false) };
  }, []);

  const sparkPositions = useMemo(() => {
    const count = 64;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.04 + Math.random() * 0.25;
      arr[i * 3] = Math.cos(a) * r;
      arr[i * 3 + 1] = Math.sin(a) * r;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 0.12;
    }
    return arr;
  }, []);

  useEffect(() => {
    if (!rootRef.current || !flapRef.current || !cardRef.current) return;

    if (scenePhase === 'invitation') {
      gsap.set(rootRef.current.position, { x: 0, y: 0.08, z: 0 });
      gsap.set(rootRef.current.rotation, { x: -0.09, y: 0.04, z: 0 });
      gsap.set(flapRef.current.rotation, { x: 0 });
      gsap.set(cardRef.current.position, { y: -0.04, z: 0.03 });
      if (sealWholeRef.current) {
        sealWholeRef.current.visible = true;
        gsap.set(sealWholeRef.current.scale, { x: 1, y: 1, z: 1 });
      }
      if (sealLeftRef.current && sealRightRef.current) {
        sealLeftRef.current.visible = false;
        sealRightRef.current.visible = false;
        gsap.set(sealLeftRef.current.position, { x: 0, y: -0.3, z: 0.115 });
        gsap.set(sealLeftRef.current.rotation, { z: 0, y: 0 });
        gsap.set(sealRightRef.current.position, { x: 0, y: -0.3, z: 0.115 });
        gsap.set(sealRightRef.current.rotation, { z: 0, y: 0 });
      }
      if (ribbonRef.current) {
        gsap.set(ribbonRef.current.position, { y: 0, z: 0 });
      }
      if (cornerFloraRef.current) {
        gsap.set(cornerFloraRef.current.position, { z: 0 });
      }
      if (innerLightRef.current) innerLightRef.current.intensity = 0;
      if (sparkleBurstRef.current) {
        sparkleBurstRef.current.visible = false;
        gsap.set(sparkleBurstRef.current.scale, { x: 0.2, y: 0.2, z: 0.2 });
      }
    } else if (scenePhase === 'opening') {
      const dur = reducedMotion ? 0.3 : 2.05;
      const tl = gsap.timeline();

      if (sealWholeRef.current) sealWholeRef.current.visible = false;
      if (sealLeftRef.current && sealRightRef.current) {
        sealLeftRef.current.visible = true;
        sealRightRef.current.visible = true;
      }

      if (sparkleBurstRef.current) {
        sparkleBurstRef.current.visible = true;
        gsap.to(sparkleBurstRef.current.scale, { x: 4.2, y: 4.2, z: 2.8, duration: 1.4, ease: 'power2.out' });
      }
      if (innerLightRef.current) {
        gsap.to(innerLightRef.current, { intensity: 3.4, duration: dur * 0.55, ease: 'power2.out' });
      }
      if (ribbonRef.current) {
        tl.to(ribbonRef.current.position, { y: -1.4, z: 0.25, duration: dur * 0.45, ease: 'power2.in' }, 0.05);
      }
      if (cornerFloraRef.current) {
        tl.to(cornerFloraRef.current.position, { z: 2.5, duration: dur * 0.5, ease: 'power2.in' }, 0.1);
      }

      tl.to(sealLeftRef.current.position, { x: -0.78, y: 0.12, z: 0.72, duration: dur * 0.42, ease: 'power2.out' }, 0)
        .to(sealLeftRef.current.rotation, { z: 0.72, y: -0.65, duration: dur * 0.42, ease: 'power2.out' }, 0)
        .to(sealRightRef.current.position, { x: 0.78, y: 0.08, z: 0.72, duration: dur * 0.42, ease: 'power2.out' }, 0)
        .to(sealRightRef.current.rotation, { z: -0.72, y: 0.65, duration: dur * 0.42, ease: 'power2.out' }, 0)
        .to(flapRef.current.rotation, { x: -2.42, duration: dur * 0.56, ease: 'power3.inOut' }, dur * 0.1)
        .to(cardRef.current.position, { y: 1.18, z: 0.14, duration: dur * 0.62, ease: 'power3.out' }, dur * 0.24)
        .to(rootRef.current.position, { y: -1.65, z: 1.35, duration: dur * 0.54, ease: 'power2.in' }, dur * 0.52);
    }
  }, [scenePhase, reducedMotion]);

  useFrame((state) => {
    if (!rootRef.current || scenePhase === 'world') return;
    if (scenePhase === 'invitation') {
      const t = state.clock.elapsedTime;
      const targetRotY = 0.04 + state.pointer.x * (reducedMotion ? 0.04 : 0.18);
      const targetRotX = -0.09 - state.pointer.y * (reducedMotion ? 0.02 : 0.09) + (hoveredRef.current ? -0.04 : 0);
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, 0.055);
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetRotX, 0.055);
      rootRef.current.position.y = 0.08 + Math.sin(t * 1.0) * (reducedMotion ? 0.008 : 0.04);
    }
  });

  if (scenePhase === 'world') return null;

  return (
    <group>
      {/* Editorial Corner 3D Sculpted Roses & Eucalyptus Sprigs */}
      <group ref={cornerFloraRef}>
        <group position={[-2.2, 0.92, -0.55]} rotation={[0.45, 0.35, -0.25]} scale={2.1}>
          <mesh geometry={roseGeo} castShadow>
            <meshPhysicalMaterial vertexColors color={theme.scene3d.treeBlossomColor} roughness={0.62} sheen={0.5} side={THREE.DoubleSide} />
          </mesh>
          <mesh geometry={leafGeo} position={[0.05, -0.02, -0.05]} rotation={[0.5, 0.2, -0.8]}>
            <meshPhysicalMaterial vertexColors roughness={0.48} side={THREE.DoubleSide} />
          </mesh>
          <mesh geometry={leafGeo} position={[-0.04, -0.01, -0.05]} rotation={[0.3, -0.2, 1.0]}>
            <meshPhysicalMaterial vertexColors roughness={0.48} side={THREE.DoubleSide} />
          </mesh>
        </group>

        <group position={[2.25, -0.78, -0.45]} rotation={[0.5, -0.4, 0.35]} scale={2.25}>
          <mesh geometry={roseGeo} castShadow>
            <meshPhysicalMaterial vertexColors color={theme.scene3d.treeBlossomSecondary} roughness={0.62} sheen={0.5} side={THREE.DoubleSide} />
          </mesh>
          <mesh geometry={leafGeo} position={[0.02, -0.03, -0.05]} rotation={[0.4, 0.3, -1.1]}>
            <meshPhysicalMaterial vertexColors roughness={0.48} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </group>

      <group
        ref={rootRef}
        position={[0, 0.08, 0]}
        onPointerOver={() => {
          hoveredRef.current = true;
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          hoveredRef.current = false;
          document.body.style.cursor = 'auto';
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (scenePhase === 'invitation' && onOpenClick) onOpenClick();
        }}
      >
        {/* Cotton Rag Paper Back Plate */}
        <mesh geometry={backGeo} castShadow receiveShadow>
          <meshPhysicalMaterial
            map={paperMaps.map}
            normalMap={paperMaps.normalMap}
            normalScale={[0.42, 0.42]}
            roughness={0.86}
            sheen={0.55}
            sheenRoughness={0.75}
            sheenColor={theme.scene3d.envelopeInner}
          />
        </mesh>

        {/* Brushed Champagne Gold Foil Inner Liner */}
        <mesh position={[0, 0.02, 0.03]}>
          <planeGeometry args={[3.22, 2.08]} />
          <meshPhysicalMaterial color={theme.scene3d.envelopeInner} metalness={0.82} roughness={0.28} clearcoat={0.25} />
        </mesh>

        <pointLight ref={innerLightRef} position={[0, 0.5, 0.4]} color={theme.scene3d.lanternGlow} intensity={0} distance={8} />

        {/* Rising Inner Vellum Card */}
        <group ref={cardRef} position={[0, -0.04, 0.03]}>
          <mesh castShadow>
            <boxGeometry args={[2.98, 1.98, 0.022]} />
            <meshPhysicalMaterial map={cardTexture} normalMap={paperMaps.normalMap} normalScale={[0.2, 0.2]} roughness={0.72} sheen={0.35} />
          </mesh>
        </group>

        {/* Folded Cotton Flaps */}
        <mesh geometry={leftFoldGeo} position={[0, 0, 0.056]} receiveShadow>
          <meshPhysicalMaterial map={paperMaps.map} normalMap={paperMaps.normalMap} normalScale={[0.38, 0.38]} roughness={0.88} sheen={0.45} />
        </mesh>
        <mesh geometry={rightFoldGeo} position={[0, 0, 0.058]} receiveShadow>
          <meshPhysicalMaterial map={paperMaps.map} normalMap={paperMaps.normalMap} normalScale={[0.38, 0.38]} roughness={0.88} sheen={0.45} />
        </mesh>
        <mesh geometry={bottomFoldGeo} position={[0, 0, 0.074]} receiveShadow>
          <meshPhysicalMaterial map={paperMaps.map} normalMap={paperMaps.normalMap} normalScale={[0.4, 0.4]} roughness={0.85} sheen={0.48} />
        </mesh>

        {/* Pocket AO Shadow */}
        <mesh position={[0, -0.1, 0.087]}>
          <planeGeometry args={[3.2, 1.8]} />
          <meshBasicMaterial map={pocketShadowTex} transparent opacity={0.38} depthWrite={false} />
        </mesh>

        {/* Top Hinged Flap */}
        <group ref={flapRef} position={[0, 1.1, 0.095]}>
          <mesh geometry={topFlapGeo} receiveShadow castShadow>
            <meshPhysicalMaterial map={paperMaps.map} normalMap={paperMaps.normalMap} normalScale={[0.4, 0.4]} roughness={0.84} sheen={0.5} />
          </mesh>
        </group>

        {/* Wide Satin Silk Chiffon Sash & Draped Tails under the Wax Seal */}
        <group ref={ribbonRef}>
          <mesh geometry={wideRibbonGeo} position={[0, -0.3, 0.008]} receiveShadow>
            <meshPhysicalMaterial
              color={theme.scene3d.envelopeInner}
              roughness={0.38}
              metalness={0.05}
              sheen={1.0}
              sheenRoughness={0.28}
              sheenColor="#ffffff"
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh geometry={ribbonTailGeo} position={[-0.08, -0.32, 0.112]} rotation={[0, 0, -0.22]}>
            <meshPhysicalMaterial
              color={theme.scene3d.envelopeInner}
              roughness={0.4}
              sheen={1.0}
              sheenRoughness={0.3}
              sheenColor="#ffffff"
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh geometry={ribbonTailGeo} position={[0.09, -0.32, 0.114]} rotation={[0, 0, 0.25]}>
            <meshPhysicalMaterial
              color={theme.scene3d.envelopeInner}
              roughness={0.4}
              sheen={1.0}
              sheenRoughness={0.3}
              sheenColor="#ffffff"
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>

        {/* Sculpted Normal-Mapped Molten Wax Seal */}
        <mesh ref={sealWholeRef} geometry={waxDiscGeo} position={[0, -0.3, 0.126]} castShadow receiveShadow>
          <meshPhysicalMaterial
            map={waxMaps.map}
            normalMap={waxMaps.normalMap}
            normalScale={[1.6, 1.6]}
            roughnessMap={waxMaps.roughnessMap}
            roughness={0.34}
            metalness={0.08}
            displacementMap={waxMaps.displacementMap}
            displacementScale={0.045}
            clearcoat={0.78}
            clearcoatRoughness={0.18}
            sheen={0.25}
          />
        </mesh>

        {/* Split Fracture Halves */}
        <group ref={sealLeftRef} position={[0, -0.3, 0.126]} visible={false}>
          <mesh geometry={sealHalfLeft} castShadow>
            <meshPhysicalMaterial color={theme.scene3d.sealColor} roughness={0.28} clearcoat={0.85} clearcoatRoughness={0.16} />
          </mesh>
        </group>
        <group ref={sealRightRef} position={[0, -0.3, 0.126]} visible={false}>
          <mesh geometry={sealHalfRight} castShadow>
            <meshPhysicalMaterial color={theme.scene3d.sealColor} roughness={0.28} clearcoat={0.85} clearcoatRoughness={0.16} />
          </mesh>
        </group>

        <points ref={sparkleBurstRef} position={[0, -0.25, 0.35]} visible={false}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" count={sparkPositions.length / 3} array={sparkPositions} itemSize={3} />
          </bufferGeometry>
          <pointsMaterial map={sparkTex} color={theme.scene3d.archGold} size={0.2} transparent opacity={0.9} depthWrite={false} blending={THREE.AdditiveBlending} />
        </points>
      </group>
    </group>
  );
}
