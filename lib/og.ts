import { readFile } from "node:fs/promises";
import path from "node:path";

/**
 * OG 썸네일 전용 한글 폰트 (Noto Sans KR, SIL OFL — assets/fonts/OFL.txt).
 * satori 는 시스템 폰트를 쓰지 않으므로 폰트 파일을 직접 넣어 줘야 한글이 깨지지 않는다.
 * 파일이 번들에서 빠진 경우에도 썸네일이 죽지 않도록 배포 주소에서 한 번 더 받아 온다.
 */
const FONT_FILE = path.join(process.cwd(), "assets", "fonts", "NotoSansKR-Bold-OG.ttf");

let cached: ArrayBuffer | null = null;

export async function loadOgFont(): Promise<ArrayBuffer> {
  if (cached) return cached;
  try {
    const file = await readFile(FONT_FILE);
    cached = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer;
  } catch {
    // 배포 번들에서 폰트 파일 추적이 빠진 경우를 위한 최후 수단 (공개 저장소의 같은 파일)
    const res = await fetch(
      "https://raw.githubusercontent.com/rladnwls7619/Spotguess/main/assets/fonts/NotoSansKR-Bold-OG.ttf"
    );
    if (!res.ok) throw new Error(`og font unavailable: ${res.status}`);
    cached = await res.arrayBuffer();
  }
  return cached;
}

export const OG_FONT = { name: "NotoKR", weight: 400 as const, style: "normal" as const };

/** 카드에 넣을 제목을 한두 줄에 맞게 줄인다. */
export function clampTitle(title: string, max = 40): string {
  const text = title.trim();
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}
