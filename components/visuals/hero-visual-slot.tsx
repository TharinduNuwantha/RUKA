"use client";

import dynamic from "next/dynamic";
import { BarberStaticEmblem } from "./barber-static-emblem";

const LazyBarber3D = dynamic(
  () => import("./barber-heritage-3d").then((m) => m.BarberHeritage3D),
  {
    ssr: false,
    loading: () => <BarberStaticEmblem />,
  }
);

export function HeroVisualSlot() {
  return <LazyBarber3D />;
}
