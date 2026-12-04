import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import {
  skyVertexShader,
  skyFragmentShader,
  bokehVertexShader,
  bokehFragmentShader,
} from './shaders';
import { createTravertineStoneMaps } from '../../utils/normalMapGenerator';
import { createDappledGoboTexture } from '../../utils/botanicalTextures';
import {
  buildSculpted3DRoseGeometry,
  buildSculpted3DLeafGeometry,
  buildTaperedBranchGeometry,
  createBarkMaps,
} from '../../utils/sculptedBotanicals';

// 1. WebGL2 Custom FBM Atmospheric Sky Dome
function AtmosphericSkyDome({ theme }) {
  const uniforms = useMemo(
    () => ({
      uTopColor: { value: new THREE.Color(theme.scene3d.skyTop) },
      uMidColor: { value: new THREE.Color(theme.scene3d.fogColor) },
      uHorizonColor: { value: new THREE.Color(theme.scene3d.skyBottom) },
      uGlowColor: { value: new THREE.Color(theme.scene3d.sunColor) },
      uTime: { value: 0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    uniforms.uTopColor.value.set(theme.scene3d.skyTop);
    uniforms.uMidColor.value.set(theme.scene3d.fogColor);
    uniforms.uHorizonColor.value.set(theme.scene3d.skyBottom);
    uniforms.uGlowColor.value.set(theme.scene3d.sunColor);
  }, [theme, uniforms]);

  useFrame((state) => {
    uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <mesh scale={[-1, 1, 1]}>
      <sphereGeometry args={[52, 48, 32]} />
      <shaderMaterial
        side={THREE.BackSide}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={skyVertexShader}
        fragmentShader={skyFragmentShader}
      />
    </mesh>
  );
}

// 2. Soft Photographic Twilight Conservatory Horizon Backdrop (Veiled gently into evening mist)
function ConservatoryHorizonBackdrop({ theme }) {
  const { tex, alphaTex } = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const photo = loader.load('/images/venue-pavilion.jpg');
    photo.colorSpace = THREE.SRGBColorSpace;

    // Smooth radial & vertical edge-fade alpha mask so photo blends seamlessly into twilight fog
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(256, 280, 60, 256, 256, 256);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.58, '#b8b8b8');
    g.addColorStop(0.88, '#2a2a2a');
    g.addColorStop(1, '#000000');
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);

    const alpha = new THREE.CanvasTexture(c);
    return { tex: photo, alphaTex: alpha };
  }, []);

  return (
    <mesh position={[0, 2.1, -22.5]} rotation={[0, Math.PI, 0]}>
      <cylinderGeometry args={[18, 18, 10.5, 48, 1, true, -0.58, 1.16]} />
      <meshBasicMaterial
        map={tex}
        alphaMap={alphaTex}
        color={theme.mode === 'dark-luxury' ? '#bfa3aa' : '#ebd9df'}
        transparent
        opacity={0.44}
        depthWrite={false}
        side={THREE.BackSide}
      />
    </mesh>
  );
}

// 3. Restrained Soft Optical Bokeh Motes
function OpticalBokehField({ colors, count = 80, reducedMotion }) {
  const { gl } = useThree();
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: gl.getPixelRatio() },
      uSpeed: { value: reducedMotion ? 0.2 : 1.0 },
    }),
    [gl, reducedMotion]
  );

  useEffect(() => {
    uniforms.uSpeed.value = reducedMotion ? 0.2 : 1.0;
  }, [reducedMotion, uniforms]);

  const { positions, scales, phases, colorArray } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const sc = new Float32Array(count);
    const ph = new Float32Array(count);
    const cols = new Float32Array(count * 3);
    const c = new THREE.Color();

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 24;
      pos[i * 3 + 1] = Math.random() * 9 - 1.0;
      pos[i * 3 + 2] = -3 - Math.random() * 22;
      sc[i] = 0.2 + Math.random() * 0.58;
      ph[i] = Math.random() * Math.PI * 2;
      c.set(colors[i % colors.length]);
      cols[i * 3] = c.r;
      cols[i * 3 + 1] = c.g;
      cols[i * 3 + 2] = c.b;
    }
    return { positions: pos, scales: sc, phases: ph, colorArray: cols };
  }, [count, colors]);

  useFrame((state) => {
    uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-aScale" count={count} array={scales} itemSize={1} />
        <bufferAttribute attach="attributes-aPhase" count={count} array={phases} itemSize={1} />
        <bufferAttribute attach="attributes-aColor" count={count} array={colorArray} itemSize={3} />
      </bufferGeometry>
      <shaderMaterial
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={uniforms}
        vertexShader={bokehVertexShader}
        fragmentShader={bokehFragmentShader}
      />
    </points>
  );
}

