import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { createSoftParticleTexture } from '../../utils/proceduralTextures';
import { createRealisticPetalTexture } from '../../utils/botanicalTextures';

// 1. Translucent Organic Curved Petals with Veining & Wind Physics (Zero flat polygon creases!)
export function PetalPhysics3D({ colors, count = 90, reducedMotion = false }) {
  const meshRef = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const petalTex = useMemo(() => createRealisticPetalTexture(), []);

  // Subdivided curved rectangular petal card mapped with crisp organic petal silhouette & veins
  const petalGeometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(0.17, 0.21, 4, 4);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      // Natural gentle bowl curve
      pos.setZ(i, Math.cos(y * 12) * 0.022 - (x * x) * 1.4);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  const particles = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      x: (Math.random() - 0.5) * 18,
      y: Math.random() * 14 - 2,
      z: (Math.random() - 0.5) * 24 - 3,
      speedY: 0.26 + Math.random() * 0.4,
      swirlFreq: 0.55 + Math.random() * 0.95,
      swirlAmp: 0.35 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
      rotX: Math.random() * Math.PI,
      rotY: Math.random() * Math.PI,
      rotZ: Math.random() * Math.PI,
      scale: 0.65 + Math.random() * 0.75,
      colorIndex: i % colors.length,
    }));
  }, [count, colors.length]);

  useEffect(() => {
    if (!meshRef.current) return;
    const c = new THREE.Color();
    particles.forEach((p, i) => {
      c.set(colors[p.colorIndex]);
      meshRef.current.setColorAt(i, c);
    });
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  }, [particles, colors]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const breeze = state.pointer.x * (reducedMotion ? 0.12 : 0.6);
    const speedFactor = reducedMotion ? 0.25 : 1;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.y -= p.speedY * dt * speedFactor;
      p.x += (Math.sin(t * p.swirlFreq + p.phase) * p.swirlAmp + breeze) * dt * speedFactor;
      p.z += Math.cos(t * 0.5 + p.phase) * 0.12 * dt * speedFactor;

      if (p.y < -3.5) {
        p.y = 11.2;
        p.x = (Math.random() - 0.5) * 18;
      }
      if (p.x > 10) p.x = -10;
      if (p.x < -10) p.x = 10;

      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(
        p.rotX + t * 0.75 * speedFactor,
        p.rotY + t * 0.55 * speedFactor,
        p.rotZ + Math.sin(t + p.phase) * 0.45
      );
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[petalGeometry, null, count]}>
      <meshPhysicalMaterial
        map={petalTex}
        transparent
        alphaTest={0.08}
        roughness={0.55}
        metalness={0.0}
        sheen={0.6}
        side={THREE.DoubleSide}
      />
    </instancedMesh>
  );
}

// 2. Subtle Warm Dust Motes & Fireflies
export function Fireflies3D({ color = '#ffe09e', count = 75, reducedMotion = false }) {
  const pointsRef = useRef();
  const sprite = useMemo(() => createSoftParticleTexture(), []);

  const { positions, seeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const sd = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 20;
      pos[i * 3 + 1] = Math.random() * 8 - 1.5;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 26 - 3;
      sd[i] = Math.random() * 100;
    }
    return { positions: pos, seeds: sd };
  }, [count]);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    const arr = pointsRef.current.geometry.attributes.position.array;
    const t = state.clock.elapsedTime;
    const mult = reducedMotion ? 0.25 : 1;
    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      arr[i * 3] += Math.sin(t * 0.42 + s) * 0.12 * delta * mult;
      arr[i * 3 + 1] += Math.cos(t * 0.55 + s * 1.3) * 0.14 * delta * mult;
      arr[i * 3 + 2] += Math.sin(t * 0.35 + s * 0.7) * 0.08 * delta * mult;
    }
    pointsRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        map={sprite}
        color={color}
        size={0.18}
        transparent
        opacity={0.72}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// 3. 3D Floating Heart Particles Burst (triggered on Wish Submit / RSVP)
