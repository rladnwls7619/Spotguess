export type GpsPoint = { lat: number; lng: number };

type ExifEntry = { type: number; count: number; entry: number };

/**
 * JPEG 의 EXIF 블록에서 GPS 좌표만 아주 작게 읽어온다.
 * 외부 라이브러리 없이 APP1(Exif) 세그먼트를 직접 파싱한다.
 * 위치 정보를 못 찾으면 null.
 */
export function parseExifGps(buffer: ArrayBuffer): GpsPoint | null {
  const view = new DataView(buffer);
  if (view.byteLength < 4) return null;
  if (view.getUint16(0, false) !== 0xffd8) return null;

  let offset = 2;
  while (offset + 4 <= view.byteLength) {
    if (view.getUint8(offset) !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = view.getUint8(offset + 1);

    // SOI / TEM / RSTn 은 길이 필드가 없다
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      offset += 2;
      continue;
    }
    // 이미지 데이터 시작 또는 끝
    if (marker === 0xda || marker === 0xd9) break;

    if (offset + 4 > view.byteLength) break;
    const size = view.getUint16(offset + 2, false);
    if (size < 2) break;

    if (
      marker === 0xe1 &&
      offset + 10 <= view.byteLength &&
      view.getUint32(offset + 4, false) === 0x45786966 && // "Exif"
      view.getUint16(offset + 8, false) === 0x0000
    ) {
      return readTiffGps(view, offset + 10);
    }

    offset += 2 + size;
  }
  return null;
}

function readTiffGps(view: DataView, tiffStart: number): GpsPoint | null {
  if (tiffStart + 8 > view.byteLength) return null;

  const byteOrder = view.getUint16(tiffStart, false);
  if (byteOrder !== 0x4949 && byteOrder !== 0x4d4d) return null;
  const little = byteOrder === 0x4949;

  if (view.getUint16(tiffStart + 2, little) !== 42) return null;

  const ifd0Offset = view.getUint32(tiffStart + 4, little);
  if (!ifd0Offset) return null;

  const ifd0 = tiffStart + ifd0Offset;
  if (ifd0 + 2 > view.byteLength) return null;

  const ifd0Count = view.getUint16(ifd0, little);
  let gpsIfdOffset = 0;
  for (let i = 0; i < ifd0Count; i += 1) {
    const entry = ifd0 + 2 + i * 12;
    if (entry + 12 > view.byteLength) break;
    const tag = view.getUint16(entry, little);
    if (tag === 0x8825) {
      gpsIfdOffset = view.getUint32(entry + 8, little);
      break;
    }
  }
  if (!gpsIfdOffset) return null;

  const gpsIfd = tiffStart + gpsIfdOffset;
  if (gpsIfd + 2 > view.byteLength) return null;
  const gpsCount = view.getUint16(gpsIfd, little);

  const entries = new Map<number, ExifEntry>();
  for (let i = 0; i < gpsCount; i += 1) {
    const entry = gpsIfd + 2 + i * 12;
    if (entry + 12 > view.byteLength) break;
    const tag = view.getUint16(entry, little);
    entries.set(tag, {
      type: view.getUint16(entry + 2, little),
      count: view.getUint32(entry + 4, little),
      entry,
    });
  }

  const latRef = entries.has(1) ? readAscii(view, tiffStart, entries.get(1)!, little) : "N";
  const latEntry = entries.get(2);
  const lngRef = entries.has(3) ? readAscii(view, tiffStart, entries.get(3)!, little) : "E";
  const lngEntry = entries.get(4);
  if (!latEntry || !lngEntry) return null;

  const latParts = readRationals(view, tiffStart, latEntry, little);
  const lngParts = readRationals(view, tiffStart, lngEntry, little);
  if (latParts.length < 2 || lngParts.length < 2) return null;

  let lat = latParts[0] + latParts[1] / 60 + (latParts[2] ?? 0) / 3600;
  let lng = lngParts[0] + lngParts[1] / 60 + (lngParts[2] ?? 0) / 3600;
  if (latRef.toUpperCase() === "S") lat = -lat;
  if (lngRef.toUpperCase() === "W") lng = -lng;

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  if (lat === 0 && lng === 0) return null;

  return { lat, lng };
}

function valueOffset(view: DataView, tiffStart: number, entry: ExifEntry, little: boolean, totalSize: number) {
  return totalSize <= 4 ? entry.entry + 8 : tiffStart + view.getUint32(entry.entry + 8, little);
}

function readAscii(view: DataView, tiffStart: number, entry: ExifEntry, little: boolean): string {
  const start = valueOffset(view, tiffStart, entry, little, entry.count);
  let text = "";
  for (let i = 0; i < entry.count; i += 1) {
    if (start + i >= view.byteLength) break;
    const code = view.getUint8(start + i);
    if (code === 0) break;
    text += String.fromCharCode(code);
  }
  return text.trim();
}

function readRationals(view: DataView, tiffStart: number, entry: ExifEntry, little: boolean): number[] {
  const total = entry.count * 8;
  const start = valueOffset(view, tiffStart, entry, little, total);
  const out: number[] = [];
  for (let i = 0; i < entry.count; i += 1) {
    const at = start + i * 8;
    if (at + 8 > view.byteLength) break;
    const numerator = view.getUint32(at, little);
    const denominator = view.getUint32(at + 4, little);
    out.push(denominator === 0 ? 0 : numerator / denominator);
  }
  return out;
}

/** 사진 파일 앞부분(256KB)만 읽어 GPS 를 찾는다. */
export async function readGpsFromFile(file: File): Promise<GpsPoint | null> {
  try {
    const head = await file.slice(0, 256 * 1024).arrayBuffer();
    return parseExifGps(head);
  } catch {
    return null;
  }
}
