"use client";

import { useEffect, useRef, useState } from "react";
import type { Map as LeafletMap, Marker as LeafletMarker } from "leaflet";
import type { LatLng } from "@/lib/geo";
import { useLang } from "./LangProvider";

type MapBoardProps = {
  picked: LatLng | null;
  onPick?: (point: LatLng) => void;
  answer?: LatLng | null;
  revealed?: boolean;
  /** 지도 중심 (사진 GPS 등으로 바뀌면 부드럽게 이동한다) */
  center?: LatLng;
  zoom?: number;
  /** center 가 바뀔 때 이동할 최소 확대 단계 (기본 9) */
  centerZoom?: number;
  className?: string;
  label?: string;
};

const WORLD_CENTER: LatLng = { lat: 20, lng: 10 };
const DEFAULT_ZOOM = 2;

function pinSvg(color: string, dot = "#ffffff"): string {
  return `<svg viewBox="0 0 24 34" width="26" height="34" aria-hidden="true" style="filter: drop-shadow(0 3px 4px rgba(20,20,43,0.35));">
    <path d="M12 0C5.4 0 0 5.3 0 11.9 0 20.8 12 34 12 34s12-13.2 12-22.1C24 5.3 18.6 0 12 0Z" fill="${color}"/>
    <circle cx="12" cy="12" r="4.2" fill="${dot}"/>
  </svg>`;
}

/**
 * 실제 세계 지도 (Leaflet + OpenStreetMap).
 * 타일 로딩이 실패해도 지도 객체와 핀 찍기는 계속 동작한다.
 */
export default function MapBoard({
  picked,
  onPick,
  answer,
  revealed = false,
  center,
  zoom = DEFAULT_ZOOM,
  centerZoom = 9,
  className = "",
  label,
}: MapBoardProps) {
  const { t } = useLang();
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const tileLayerRef = useRef<unknown>(null);
  const pickMarkerRef = useRef<LeafletMarker | null>(null);
  const answerMarkerRef = useRef<LeafletMarker | null>(null);
  const onPickRef = useRef(onPick);
  const lastCenterRef = useRef<string>("");
  const [failed, setFailed] = useState<string | null>(null);
  const [ready, setReady] = useState(0);

  onPickRef.current = onPick;

  // 지도 생성 (한 번만)
  useEffect(() => {
    let disposed = false;
    let map: LeafletMap | null = null;
    let observer: ResizeObserver | null = null;

    (async () => {
      try {
        const mod = await import("leaflet");
        const L = mod.default ?? mod;
        if (disposed || !containerRef.current) return;

        const start = center ?? WORLD_CENTER;
        lastCenterRef.current = `${start.lat.toFixed(5)},${start.lng.toFixed(5)}`;

        map = L.map(containerRef.current, {
          center: [start.lat, start.lng],
          zoom,
          minZoom: 2,
          maxZoom: 19,
          worldCopyJump: true,
          zoomControl: true,
          attributionControl: true,
        });
        mapRef.current = map;

        const tiles = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        });
        tileLayerRef.current = tiles;

        let errors = 0;
        tiles.on("tileerror", () => {
          errors += 1;
          if (errors >= 2) setFailed("tiles");
        });
        tiles.addTo(map);

        map.on("click", (event) => {
          onPickRef.current?.({ lat: event.latlng.lat, lng: event.latlng.lng });
        });

        // 컨테이너 크기가 늦게 잡히는 경우(모바일) 대비
        window.setTimeout(() => map?.invalidateSize(), 120);
        observer = new ResizeObserver(() => map?.invalidateSize());
        observer.observe(containerRef.current);
        setReady((value) => value + 1);
      } catch {
        if (!disposed) setFailed("load");
      }
    })();

    return () => {
      disposed = true;
      observer?.disconnect();
      pickMarkerRef.current = null;
      answerMarkerRef.current = null;
      tileLayerRef.current = null;
      if (map) {
        map.remove();
        map = null;
      }
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 중심 이동
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !center) return;
    const key = `${center.lat.toFixed(5)},${center.lng.toFixed(5)}`;
    if (key === lastCenterRef.current) return;
    lastCenterRef.current = key;
    map.flyTo([center.lat, center.lng], Math.max(map.getZoom(), centerZoom), { duration: 0.8 });
  }, [center, centerZoom, ready]);

  // 내 핀
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const map = mapRef.current;
      if (!map) return;
      const L = (await import("leaflet")).default;
      if (cancelled) return;

      if (!picked) {
        pickMarkerRef.current?.remove();
        pickMarkerRef.current = null;
        return;
      }

      const icon = L.divIcon({
        className: "",
        html: pinSvg("#E5455B"),
        iconSize: [26, 34],
        iconAnchor: [13, 34],
      });

      if (!pickMarkerRef.current) {
        pickMarkerRef.current = L.marker([picked.lat, picked.lng], { icon, keyboard: false }).addTo(map);
      } else {
        pickMarkerRef.current.setLatLng([picked.lat, picked.lng]);
        pickMarkerRef.current.setIcon(icon);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [picked, ready]);

  // 정답 핀
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const map = mapRef.current;
      if (!map) return;
      const L = (await import("leaflet")).default;
      if (cancelled) return;

      if (!revealed || !answer) {
        answerMarkerRef.current?.remove();
        answerMarkerRef.current = null;
        return;
      }

      const icon = L.divIcon({
        className: "",
        html: pinSvg("#3B2BD6", "#B4E61F"),
        iconSize: [26, 34],
        iconAnchor: [13, 34],
      });

      if (!answerMarkerRef.current) {
        answerMarkerRef.current = L.marker([answer.lat, answer.lng], { icon, keyboard: false, zIndexOffset: 200 }).addTo(map);
      } else {
        answerMarkerRef.current.setLatLng([answer.lat, answer.lng]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [revealed, answer, ready]);

  return (
    <div
      className={`relative isolate overflow-hidden rounded-2xl bg-[#e9eee6] ring-1 ring-inset ring-black/5 ${className}`}
      aria-label={label}
    >
      <div
        ref={containerRef}
        className="h-full w-full"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(20,20,43,0.05) 0 1px, transparent 1px 48px), repeating-linear-gradient(90deg, rgba(20,20,43,0.05) 0 1px, transparent 1px 48px)",
        }}
      />

      {failed ? (
        <div className="pointer-events-none absolute inset-x-2 top-2 rounded-lg bg-amber-50/95 px-2.5 py-1.5 text-[10.5px] font-semibold text-amber-800 ring-1 ring-amber-200">
          {failed === "load" ? t("map.loadFailed") : t("map.tilesFailed")}
        </div>
      ) : null}
    </div>
  );
}