// 4. Unified InstancedMesh Botanicals (220+ Sculpted 3D Roses & 540+ Curved 3D Leaves)
function InstancedGardenFlora({ theme, isMobile }) {
  const roseRef = useRef();
  const leafRef = useRef();
  const roseGeo = useMemo(() => buildSculpted3DRoseGeometry(), []);
  const leafGeo = useMemo(() => buildSculpted3DLeafGeometry(), []);

  const { roseTransforms, leafTransforms } = useMemo(() => {
    const roses = [];
    const leaves = [];

    const addCluster = (cx, cy, cz, countR, countL, spread, baseScale = 1, outwardDir = [0, 0, 1]) => {
      for (let i = 0; i < countR; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = Math.random() * spread;
        const px = cx + Math.cos(a) * r;
        const py = cy + (Math.random() - 0.5) * spread * 0.85;
        const pz = cz + Math.sin(a) * r * 0.65;
        roses.push({
          pos: [px, py, pz],
          rot: [
            0.5 + outwardDir[1] * 0.4 + (Math.random() - 0.5) * 0.8,
            Math.atan2(outwardDir[0], outwardDir[2]) + (Math.random() - 0.5) * 1.4,
            (Math.random() - 0.5) * 0.7,
          ],
          scale: baseScale * (0.85 + Math.random() * 0.65),
          colorIdx: i % 3,
        });
      }
      for (let j = 0; j < countL; j++) {
        const a = Math.random() * Math.PI * 2;
        const r = Math.random() * (spread * 1.18);
        leaves.push({
          pos: [cx + Math.cos(a) * r, cy + (Math.random() - 0.5) * spread, cz + Math.sin(a) * r * 0.7],
          rot: [
            (Math.random() - 0.5) * 1.8,
            Math.random() * Math.PI * 2,
            (Math.random() - 0.5) * 1.4,
          ],
          scale: baseScale * (0.95 + Math.random() * 0.85),
        });
      }
    };

    // A. Archway Floral Clusters along the Wrought-Iron Conservatory Arch (z = -9.2)
    const archSteps = isMobile ? 12 : 18;
    for (let i = 0; i <= archSteps; i++) {
      const t = (i / archSteps) * Math.PI;
      const ax = Math.cos(t) * 2.92;
      const ay = Math.sin(t) * 3.12 - 0.31;
      const az = -9.2;
      addCluster(ax, ay, az, isMobile ? 4 : 6, isMobile ? 9 : 14, 0.34, 1.35, [Math.cos(t), Math.sin(t), 0.7]);
    }

    // B. Tree Canopy Blossoms & Leaves (Covering both main trunk crowns and outer side branch tips)
    const canopyCenters = [
      [-4.2, 2.25, -3.3],
      [-5.1, 1.9, -3.0],
      [-5.85, 2.12, -3.15],
      [4.2, 2.25, -3.9],
      [5.1, 1.9, -3.6],
      [5.85, 2.12, -3.75],
      [-5.0, 2.4, -10.4],
      [-6.55, 2.25, -10.1],
      [5.0, 2.4, -11.0],
      [6.55, 2.25, -10.8],
    ];
    canopyCenters.forEach(([tx, ty, tz]) => {
      addCluster(tx, ty, tz, isMobile ? 6 : 11, isMobile ? 16 : 26, 1.15, 1.65, [0, -0.2, 1]);
    });

    // C. Low Rose Bushes flanking the Stone Curbs
    [-2.5, -5.2, -7.4].forEach((hz) => {
      addCluster(-2.45, -1.35, hz, isMobile ? 5 : 8, isMobile ? 12 : 20, 0.42, 1.25, [0.4, 0.4, 0.6]);
      addCluster(2.45, -1.35, hz, isMobile ? 5 : 8, isMobile ? 12 : 20, 0.42, 1.25, [-0.4, 0.4, 0.6]);
    });

    return { roseTransforms: roses, leafTransforms: leaves };
  }, [isMobile]);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    if (roseRef.current) {
      const c = new THREE.Color();
      const palette = [
        theme.scene3d.treeBlossomColor,
        theme.scene3d.treeBlossomSecondary,
        theme.scene3d.petalColors[0],
      ];
      roseTransforms.forEach((item, i) => {
        dummy.position.set(...item.pos);
        dummy.rotation.set(...item.rot);
        dummy.scale.setScalar(item.scale);
        dummy.updateMatrix();
        roseRef.current.setMatrixAt(i, dummy.matrix);
        c.set(palette[item.colorIdx]);
        roseRef.current.setColorAt(i, c);
      });
      roseRef.current.instanceMatrix.needsUpdate = true;
      if (roseRef.current.instanceColor) roseRef.current.instanceColor.needsUpdate = true;
    }

    if (leafRef.current) {
      leafTransforms.forEach((item, i) => {
        dummy.position.set(...item.pos);
        dummy.rotation.set(...item.rot);
        dummy.scale.setScalar(item.scale);
        dummy.updateMatrix();
        leafRef.current.setMatrixAt(i, dummy.matrix);
      });
      leafRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [roseTransforms, leafTransforms, theme]);

  return (
    <group>
      <instancedMesh ref={roseRef} args={[roseGeo, null, roseTransforms.length]} castShadow receiveShadow>
        <meshPhysicalMaterial
          vertexColors
          roughness={0.58}
          metalness={0.0}
          sheen={0.55}
          sheenRoughness={0.65}
          side={THREE.DoubleSide}
        />
      </instancedMesh>
      <instancedMesh ref={leafRef} args={[leafGeo, null, leafTransforms.length]} castShadow receiveShadow>
        <meshPhysicalMaterial
          vertexColors
          roughness={0.44}
          metalness={0.04}
          clearcoat={0.22}
          clearcoatRoughness={0.45}
          side={THREE.DoubleSide}
        />
      </instancedMesh>
    </group>
  );
}

