import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';

export default function CameraRig({ scenePhase, scrollProgress, reducedMotion }) {
  const { camera } = useThree();
  const basePos = useRef(new THREE.Vector3(0, 0.25, 4.9));
  const lookAtTarget = useRef(new THREE.Vector3(0, 0.1, 0));

  useEffect(() => {
    if (scenePhase === 'invitation') {
      gsap.to(basePos.current, {
        x: 0,
        y: 0.22,
        z: 4.8,
        duration: 1.1,
        ease: 'power2.out',
      });
      gsap.to(lookAtTarget.current, {
        x: 0,
        y: 0.08,
        z: 0,
        duration: 1.1,
        ease: 'power2.out',
      });
    } else if (scenePhase === 'opening') {
      const dur = reducedMotion ? 0.35 : 2.1;
      gsap.to(basePos.current, {
        x: 0,
        y: 0.15,
        z: -0.6,
        duration: dur,
        ease: 'power2.inOut',
      });
      gsap.to(lookAtTarget.current, {
        x: 0,
        y: 0.35,
        z: -9,
        duration: dur,
        ease: 'power2.inOut',
      });
    } else if (scenePhase === 'world') {
      gsap.to(basePos.current, {
        x: 0,
        y: 0.35,
        z: 3.4,
        duration: 1.2,
        ease: 'power3.out',
      });
    }
  }, [scenePhase, reducedMotion]);

  useFrame((state) => {
    const px = state.pointer.x * (reducedMotion ? 0.04 : 0.22);
    const py = state.pointer.y * (reducedMotion ? 0.02 : 0.12);

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, px, 0.05);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, 0.2 + py, 0.05);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, 5.2, 0.06);
    camera.lookAt(0, 0, -2);
  });

  return null;
}
