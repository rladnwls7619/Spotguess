import { headers } from "next/headers";
import UploadClient from "@/components/UploadClient";
import { parseGeoHint } from "@/lib/geoHint";

/**
 * 사진 올리기 화면.
 * 지도 기본 중심은 접속자 IP(Vercel 헤더) 기준으로 잡고, 브라우저 GPS 는
 * 사용자가 '내 위치로' 버튼을 눌렀을 때만 요청한다.
 */
export const dynamic = "force-dynamic";

export default async function UploadPage() {
  const headerList = await headers();
  return <UploadClient initialGeoHint={parseGeoHint(headerList)} />;
}