// 5. Classical Limestone & Wrought-Iron Garden Arch
function ArchitecturalGardenArch({ position = [0, -1.76, -9.2], theme }) {
  const ironGeo = useMemo(() => {
    const pts = [];
    for (let i = 0; i <= 40; i++) {
      const t = (i / 40) * Math.PI;
      pts.push(new THREE.Vector3(Math.cos(t) * 2.9, Math.sin(t) * 3.1 + 1.45, 0));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.045, 10, false);
  }, []);

  const { wireGeo, bulbPositions } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.75, 1.9, 0.12),
      new THREE.Vector3(-1.4, 2.65, 0.24),
      new THREE.Vector3(0, 2.45, 0.28),
      new THREE.Vector3(1.4, 2.65, 0.24),
      new THREE.Vector3(2.75, 1.9, 0.12),
    ]);
    const wg = new THREE.TubeGeometry(curve, 32, 0.008, 6, false);
    const bulbs = [];
    for (let i = 1; i < 11; i++) {
      bulbs.push(curve.getPoint(i / 11));
    }
    return { wireGeo: wg, bulbPositions: bulbs };
  }, []);

  return (
    <group position={position}>
      {[-2.9, 2.9].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.14, 0]} receiveShadow castShadow>
            <boxGeometry args={[0.72, 0.28, 0.72]} />
            <meshStandardMaterial color="#8f837d" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.76, 0]} receiveShadow castShadow>
            <boxGeometry args={[0.52, 0.98, 0.52]} />
            <meshStandardMaterial color="#a69a93" roughness={0.82} />
          </mesh>
          <mesh position={[0, 1.33, 0]} receiveShadow castShadow>
            <boxGeometry args={[0.66, 0.16, 0.66]} />
            <meshStandardMaterial color="#8f837d" roughness={0.84} />
          </mesh>
        </group>
      ))}

      <mesh geometry={ironGeo} castShadow>
        <meshStandardMaterial color="#382d27" roughness={0.52} metalness={0.68} />
      </mesh>

      <mesh geometry={wireGeo}>
        <meshStandardMaterial color="#1a1615" roughness={0.9} />
      </mesh>
      {bulbPositions.map((pt, i) => (
        <mesh key={i} position={[pt.x, pt.y - 0.04, pt.z]}>
          <sphereGeometry args={[0.032, 10, 10]} />
          <meshStandardMaterial
            color={theme.scene3d.lanternGlow}
            emissive={theme.scene3d.lanternGlow}
            emissiveIntensity={2.1}
            roughness={0.2}
          />
        </mesh>
      ))}

      <pointLight position={[0, 2.7, 0.6]} color={theme.scene3d.lanternGlow} intensity={2.6} distance={14} />
    </group>
  );
}

