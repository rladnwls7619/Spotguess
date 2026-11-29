"use client";

import { useRef, type PointerEvent } from "react";

export type MapPoint = { x: number; y: number };

type MapBoardProps = {
  picked: MapPoint | null;
  onPick?: (point: MapPoint) => void;
  answer?: MapPoint;
  revealed?: boolean;
  className?: string;
  label?: string;
};

/**
 * 무료 지도(OpenStreetMap + Leaflet) 연동 전, Step 4 체험용 스타일드 지도.
 * 좌표는 0~100% 비율로 다룬다.
 */
export default function MapBoard({
  picked,
  onPick,
  answer,
  revealed = false,
  className = "",
  label,
}: MapBoardProps) {
  const ref = useRef<HTMLDivElement>(null);

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!onPick || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    onPick({
      x: Math.min(100, Math.max(0, x)),
      y: Math.min(100, Math.max(0, y)),
    });
  }

  return (
    <div
      ref={ref}
      onPointerDown={handlePointerDown}
      role={onPick ? "button" : undefined}
      tabIndex={onPick ? 0 : undefined}
      aria-label={label}
      className={`relative select-none overflow-hidden rounded-2xl ring-1 ring-inset ring-black/5 ${
        onPick ? "cursor-crosshair" : ""
      } ${className}`}
    >
      <svg viewBox="0 0 400 250" className="h-full w-full" preserveAspectRatio="none" aria-hidden="true">
        <rect width="400" height="250" fill="#E9EEE6" />

        {/* 공원 */}
        <ellipse cx="308" cy="196" rx="78" ry="46" fill="#D8E8C9" />
        <ellipse cx="52" cy="146" rx="48" ry="32" fill="#D8E8C9" />
        <ellipse cx="196" cy="222" rx="40" ry="24" fill="#D8E8C9" />

        {/* 강 */}
        <path
          d="M-12 44 C 70 68 96 30 152 54 C 212 79 228 40 288 60 C 332 74 368 58 412 72"
          stroke="#B7D4EA"
          strokeWidth="23"
          fill="none"
          strokeLinecap="round"
        />

        {/* 도심 블록 */}
        <g stroke="#E2E8DC" strokeWidth="7" strokeLinecap="square" opacity="0.9">
          <path d="M30 96 H 170" />
          <path d="M30 112 H 150" />
          <path d="M215 92 H 372" />
          <path d="M215 112 H 340" />
          <path d="M60 176 H 150" />
          <path d="M60 198 H 120" />
          <path d="M244 132 H 360" />
          <path d="M244 152 H 330" />
        </g>

        {/* 일반 도로 */}
        <g stroke="#FFFFFF" strokeLinecap="round" fill="none">
          <path d="M-8 128 C 90 122 210 116 408 100" strokeWidth="8" />
          <path d="M118 -8 L 142 258" strokeWidth="7" />
          <path d="M262 -8 L 246 258" strokeWidth="6" />
          <path d="M-8 206 C 110 196 214 224 408 178" strokeWidth="6" />
          <path d="M330 -8 L 352 258" strokeWidth="5" />
        </g>

        {/* 간선도로 */}
        <path
          d="M-12 232 C 96 168 214 226 412 132"
          stroke="#F4D27A"
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
        />

        {/* 위경도 그리드 */}
        <g stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="0.9" strokeDasharray="3 6">
          <path d="M0 62 H400 M0 150 H400 M0 216 H400" />
          <path d="M70 0 V250 M175 0 V250 M300 0 V250" />
        </g>

        <rect width="400" height="250" fill="url(#vignette)" />
        <defs>
          <radialGradient id="vignette" cx="50%" cy="45%" r="75%">
            <stop offset="60%" stopColor="#000000" stopOpacity="0" />
            <stop offset="100%" stopColor="#1b1b3a" stopOpacity="0.07" />
          </radialGradient>
        </defs>
      </svg>

      {revealed && answer ? (
        <span
          className="absolute -translate-x-1/2 -translate-y-full drop-shadow-[0_4px_6px_rgba(20,20,43,0.35)]"
          style={{ left: `${answer.x}%`, top: `${answer.y}%` }}
        >
          <svg viewBox="0 0 24 34" className="h-6 w-4" aria-hidden="true">
            <path
              d="M12 0C5.4 0 0 5.3 0 11.9 0 20.8 12 34 12 34s12-13.2 12-22.1C24 5.3 18.6 0 12 0Z"
              fill="#3B2BD6"
            />
            <circle cx="12" cy="12" r="4.2" fill="#B4E61F" />
          </svg>
        </span>
      ) : null}

      {picked ? (
        <span
          className="absolute -translate-x-1/2 -translate-y-full drop-shadow-[0_4px_6px_rgba(20,20,43,0.28)]"
          style={{ left: `${picked.x}%`, top: `${picked.y}%` }}
        >
          <svg viewBox="0 0 24 34" className="h-6 w-4" aria-hidden="true">
            <path
              d="M12 0C5.4 0 0 5.3 0 11.9 0 20.8 12 34 12 34s12-13.2 12-22.1C24 5.3 18.6 0 12 0Z"
              fill="#E5455B"
            />
            <circle cx="12" cy="12" r="4.2" fill="#FFFFFF" />
          </svg>
        </span>
      ) : null}

      <div className="pointer-events-none absolute left-2.5 top-2.5 flex items-center gap-1 rounded-md bg-white/85 px-1.5 py-0.5 text-[9.5px] font-semibold text-ink-soft/80 backdrop-blur-sm">
        <span className="text-ink">N</span>
        <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" aria-hidden="true">
          <path d="M6 1 9 10 6 8.2 3 10Z" fill="#3B2BD6" />
        </svg>
      </div>

      <div className="pointer-events-none absolute bottom-2 left-2.5 flex items-center gap-1 rounded-md bg-white/85 px-1.5 py-0.5 text-[9px] font-medium text-ink-soft/80 backdrop-blur-sm">
        <span className="inline-block h-1.5 w-6 border-x border-b border-ink-soft/60" />
        200 km
      </div>
    </div>
  );
}
