"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, MeshReflectorMaterial, RoundedBox, Sphere, Html } from "@react-three/drei";
import {
  EffectComposer,
  Bloom,
  Vignette,
  Noise,
  ToneMapping,
  DepthOfField,
} from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { useSmoothScroll } from "./SmoothScroll";

function useIsMobile() {
  return useMemo(() => {
    if (typeof window === "undefined") return false;
    return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  }, []);
}

/* --------------------------- Dusk Sky --------------------------- */
function DuskSky() {
  const texture = useMemo(() => {
    const w = 64, h = 256;
    const canvas = document.createElement("canvas");
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext("2d")!;
    const g = ctx.createLinearGradient(0, h, 0, 0);
    g.addColorStop(0.0, "#b44b2d");
    g.addColorStop(0.25, "#451b2a");
    g.addColorStop(0.55, "#0b1020");
    g.addColorStop(1.0, "#04040a");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);

  return (
    <mesh scale={250}>
      <sphereGeometry args={[1, 64, 64]} />
      <meshBasicMaterial map={texture} side={THREE.BackSide} toneMapped={false} />
    </mesh>
  );
}

/* --------------------------- Clouds --------------------------- */
function CloudLayer() {
  const matRef = useRef<THREE.MeshBasicMaterial>(null);

  const texture = useMemo(() => {
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = size; canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "rgba(0,0,0,1)";
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 1400; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = Math.random() * 18;
      const a = Math.random() * 0.06;
      ctx.fillStyle = `rgba(210,220,255,${a})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    tex.needsUpdate = true;
    return tex;
  }, []);

  useFrame((_, delta) => {
    if (!matRef.current?.map) return;
    matRef.current.map.offset.x += delta * 0.008;
    matRef.current.map.offset.y += delta * 0.003;
  });

  return (
    <group>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[0, 6.5 + i * 0.6, -25 - i * 12]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[160, 160]} />
          <meshBasicMaterial
            ref={i === 0 ? matRef : undefined}
            map={texture}
            transparent
            opacity={0.16 - i * 0.04}
            depthWrite={false}
            color={i === 0 ? "#1a1a2e" : "#0c0f1d"}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

/* --------------------------- Rising Moon --------------------------- */
function RisingMoon({ t }: { t: number }) {
  const y = THREE.MathUtils.lerp(2.5, 9.0, t);
  const z = THREE.MathUtils.lerp(-18, -55, t);

  return (
    <group>
      <mesh position={[10, y, z]}>
        <sphereGeometry args={[0.9, 32, 32]} />
        <meshStandardMaterial
          color="#f3f6ff"
          emissive="#dfe8ff"
          emissiveIntensity={2.2}
          toneMapped={false}
        />
      </mesh>
      <directionalLight position={[10, y, z]} intensity={0.35} color="#b8c7ff" />
    </group>
  );
}

/* --------------------------- Rain --------------------------- */
function Rain({ count }: { count: number }) {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 0] = (Math.random() - 0.5) * 28;
      arr[i * 3 + 1] = Math.random() * 20 + 2;
      arr[i * 3 + 2] = -Math.random() * 80 + 15;
    }
    return arr;
  }, [count]);

  useFrame((_, delta) => {
    const pts = pointsRef.current;
    if (!pts) return;
    const geom = pts.geometry as THREE.BufferGeometry;
    const attr = geom.getAttribute("position") as THREE.BufferAttribute;

    for (let i = 0; i < attr.count; i++) {
      let y = attr.getY(i);
      y -= delta * 11;
      if (y < -1) y = Math.random() * 20 + 2;
      attr.setY(i, y);
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.025} transparent opacity={0.17} depthWrite={false} />
    </points>
  );
}

/* --------------------------- Lamps --------------------------- */
function StreetLamp({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, -0.65, z]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.05, 0.06, 2.2, 16]} />
        <meshStandardMaterial color="#0b0f16" roughness={0.55} metalness={0.2} />
      </mesh>

      <mesh position={[0, 1.9, 0]} castShadow>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshStandardMaterial color="#151b28" roughness={0.5} metalness={0.15} />
      </mesh>

      <mesh position={[0, 1.9, 0]}>
        <sphereGeometry args={[0.055, 16, 16]} />
        <meshStandardMaterial
          color="#ffd6a1"
          emissive="#ffb36b"
          emissiveIntensity={3.2}
          toneMapped={false}
        />
      </mesh>

      <pointLight position={[0, 1.9, 0]} intensity={1.0} distance={8} color="#ffb36b" />
    </group>
  );
}

/* --------------------------- City + Liffey --------------------------- */
function DublinDuskLiffey({ isMobile }: { isMobile: boolean }) {
  const river = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-9.5, -0.2, 10),
        new THREE.Vector3(-5.5, -0.25, 6),
        new THREE.Vector3(-1.2, -0.3, 2),
        new THREE.Vector3(2.5, -0.28, -2),
        new THREE.Vector3(6.5, -0.24, -6),
        new THREE.Vector3(10.5, -0.2, -14),
      ],
      false,
      "catmullrom",
      0.5
    );
    return new THREE.TubeGeometry(curve, 340, 0.22, 18, false);
  }, []);

  const buildings = useMemo(() => {
    const arr: Array<{ x: number; z: number; h: number; s: number; glass: boolean; glow: number; warm: boolean }> = [];
    for (let i = 0; i < 190; i++) {
      const side = Math.random() < 0.5 ? -1 : 1;
      const x = side * (2.7 + Math.random() * 10.8);
      const z = -Math.random() * 82 + 15;
      const h = Math.random() * 5.8 + 0.6;
      const s = Math.random() * 1.15 + 0.25;
      if (Math.abs(x) < 1.6) continue;

      const glass = Math.random() < 0.28;
      const windowsOn = Math.random() < 0.52;
      const warm = Math.random() < 0.78;
      const glow = windowsOn ? Math.random() * 2.0 + 1.1 : 0;

      arr.push({ x, z, h, s, glass, glow, warm });
    }
    return arr;
  }, []);

  const lamps = useMemo(() => {
    const arr: Array<{ x: number; z: number }> = [];
    for (let i = 0; i < 14; i++) {
      const z = 10 - i * 5.8;
      arr.push({ x: -2.6, z });
      arr.push({ x: 2.6, z: z - 2.9 });
    }
    return arr;
  }, []);

  const baseBuildingMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#0b1220"),
        roughness: 0.7,
        metalness: 0.1,
      }),
    []
  );

  const riverMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#06293f"),
        roughness: 0.06,
        metalness: 0.12,
        transmission: 0.18,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        reflectivity: 0.9,
      }),
    []
  );

  return (
    <>
      {/* Wet ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.65, -20]} receiveShadow>
        <planeGeometry args={[130, 180]} />
        <MeshReflectorMaterial
          blur={isMobile ? [220, 90] : [700, 200]}
          resolution={isMobile ? 256 : 1024}
          mixBlur={0.9}
          mixStrength={isMobile ? 1.25 : 2.0}
          roughness={0.3}
          depthScale={0.18}
          minDepthThreshold={0.6}
          maxDepthThreshold={1.2}
          color="#060711"
          metalness={0.2}
        />
      </mesh>

      {/* River */}
      <mesh geometry={river} receiveShadow>
        <primitive object={riverMat} attach="material" />
      </mesh>

      {/* Buildings */}
      {buildings.map((b, i) => {
        const emissiveColor = b.warm ? "#ffb36b" : "#7ab7ff";

        if (b.glass) {
          return (
            <mesh key={i} position={[b.x, -0.65 + b.h / 2, b.z]} castShadow receiveShadow>
              <boxGeometry args={[b.s, b.h, b.s]} />
              <meshPhysicalMaterial
                color="#0a1a2f"
                transmission={0.6}
                roughness={0.14}
                metalness={0}
                thickness={0.6}
                emissive={b.glow > 0 ? emissiveColor : "#000"}
                emissiveIntensity={b.glow > 0 ? 1.25 : 0}
                toneMapped={false}
              />
            </mesh>
          );
        }

        return (
          <mesh key={i} position={[b.x, -0.65 + b.h / 2, b.z]} castShadow receiveShadow>
            <boxGeometry args={[b.s, b.h, b.s]} />
            {b.glow <= 0 ? (
              <primitive object={baseBuildingMat} attach="material" />
            ) : (
              <meshStandardMaterial
                color="#0b1220"
                roughness={0.7}
                metalness={0.1}
                emissive={emissiveColor}
                emissiveIntensity={b.glow}
                toneMapped={false}
              />
            )}
          </mesh>
        );
      })}

      {/* Lamps */}
      {lamps.map((l, i) => (
        <StreetLamp key={i} x={l.x} z={l.z} />
      ))}
    </>
  );
}

/* --------------------------- Camera Rig --------------------------- */
function CameraRig({ t }: { t: number }) {
  const path = useMemo(
    () => [
      new THREE.Vector3(-5.8, 2.8, 14),
      new THREE.Vector3(-4.2, 2.55, 9),
      new THREE.Vector3(-2.2, 2.25, 4),
      new THREE.Vector3(-0.2, 2.05, -2),
      new THREE.Vector3(1.6, 2.2, -10),
      new THREE.Vector3(2.4, 2.35, -20),
      new THREE.Vector3(2.8, 2.5, -36),
      new THREE.Vector3(3.2, 2.65, -54),
    ],
    []
  );

  const look = useMemo(
    () => [
      new THREE.Vector3(0, 1.2, 7),
      new THREE.Vector3(0, 1.15, 4),
      new THREE.Vector3(0.2, 1.12, 1),
      new THREE.Vector3(0.6, 1.12, -4),
      new THREE.Vector3(1.0, 1.18, -12),
      new THREE.Vector3(1.3, 1.22, -22),
      new THREE.Vector3(1.6, 1.26, -38),
      new THREE.Vector3(1.9, 1.3, -55),
    ],
    []
  );

  const curve = useMemo(() => new THREE.CatmullRomCurve3(path), [path]);
  const lookCurve = useMemo(() => new THREE.CatmullRomCurve3(look), [look]);

  useFrame(({ camera }) => {
    const tt = THREE.MathUtils.clamp(t, 0, 1);
    const pos = curve.getPoint(tt);
    const target = lookCurve.getPoint(tt);

    camera.position.lerp(pos, 0.07);
    camera.lookAt(target);
  });

  return null;
}

/* --------------------------- Bot (wave + point + speech) --------------------------- */
function GuideBot({
  t,
  activeSection,
}: {
  t: number;
  activeSection: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const armRef = useRef<THREE.Mesh>(null);
  const waveUntil = useRef(0);
  const prevSection = useRef(activeSection);

  const lines = useMemo(
    () => [
      "Hey! I’m your guide. Scroll to explore 🙂",
      "About me — what I build and how I work.",
      "Experience — impact, uptime, CI/CD, production.",
      "Projects — security, AI PDFs, AWS deployments.",
      "Gallery — quick highlights & visuals.",
      "Want to chat? Here’s how to reach me.",
    ],
    []
  );

  // Trigger a wave when section changes
  useEffect(() => {
    if (prevSection.current !== activeSection) {
      prevSection.current = activeSection;
      waveUntil.current = performance.now() + 1200; // wave for 1.2s
    }
  }, [activeSection]);

  useFrame(({ clock }) => {
    const g = groupRef.current;
    const arm = armRef.current;
    if (!g || !arm) return;

    const time = clock.getElapsedTime();

    // Bot position ahead of camera along z
    const z = THREE.MathUtils.lerp(6, -52, t);
    const x = 0.9 + Math.sin(time * 0.9) * 0.35;
    const y = 0.9 + Math.sin(time * 1.4) * 0.12;

    g.position.set(x, y, z);
    g.rotation.y = Math.sin(time * 0.6) * 0.25;

    // Point arm toward center cards (slight forward + left)
    // angle changes per section a little for variety
    const pointBias = (activeSection - 3) * 0.06;
    arm.rotation.z = -0.8 + pointBias;
    arm.rotation.x = -0.25;

    // Wave on section change
    const now = performance.now();
    const waving = now < waveUntil.current;

    if (waving) {
      arm.rotation.y = Math.sin(time * 14) * 0.9; // fast wave
      arm.rotation.z = -0.9;
    } else {
      arm.rotation.y = THREE.MathUtils.lerp(arm.rotation.y, 0.0, 0.08);
    }
  });

  return (
    <group ref={groupRef}>
      {/* speech bubble (follows bot) */}
      <Html
        position={[0.0, 1.35, 0]}
        center
        transform
        distanceFactor={10}
        style={{ pointerEvents: "none" }}
      >
        <div
          style={{
            maxWidth: 260,
            padding: "10px 12px",
            borderRadius: 14,
            border: "1px solid rgba(255,255,255,0.12)",
            background: "rgba(0,0,0,0.65)",
            color: "rgba(255,255,255,0.92)",
            backdropFilter: "blur(10px)",
            boxShadow: "0 18px 60px rgba(0,0,0,0.55)",
            fontSize: 13,
            lineHeight: 1.35,
            textShadow: "0 2px 14px rgba(0,0,0,0.75)",
          }}
        >
          <div style={{ opacity: 0.95 }}>{lines[activeSection] ?? "Scroll 🙂"}</div>
          <div
            style={{
              position: "absolute",
              left: "50%",
              bottom: -8,
              width: 12,
              height: 12,
              transform: "translateX(-50%) rotate(45deg)",
              background: "rgba(0,0,0,0.65)",
              borderRight: "1px solid rgba(255,255,255,0.10)",
              borderBottom: "1px solid rgba(255,255,255,0.10)",
            }}
          />
        </div>
      </Html>

      {/* body */}
      <RoundedBox args={[0.55, 0.5, 0.45]} radius={0.1} smoothness={4} castShadow>
        <meshStandardMaterial color="#101624" roughness={0.35} metalness={0.3} />
      </RoundedBox>

      {/* head */}
      <group position={[0, 0.42, 0]}>
        <RoundedBox args={[0.48, 0.34, 0.42]} radius={0.12} smoothness={4} castShadow>
          <meshStandardMaterial color="#0b0f1b" roughness={0.3} metalness={0.35} />
        </RoundedBox>

        {/* eyes */}
        <Sphere args={[0.05, 16, 16]} position={[-0.12, 0.03, 0.23]}>
          <meshStandardMaterial emissive="#7ab7ff" emissiveIntensity={2.2} toneMapped={false} />
        </Sphere>
        <Sphere args={[0.05, 16, 16]} position={[0.12, 0.03, 0.23]}>
          <meshStandardMaterial emissive="#7ab7ff" emissiveIntensity={2.2} toneMapped={false} />
        </Sphere>
      </group>

      {/* arm (points + waves) */}
      <mesh ref={armRef} position={[0.34, 0.12, 0.1]} castShadow>
        <cylinderGeometry args={[0.045, 0.045, 0.42, 12]} />
        <meshStandardMaterial color="#11192a" roughness={0.4} metalness={0.25} />
      </mesh>

      {/* underglow */}
      <pointLight position={[0, -0.15, 0]} intensity={0.35} distance={3} color="#7ab7ff" />
    </group>
  );
}

/* --------------------------- Main Scene --------------------------- */
export default function Scene({ activeSection }: { activeSection: number }) {
  const { progress } = useSmoothScroll();
  const isMobile = useIsMobile();

  return (
    <div className="sticky top-0 h-[92vh] w-full">
      <Canvas
        camera={{ position: [-5.8, 2.8, 14], fov: 48 }}
        shadows
        dpr={isMobile ? [1, 1.25] : [1, 2]}
        gl={{ antialias: true }}
      >
        <DuskSky />
        <CloudLayer />
        <RisingMoon t={progress} />

        {/* lighting palette: cool shadows + warm lights */}
        <hemisphereLight intensity={0.14} color="#7a86b2" groundColor="#1a0c10" />
        <directionalLight
          position={[12, 14, 8]}
          intensity={0.72}
          color="#b8c7ff"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={0.5}
          shadow-camera-far={95}
          shadow-camera-left={-26}
          shadow-camera-right={26}
          shadow-camera-top={26}
          shadow-camera-bottom={-26}
        />

        <pointLight position={[0, 2.1, -6]} intensity={0.26} color="#7aa7ff" />
        <pointLight position={[0.5, 2.0, -24]} intensity={0.2} color="#7aa7ff" />

        <pointLight position={[0, 3.0, 6]} intensity={0.36} color="#ffb36b" />
        <pointLight position={[0.5, 3.0, -14]} intensity={0.28} color="#ff9f50" />
        <pointLight position={[1.0, 3.0, -36]} intensity={0.22} color="#ffd6a1" />

        <CameraRig t={progress} />
        <DublinDuskLiffey isMobile={isMobile} />
        <Rain count={isMobile ? 420 : 1100} />

        {/* Bot reacts to active section */}
        <GuideBot t={progress} activeSection={activeSection} />

        <Environment preset="sunset" />
        <fog attach="fog" args={["#120916", 12, 88]} />

        {/* post fx */}
        {!isMobile ? (
          <EffectComposer multisampling={0}>
            <DepthOfField focusDistance={0.02} focalLength={0.055} bokehScale={2.0} />
            <Bloom mipmapBlur luminanceThreshold={1} intensity={0.75} />
            <Vignette eskil={false} offset={0.22} darkness={0.9} />
            <Noise opacity={0.02} />
            <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          </EffectComposer>
        ) : (
          <EffectComposer multisampling={0}>
            <Bloom mipmapBlur luminanceThreshold={1} intensity={0.28} />
            <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          </EffectComposer>
        )}
      </Canvas>

      <div className="pointer-events-none absolute inset-0 border border-white/5" />
    </div>
  );
}
