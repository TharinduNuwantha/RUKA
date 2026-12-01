"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import {
  useIsClient,
  useReducedMotion,
  isWebGLAvailable,
  isSaveDataEnabled,
  isLowEndDevice,
  shouldEnable3DVisual,
} from "@/lib/motion/preferences";
import { RUKA_MOTION } from "@/lib/theme";

function BarberPropsScene({ scrollProgress }: { scrollProgress: React.MutableRefObject<number> }) {
  const groupRef = React.useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      scrollProgress.current * Math.PI * 0.75,
      0.06
    );
    groupRef.current.rotation.z += delta * 0.08;
  });

  return (
    <group ref={groupRef}>
      {/* Stylized Gold & Steel Shears */}
      <Float speed={1.5} floatIntensity={0.4} rotationIntensity={0.25}>
        <group position={[-1.4, 0.35, 0]} rotation={[0.2, 0.3, -0.4]}>
          <mesh position={[0, 0.45, 0]} rotation={[0, 0, 0.14]}>
            <boxGeometry args={[0.06, 1.15, 0.02]} />
            <meshStandardMaterial color="#E5E1DA" metalness={0.95} roughness={0.16} />
          </mesh>
          <mesh position={[0.08, 0.45, 0.02]} rotation={[0, 0, -0.14]}>
            <boxGeometry args={[0.06, 1.15, 0.02]} />
            <meshStandardMaterial color="#E5E1DA" metalness={0.95} roughness={0.16} />
          </mesh>
          <mesh position={[-0.12, -0.22, 0]}>
            <torusGeometry args={[0.16, 0.032, 12, 28]} />
            <meshStandardMaterial color="#D4A24C" metalness={0.92} roughness={0.2} />
          </mesh>
          <mesh position={[0.18, -0.22, 0.02]}>
            <torusGeometry args={[0.16, 0.032, 12, 28]} />
            <meshStandardMaterial color="#D4A24C" metalness={0.92} roughness={0.2} />
          </mesh>
        </group>
      </Float>

      {/* Stylized Straight Razor */}
      <Float speed={1.2} floatIntensity={0.35} rotationIntensity={0.2}>
        <group position={[1.45, -0.2, 0.2]} rotation={[-0.2, -0.4, 0.35]}>
          <mesh position={[0, 0.3, 0]} rotation={[0, 0, 0.25]}>
            <boxGeometry args={[0.16, 0.9, 0.025]} />
            <meshStandardMaterial color="#E5E1DA" metalness={0.96} roughness={0.14} />
          </mesh>
          <mesh position={[-0.18, -0.35, 0]} rotation={[0, 0, -0.35]}>
            <boxGeometry args={[0.11, 0.95, 0.055]} />
            <meshStandardMaterial color="#A9772F" metalness={0.85} roughness={0.28} />
          </mesh>
        </group>
      </Float>

      {/* Stylized Barber Comb */}
      <Float speed={1.7} floatIntensity={0.3} rotationIntensity={0.18}>
        <group position={[0.05, 0.85, -0.3]} rotation={[0.1, 0.2, 1.35]}>
          <mesh>
            <boxGeometry args={[0.12, 1.25, 0.03]} />
            <meshStandardMaterial color="#D4A24C" metalness={0.88} roughness={0.24} />
          </mesh>
          {Array.from({ length: 10 }, (_, idx) => (
            <mesh key={idx} position={[0.11, -0.52 + idx * 0.115, 0]}>
              <boxGeometry args={[0.14, 0.025, 0.02]} />
              <meshStandardMaterial color="#E9C77B" metalness={0.9} roughness={0.22} />
            </mesh>
          ))}
        </group>
      </Float>
    </group>
  );
}

function FloatingBarberPropsCanvas() {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const scrollProgress = React.useRef(0);
  const [isVisible, setIsVisible] = React.useState(false);
  const isClient = useIsClient();
  const reducedMotion = useReducedMotion();

  const enabled =
    isClient &&
    shouldEnable3DVisual({
      reducedMotion,
      webglSupported: isWebGLAvailable(),
      isVisible: true,
      saveData: isSaveDataEnabled(),
      lowEndDevice: isLowEndDevice(),
    });

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) setIsVisible(entries[0].isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    const onScroll = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = window.innerHeight + rect.height;
      const progress = Math.min(1, Math.max(0, (window.innerHeight - rect.top) / total));
      scrollProgress.current = progress;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!enabled) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-56 opacity-55 hidden md:block"
    >
      <Canvas
        dpr={[1, RUKA_MOTION.maxDpr]}
        frameloop={isVisible ? "always" : "never"}
        camera={{ position: [0, 0, 4.6], fov: 40 }}
        gl={{ alpha: true, antialias: true }}
      >
        <ambientLight intensity={0.5} />
        <pointLight position={[3, 3, 3]} intensity={2} color="#E9C77B" />
        <pointLight position={[-3, -2, 2]} intensity={1.2} color="#8C4A2F" />
        <BarberPropsScene scrollProgress={scrollProgress} />
      </Canvas>
    </div>
  );
}

export const FloatingBarberPropsSlot = dynamic(
  () => Promise.resolve(FloatingBarberPropsCanvas),
  { ssr: false }
);