// 6. Tapered Gnarled Bark Garden Trees (Real tapering geometry + normal-mapped bark)
function TaperedBarkTree({ position, scale = 1, barkMaps, flip = false }) {
  const { trunkGeo, branchGeo } = useMemo(() => {
    const dir = flip ? -1 : 1;
    const tCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -1.8, 0),
      new THREE.Vector3(0.24 * dir, -0.3, 0.06),
      new THREE.Vector3(-0.14 * dir, 1.0, -0.05),
      new THREE.Vector3(0.42 * dir, 2.25, 0.14),
    ]);
    const bCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.08 * dir, 0.72, 0),
      new THREE.Vector3(-0.78 * dir, 1.55, 0.32),
      new THREE.Vector3(-1.25 * dir, 2.05, 0.38),
    ]);
    return {
      trunkGeo: buildTaperedBranchGeometry(tCurve, 0.21, 0.045, 10, 22),
      branchGeo: buildTaperedBranchGeometry(bCurve, 0.095, 0.025, 8, 14),
    };
  }, [flip]);

  return (
    <group position={position} scale={scale}>
      <mesh geometry={trunkGeo} castShadow receiveShadow>
        <meshStandardMaterial map={barkMaps.map} normalMap={barkMaps.normalMap} normalScale={[1.4, 1.4]} roughness={0.92} />
      </mesh>
      <mesh geometry={branchGeo} castShadow receiveShadow>
        <meshStandardMaterial map={barkMaps.map} normalMap={barkMaps.normalMap} normalScale={[1.2, 1.2]} roughness={0.92} />
      </mesh>
    </group>
  );
}

// 7. Antique Brass Glass Hurricane Lantern with Wax Pillar Candle
function BrassCandleLantern({ position, glowColor }) {
  const flameRef = useRef();
  useFrame((state) => {
    if (flameRef.current) {
      flameRef.current.emissiveIntensity = 2.1 + Math.sin(state.clock.elapsedTime * 5.2 + position[2]) * 0.38;
    }
  });

  return (
    <group position={position}>
      <mesh position={[0, 0.04, 0]} castShadow>
        <boxGeometry args={[0.26, 0.07, 0.26]} />
        <meshStandardMaterial color="#3b2c22" roughness={0.42} metalness={0.78} />
      </mesh>
      <mesh position={[0, 0.28, 0]}>
        <boxGeometry args={[0.21, 0.42, 0.21]} />
        <meshPhysicalMaterial color="#fffaf2" roughness={0.08} metalness={0.02} transmission={0.85} transparent opacity={0.42} ior={1.48} />
      </mesh>
      <mesh position={[0, 0.53, 0]}>
        <cylinderGeometry args={[0.04, 0.16, 0.1, 4]} />
        <meshStandardMaterial color="#3b2c22" roughness={0.42} metalness={0.78} />
      </mesh>
      <mesh position={[0, 0.16, 0]}>
        <cylinderGeometry args={[0.042, 0.044, 0.18, 12]} />
        <meshStandardMaterial color="#f5ebd8" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.28, 0]}>
        <sphereGeometry args={[0.024, 10, 10]} />
        <meshStandardMaterial ref={flameRef} color={glowColor} emissive={glowColor} emissiveIntensity={2.2} />
      </mesh>
    </group>
  );
}

