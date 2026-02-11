"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useScroll } from "@react-three/drei";
import * as THREE from "three";
import { useMemo } from "react";

/**
 * Scroll-driven camera flythrough.
 * Dublin-themed (artistic vibe, not geographic-accurate).
 */
export default function CameraRig() {
  const { camera } = useThree();
  const scroll = useScroll();

  // Camera position curve (flythrough path)
  const curve = useMemo(() => {
    const pts = [
      new THREE.Vector3(-6, 2.2, 10),
      new THREE.Vector3(-3, 2.0, 6),
      new THREE.Vector3(0, 1.7, 3),
      new THREE.Vector3(2.5, 1.8, 0.5),
      new THREE.Vector3(5, 2.2, -3),
      new THREE.Vector3(7, 2.6, -7),
      new THREE.Vector3(9, 3.2, -12),
    ];
    return new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.5);
  }, []);

  // Look-at curve (separate curve feels cinematic)
  const lookCurve = useMemo(() => {
    const pts = [
      new THREE.Vector3(-3, 1.5, 5),
      new THREE.Vector3(-1, 1.3, 2),
      new THREE.Vector3(1, 1.2, 0),
      new THREE.Vector3(3, 1.4, -2),
      new THREE.Vector3(6, 1.9, -6),
      new THREE.Vector3(8, 2.4, -10),
      new THREE.Vector3(10, 2.8, -14),
    ];
    return new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.5);
  }, []);

  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpLook = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    // scroll.offset is 0..1
    const t = THREE.MathUtils.clamp(scroll.offset, 0, 1);

    curve.getPointAt(t, tmpPos);
    lookCurve.getPointAt(t, tmpLook);

    // Smoothness
    camera.position.lerp(tmpPos, 1 - Math.pow(0.001, delta));
    camera.lookAt(tmpLook);
  });

  return null;
}
