"use client";

import dynamic from "next/dynamic";
import type { MapCanvasProps } from "@/features/map/MapCanvas";

const MapCanvas = dynamic(() => import("@/features/map/MapCanvas"), {
  ssr: false,
  loading: () => <div className="map-loading">Preparing the map…</div>,
});

export function MapLoader(props: MapCanvasProps) {
  return <MapCanvas {...props} />;
}