export default function GardenWorld3D({ theme, scenePhase, isMobile, reducedMotion }) {
  const gardenVisible = scenePhase !== 'invitation';

  const stoneMaps = useMemo(
    () => createTravertineStoneMaps(theme.scene3d.pathColor, theme.scene3d.fogColor, '#140e10'),
    [theme.scene3d.pathColor, theme.scene3d.fogColor]
  );

  const barkMaps = useMemo(() => createBarkMaps(), []);
  const goboTex = useMemo(() => createDappledGoboTexture(), []);

  const bokehColors = useMemo(
    () => [theme.scene3d.fireflyColor, theme.scene3d.petalColors[0], theme.scene3d.sunColor],
    [theme]
  );

  const lanternPositions = useMemo(
    () => [
      [-1.85, -1.76, -1.6],
      [1.85, -1.76, -1.6],
      [-1.85, -1.76, -5.0],
      [1.85, -1.76, -5.0],
      [-1.85, -1.76, -8.3],
      [1.85, -1.76, -8.3],
    ],
    []
  );

  return (
    <group>
      <AtmosphericSkyDome theme={theme} />

      <Stars
        radius={42}
        depth={18}
        count={theme.mode === 'dark-luxury' || theme.mode === 'starlight-castle' ? 950 : 280}
        factor={1.8}
        saturation={0.1}
        fade
      />

      {scenePhase !== 'world' && (
        <mesh position={[0, 0.4, -3.5]}>
          <planeGeometry args={[12, 8]} />
          <meshBasicMaterial
            map={goboTex}
            color={theme.scene3d.sunColor}
            transparent
            opacity={0.22}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      )}

      <OpticalBokehField
        colors={bokehColors}
        count={reducedMotion ? 24 : isMobile ? 50 : 85}
        reducedMotion={reducedMotion}
      />

      {gardenVisible && (
        <group>
          <ConservatoryHorizonBackdrop theme={theme} />

          {/* Honed Travertine Limestone Courtyard Floor */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.76, -24]} receiveShadow>
            <planeGeometry args={[120, 120]} />
            <meshPhysicalMaterial
              map={stoneMaps.map}
              normalMap={stoneMaps.normalMap}
              normalScale={[0.85, 0.85]}
              roughnessMap={stoneMaps.roughnessMap}
              roughness={0.72}
              metalness={0.05}
              clearcoat={0.18}
              clearcoatRoughness={0.45}
            />
          </mesh>

          {/* Subtle Raised Stone Walkway Curbs */}
          {[-2.1, 2.1].map((x) => (
            <mesh key={x} position={[x, -1.72, -10]} receiveShadow>
              <boxGeometry args={[0.24, 0.08, 28]} />
              <meshStandardMaterial color="#756963" roughness={0.88} />
            </mesh>
          ))}

          <ArchitecturalGardenArch position={[0, -1.76, -9.2]} theme={theme} />

          {/* Tapered Bark Garden Trees */}
          <TaperedBarkTree position={[-4.6, 0, -3.4]} scale={1.08} barkMaps={barkMaps} />
          <TaperedBarkTree position={[4.6, 0, -4.0]} scale={1.1} barkMaps={barkMaps} flip />
          <TaperedBarkTree position={[-5.4, 0, -10.5]} scale={1.22} barkMaps={barkMaps} />
          <TaperedBarkTree position={[5.4, 0, -11.2]} scale={1.2} barkMaps={barkMaps} flip />

          {/* Unified Instanced Sculpted 3D Roses & Eucalyptus/Rose Foliage */}
          <InstancedGardenFlora theme={theme} isMobile={isMobile} />

          {/* Brass Hurricane Candle Lanterns */}
          {lanternPositions.map((pos, idx) => (
            <BrassCandleLantern key={idx} position={pos} glowColor={theme.scene3d.lanternGlow} />
          ))}
        </group>
      )}
    </group>
  );
}
