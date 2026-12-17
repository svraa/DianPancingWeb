"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { RecommendedLocationResult } from "@/lib/fishing-spots-data";

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export default function FishingSpotMap({
  spots,
  selectedSpotId,
  onSelectSpot,
}: {
  spots: RecommendedLocationResult[];
  selectedSpotId: string | null;
  onSelectSpot?: (spotId: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());

  useEffect(() => {
    const el = containerRef.current;
    if (!el || spots.length === 0) return;

    const first = spots[0];
    const map = L.map(el, {
      center: [first.lat, first.lng],
      zoom: 10,
      scrollWheelZoom: false,
    });
    mapInstanceRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 18,
    }).addTo(map);

    const bounds = L.latLngBounds([]);
    const markerMap = new Map<string, L.Marker>();

    spots.forEach((spot, index) => {
      const icon = L.divIcon({
        className: "dianpancing-map-pin",
        html: `<div style="display:flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:9999px;background:#0B2A3C;border:3px solid #F7941D;color:#FFFFFF;font-weight:800;font-size:12px;box-shadow:0 4px 12px rgba(11,42,60,0.35);cursor:pointer;">${
          index + 1
        }</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -14],
      });

      const popupHtml = `
        <div style="min-width:200px;font-family:sans-serif;line-height:1.4;">
          <p style="margin:0;font-size:11px;font-weight:700;color:#0E6B7B;text-transform:uppercase;">${escapeHtml(
            spot.jenisPerairan
          )}</p>
          <p style="margin:3px 0 4px;font-size:14px;font-weight:800;color:#0B2A3C;">${escapeHtml(
            spot.nama
          )}</p>
          <p style="margin:0 0 6px;font-size:11px;color:#475569;">${escapeHtml(
            spot.area
          )}</p>
          <p style="margin:0;font-size:11px;color:#0B2A3C;"><strong>Potensi:</strong> ${escapeHtml(
            spot.potensiIkan.join(", ")
          )}</p>
        </div>
      `;

      const marker = L.marker([spot.lat, spot.lng], { icon })
        .addTo(map)
        .bindPopup(popupHtml);

      marker.on("click", () => {
        onSelectSpot?.(spot.id);
      });

      markerMap.set(spot.id, marker);
      bounds.extend([spot.lat, spot.lng]);
    });

    markersRef.current = markerMap;

    if (spots.length === 1) {
      map.setView([first.lat, first.lng], 12);
    } else if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [45, 45], maxZoom: 12 });
    }

    const firstMarker = markerMap.get(first.id);
    firstMarker?.openPopup();

    return () => {
      markersRef.current.clear();
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [spots, onSelectSpot]);

  useEffect(() => {
    if (!selectedSpotId || !mapInstanceRef.current) return;
    const marker = markersRef.current.get(selectedSpotId);
    if (marker) {
      const ll = marker.getLatLng();
      mapInstanceRef.current.flyTo(ll, 12, { duration: 0.6 });
      marker.openPopup();
    }
  }, [selectedSpotId]);

  return (
    <div className="overflow-hidden rounded-2xl border border-[#CBDCE4] bg-[#EAF4F8] shadow-xs">
      <div
        ref={containerRef}
        className="h-[320px] w-full sm:h-[380px]"
        aria-label="Peta interaktif lokasi memancing rekomendasi"
      />
    </div>
  );
}
