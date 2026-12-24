"use client";

import { useEffect } from "react";
import { CircleMarker, MapContainer, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet";
import { mapConfig } from "@/config/map.config";
import { getIncidentStatusPresentation } from "@/features/incidents/types";
import type { PublicIncident } from "@/features/incidents/types";

export interface MapCanvasProps {
  center: [number, number];
  incidents?: PublicIncident[];
  onPositionChange?: (position: [number, number]) => void;
  onIncidentSelect?: (incident: PublicIncident) => void;
  selectedPosition?: [number, number] | null;
}

function MapClickHandler({
  onPositionChange,
}: {
  onPositionChange?: (position: [number, number]) => void;
}) {
  useMapEvents({
    click(event) {
      onPositionChange?.([event.latlng.lat, event.latlng.lng]);
    },
  });

  return null;
}

function MapViewport({ center }: { center: [number, number] }) {
  const map = useMap();

  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);

  return null;
}

export default function MapCanvas({
  center,
  incidents = [],
  onPositionChange,
  onIncidentSelect,
  selectedPosition,
}: MapCanvasProps) {
  return (
    <MapContainer center={center} className="leaflet-map" scrollWheelZoom zoom={14} zoomControl>
      <TileLayer attribution={mapConfig.attribution} url={mapConfig.tileUrl} />
      <MapViewport center={center} />
      <MapClickHandler onPositionChange={onPositionChange} />
      {selectedPosition ? (
        <CircleMarker
          center={selectedPosition}
          pathOptions={{ color: "#0d7f69", fillColor: "#16a085", fillOpacity: 0.9 }}
          radius={9}
        >
          <Popup>Selected hazard location</Popup>
        </CircleMarker>
      ) : null}
      {incidents.map((incident) => {
        const presentation = getIncidentStatusPresentation(incident.status);
        const color = {
          red: "#cf493d",
          amber: "#d48a22",
          blue: "#3278b9",
          green: "#258266",
        }[presentation.tone];

        return (
          <CircleMarker
            center={[incident.latitude, incident.longitude]}
            eventHandlers={{
              click: () => onIncidentSelect?.(incident),
            }}
            key={incident.tracking_id}
            pathOptions={{ color, fillColor: color, fillOpacity: 0.9, weight: 2 }}
            radius={9}
          >
            <Popup>
              <div className="map-popup">
                <strong>{incident.tracking_id}</strong>
                <span>{presentation.label}</span>
                <a href={`/track/${encodeURIComponent(incident.tracking_id)}`}>View report</a>
              </div>
            </Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}