export function HeartParticles3D({ burstId, color = '#f4a4b8' }) {
  const groupRef = useRef();
  const activeRef = useRef(false);
  const progressRef = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const count = 28;

  const heartGeometry = useMemo(() => {
    const x = 0;
    const y = 0;
    const shape = new THREE.Shape();
    shape.moveTo(x, y + 0.04);
    shape.bezierCurveTo(x, y + 0.09, x - 0.07, y + 0.1, x - 0.07, y + 0.04);
    shape.bezierCurveTo(x - 0.07, y - 0.01, x, y - 0.05, x, y - 0.09);
    shape.bezierCurveTo(x, y - 0.05, x + 0.07, y - 0.01, x + 0.07, y + 0.04);
    shape.bezierCurveTo(x + 0.07, y + 0.1, x, y + 0.09, x, y + 0.04);
    return new THREE.ExtrudeGeometry(shape, { depth: 0.02, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008 });
  }, []);

  const velocities = useMemo(() => {
    return Array.from({ length: count }, () => ({
      vx: (Math.random() - 0.5) * 4.5,
      vy: 1.5 + Math.random() * 2.6,
      vz: (Math.random() - 0.5) * 3.0,
      rot: (Math.random() - 0.5) * 2,
      scale: 0.75 + Math.random() * 0.95,
    }));
  }, []);

  useEffect(() => {
    if (burstId > 0) {
      activeRef.current = true;
      progressRef.current = 0;
    }
  }, [burstId]);

  useFrame((_, delta) => {
    if (!groupRef.current || !activeRef.current) return;
    progressRef.current += delta;
    const t = progressRef.current;
    if (t > 4.2) {
      activeRef.current = false;
      groupRef.current.visible = false;
      return;
    }
    groupRef.current.visible = true;
    const fade = Math.max(0, 1 - t / 4.2);

    for (let i = 0; i < count; i++) {
      const v = velocities[i];
      dummy.position.set(v.vx * t * 0.7, -1.2 + v.vy * t - 0.18 * t * t, -2 + v.vz * t * 0.6);
      dummy.rotation.set(0, v.rot * t, Math.sin(t * 2 + i) * 0.2);
      dummy.scale.setScalar(v.scale * fade * 1.2);
      dummy.updateMatrix();
      groupRef.current.setMatrixAt(i, dummy.matrix);
    }
    groupRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={groupRef} args={[heartGeometry, null, count]} visible={false}>
      <meshPhysicalMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.45}
        roughness={0.28}
        clearcoat={0.7}
      />
    </instancedMesh>
  );
}

// 4. Celebratory Sky Fireworks
export function Fireworks3D({ active, colors }) {
  const pointsRef = useRef();
  const sprite = useMemo(() => createSoftParticleTexture(), []);
  const burstCount = 3;
  const particlesPerBurst = 48;
  const total = burstCount * particlesPerBurst;
  const clockRef = useRef(0);

  const { origins, dirs, colArray } = useMemo(() => {
    const o = [
      new THREE.Vector3(-4.5, 5.2, -16),
      new THREE.Vector3(4.2, 5.8, -17),
      new THREE.Vector3(0.2, 6.4, -18),
    ];
    const d = new Float32Array(total * 3);
    const cols = new Float32Array(total * 3);
    const tmpCol = new THREE.Color();

    for (let b = 0; b < burstCount; b++) {
      tmpCol.set(colors[b % colors.length]);
      for (let i = 0; i < particlesPerBurst; i++) {
        const idx = b * particlesPerBurst + i;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const speed = 1.6 + Math.random() * 2.2;
        d[idx * 3] = Math.sin(phi) * Math.cos(theta) * speed;
        d[idx * 3 + 1] = Math.sin(phi) * Math.sin(theta) * speed;
        d[idx * 3 + 2] = Math.cos(phi) * speed;

        cols[idx * 3] = tmpCol.r;
        cols[idx * 3 + 1] = tmpCol.g;
        cols[idx * 3 + 2] = tmpCol.b;
      }
    }
    return { origins: o, dirs: d, colArray: cols };
  }, [colors, total]);

  const initialPos = useMemo(() => new Float32Array(total * 3), [total]);

  useFrame((_, delta) => {
    if (!pointsRef.current) return;
    if (!active) {
      pointsRef.current.visible = false;
      clockRef.current = 0;
      return;
    }
    pointsRef.current.visible = true;
    clockRef.current += delta;

    const arr = pointsRef.current.geometry.attributes.position.array;
    for (let b = 0; b < burstCount; b++) {
      const localT = (clockRef.current + b * 1.1) % 2.8;
      const ox = origins[b].x;
      const oy = origins[b].y;
      const oz = origins[b].z;
      for (let i = 0; i < particlesPerBurst; i++) {
        const idx = b * particlesPerBurst + i;
        arr[idx * 3] = ox + dirs[idx * 3] * localT;
        arr[idx * 3 + 1] = oy + dirs[idx * 3 + 1] * localT - 0.55 * localT * localT;
        arr[idx * 3 + 2] = oz + dirs[idx * 3 + 2] * localT;
      }
    }
    pointsRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} visible={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={total} array={initialPos} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={total} array={colArray} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        map={sprite}
        vertexColors
        size={0.38}
        transparent
        opacity={0.88}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
