/** 브라우저에서 사진을 다시 그려 EXIF(촬영 위치·기기 정보)를 완전히 지운 JPEG 로 만든다. */

export type PreparedImage = {
  blob: Blob;
  width: number;
  height: number;
};

type Drawable = ImageBitmap | HTMLImageElement;

async function loadDrawable(file: File): Promise<Drawable> {
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch {
      /* 일부 브라우저는 옵션을 지원하지 않는다 */
    }
    try {
      return await createImageBitmap(file);
    } catch {
      /* HEIC 등 디코딩 불가 → 아래 Image 로 한 번 더 시도 */
    }
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    return await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("decode_failed"));
      image.src = objectUrl;
    });
  } finally {
    // 이미지가 메모리에 올라간 뒤 해제해도 drawImage 는 동작한다
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  }
}

/**
 * 캔버스에 새로 그린 뒤 JPEG 로 인코딩하므로
 * 원본의 EXIF/GPS/기기 정보가 결과 파일에 남지 않는다.
 */
export async function prepareJpeg(
  file: File,
  { maxSide = 1600, quality = 0.88 }: { maxSide?: number; quality?: number } = {}
): Promise<PreparedImage> {
  const source = await loadDrawable(file);
  const sourceWidth = "width" in source ? source.width : 0;
  const sourceHeight = "height" in source ? source.height : 0;
  if (!sourceWidth || !sourceHeight) throw new Error("decode_failed");

  const scale = Math.min(1, maxSide / Math.max(sourceWidth, sourceHeight));
  const width = Math.max(1, Math.round(sourceWidth * scale));
  const height = Math.max(1, Math.round(sourceHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas_unavailable");
  ctx.drawImage(source, 0, 0, width, height);

  if ("close" in source && typeof source.close === "function") {
    source.close();
  }

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", quality)
  );
  if (!blob) throw new Error("encode_failed");

  return { blob, width, height };
}
