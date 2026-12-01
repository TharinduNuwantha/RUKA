"use client";

import * as React from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  useIsClient,
  useReducedMotion,
  isWebGLAvailable,
  isSaveDataEnabled,
  isLowEndDevice,
  shouldEnable3DVisual,
} from "@/lib/motion/preferences";
import { BarberStaticEmblem } from "./barber-static-emblem";

function createBladeShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-0.04, -0.35);
  s.lineTo(0.055, -0.35);
  s.quadraticCurveTo(0.07, 0.75, 0.015, 1.55);
  s.quadraticCurveTo(-0.015, 1.62, -0.04, 1.52);
  s.lineTo(-0.04, -0.35);
  return s;
}

function GoldenHeritageShearsMesh({
  pointer,
  scrollRatio,
}: {
  pointer: React.MutableRefObject<{ x: number; y: number }>;
  scrollRatio: React.MutableRefObject<number>;
}) {
  const rootRef = React.useRef<THREE.Group>(null);
  const bladeARef = React.useRef<THREE.Group>(null);
  const bladeBRef = React.useRef<THREE.Group>(null);

  const bladeGeo = React.useMemo(() => {
    const shape = createBladeShape();
    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.032,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.01,
      bevelSegments: 2,
      curveSegments: 12,
    });
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (rootRef.current) {
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        pointer.current.x * 0.45 + Math.sin(t * 0.45) * 0.25 + t * 0.14,
        0.06
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        -pointer.current.y * 0.28 + Math.cos(t * 0.35) * 0.1,
        0.06
      );
      rootRef.current.position.y = Math.sin(t * 1.1) * 0.08;
    }

    // Subtle open/close angle driven by scroll + gentle breathing
    const openAngle = 0.22 + Math.sin(t * 0.9) * 0.04 + scrollRatio.current * 0.28;
    if (bladeARef.current) bladeARef.current.rotation.z = openAngle;
    if (bladeBRef.current) bladeBRef.current.rotation.z = -openAngle;
  });

  const goldMatProps = {
    color: "#D4A24C",
    metalness: 1,
    roughness: 0.22,
    clearcoat: 0.6,
    clearcoatRoughness: 0.2,
  };

  return (
    <group ref={rootRef} rotation={[0.15, 0.2, -0.25]} scale={1.15}>
      {/* Blade & Ring A */}
      <group ref={bladeARef} rotation={[0, 0, 0.22]}>
        <mesh geometry={bladeGeo} position={[0, 0, -0.016]}>
          <meshPhysicalMaterial {...goldMatProps} />
        </mesh>
        {/* Shank */}
        <mesh position={[0, -0.58, 0]}>
          <cylinderGeometry args={[0.032, 0.032, 0.55, 12]} />
          <meshPhysicalMaterial {...goldMatProps} />
        </mesh>
        {/* Finger Ring */}
        <mesh position={[-0.14, -1.02, 0]}>
          <torusGeometry args={[0.21, 0.038, 12, 28]} />
          <meshPhysicalMaterial {...goldMatProps} />
        </mesh>
      </group>

      {/* Blade & Ring B */}
      <group ref={bladeBRef} rotation={[0, 0, -0.22]}>
        <mesh geometry={bladeGeo} position={[0, 0, 0.018]} scale={[-1, 1, 1]}>
          <meshPhysicalMaterial {...goldMatProps} />
        </mesh>
        {/* Shank */}
        <mesh position={[0, -0.58, 0.034]}>
          <cylinderGeometry args={[0.032, 0.032, 0.55, 12]} />
          <meshPhysicalMaterial {...goldMatProps} />
        </mesh>
        {/* Finger Ring */}
        <mesh position={[0.14, -1.02, 0.034]}>
          <torusGeometry args={[0.21, 0.038, 12, 28]} />
          <meshPhysicalMaterial {...goldMatProps} />
        </mesh>
      </group>

      {/* Pivot Screw */}
      <mesh position={[0, 0.04, 0.018]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.065, 0.065, 0.09, 16]} />
        <meshStandardMaterial color="#E9C77B" metalness={1} roughness={0.18} />
      </mesh>
    </group>
  );
}

function GoldDustPoints({ count }: { count: number }) {
  const pointsRef = React.useRef<THREE.Points>(null);

  const positions = React.useMemo(() => {
    const arr = new Float32Array(count * 3);
    const pseudo = (seed: number) => {
      const x = Math.sin(seed) * 43758.5453;
      return x - Math.floor(x);
    };
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (pseudo(i * 3 + 1) - 0.5) * 4.5;
      arr[i * 3 + 1] = (pseudo(i * 3 + 2) - 0.5) * 4.5;
      arr[i * 3 + 2] = (pseudo(i * 3 + 3) - 0.5) * 2.5;
    }
    return arr;
  }, [count]);

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = state.clock.getElapsedTime() * 0.04;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#E9C77B" size={0.035} transparent opacity={0.65} sizeAttenuation />
    </points>
  );
}

class WebGLErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export function BarberHeritage3D() {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const pointer = React.useRef({ x: 0, y: 0 });
  const scrollRatio = React.useRef(0);
  const [isVisible, setIsVisible] = React.useState(true);
  const [canvasReady, setCanvasReady] = React.useState(false);

  const isClient = useIsClient();
  const reducedMotion = useReducedMotion();

  const isMobile = isClient && typeof window !== "undefined" && window.innerWidth < 768;
  const isLite = isMobile || (isClient && isLowEndDevice());
  const canRender3D =
    isClient &&
    shouldEnable3DVisual({
      reducedMotion,
      webglSupported: isWebGLAvailable(),
      isVisible: true,
      saveData: isSaveDataEnabled(),
      lowEndDevice: false, // lite tier still renders with capped particles/DPR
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
      scrollRatio.current = Math.min(1, window.scrollY / 600);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointer.current = {
      x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
      y: ((e.clientY - rect.top) / rect.height) * 2 - 1,
    };
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      aria-hidden="true"
      style={{ touchAction: "pan-y" }}
      className="relative mx-auto h-[42vh] min-h-[260px] max-h-[380px] w-full max-w-[380px] sm:h-[380px]"
    >
      {/* Flat 2D Kandyan Lotus/Moonstone Line-Ring Glow Layer */}
      <svg
        viewBox="0 0 320 320"
        className="pointer-events-none absolute inset-0 m-auto h-[88%] w-[88%] opacity-25"
        fill="none"
      >
        <circle cx="160" cy="160" r="146" stroke="#D4A24C" strokeWidth="1" />
        <circle cx="160" cy="160" r="118" stroke="#E9C77B" strokeWidth="0.75" strokeDasharray="4 6" />
      </svg>

      {/* Instant Static Poster / Fallback (fades out once WebGL canvas is ready) */}
      <div
        className={`absolute inset-0 flex items-center justify-center transition-opacity duration-500 ${
          canRender3D && canvasReady ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
      >
        <BarberStaticEmblem />
      </div>

      {canRender3D && (
        <WebGLErrorBoundary fallback={<BarberStaticEmblem />}>
          <Canvas
            dpr={[1, isLite ? 1.25 : 1.75]}
            frameloop={isVisible ? "always" : "never"}
            camera={{ position: [0, 0, 4.6], fov: 40 }}
            gl={{ alpha: true, antialias: !isLite, powerPreference: "high-performance" }}
            onCreated={() => setCanvasReady(true)}
            className={`transition-opacity duration-500 ${canvasReady ? "opacity-100" : "opacity-0"}`}
          >
            {/* 3-Light Setup: Warm Key, Amber Rim, Cool Fill */}
            <directionalLight position={[3, 4, 4]} intensity={2.2} color="#FFF3DC" />
            <pointLight position={[-3, 1, -2]} intensity={2.0} color="#D4A24C" />
            <ambientLight intensity={0.45} color="#B8C7D9" />

            <GoldenHeritageShearsMesh pointer={pointer} scrollRatio={scrollRatio} />
            <GoldDustPoints count={isLite ? 40 : 140} />
          </Canvas>
        </WebGLErrorBoundary>
      )}
    </div>
  );
}
