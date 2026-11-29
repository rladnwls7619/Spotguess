# SpotGuess — 사진 위치 추리 소셜 게임 (Step 4)

사진 한 장을 보고 어디서 찍은 사진인지 맞히는 글로벌 소셜 게임의 첫 화면 구현입니다.
`Next.js 16 (App Router, TypeScript) + Tailwind CSS 4 + PWA` 무료 스택으로 구성했습니다.

## 실행

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start   # 프로덕션 빌드 확인
```

Node.js 20.9 이상 필요 (검증: Node 26.13.1 / npm 11.20.0).

## 지금 동작하는 것

| 구분 | 상태 |
| --- | --- |
| 한/영 언어 전환 (헤더 + 프로필) | ✅ 동작 (`localStorage` 저장, `<html lang>` 갱신) |
| 모바일 반응형 (480px 기준 컬럼) | ✅ 동작 |
| PWA 기본 설정 | ✅ `manifest.json`, 아이콘, `theme-color`, 서비스 워커(프로덕션 등록) |
| 하단 고정 배너 광고 자리 | ✅ 예약 (`#ad-slot-bottom`, AdSense 심사 후 삽입) |
| 홈 피드 `/` | ✅ 샘플 문제 2개 + 체험 미리보기 |
| 라이트(4지선다) / 고수(지도 핀) 체험 | ✅ 홈에서 즉시 채점, 점수 표시 |
| 문제 풀이 `/play/[id]` | ✅ 모드 전환 → 제출 → 거리·점수 결과 |
| 업로드 / 랭킹 / 프로필 | ⏳ 화면 뼈대 (Step 5에서 Supabase 연결) |
| Supabase 스키마 | ✅ `supabase/schema.sql` |

## 폴더 구조

```
app/
  app/            페이지 (App Router)
    page.tsx        홈 피드
    play/[id]/      문제 풀이
    upload/ leaderboard/ profile/
    layout.tsx      메타데이터 · PWA · 언어 Provider
    globals.css     Tailwind v4 테마 토큰
  components/     Header, BottomDock(광고+탭), ModeDemo, MapBoard, PlayClient, SpotCard ...
  lib/            i18n(사전), geo(거리·배점), spots(샘플 데이터)
  public/         manifest.json, sw.js, 아이콘, 샘플 사진
  supabase/       schema.sql (profiles·spots·guesses·reports + RLS)
```

## 보안 설계 (정답 노출 방지)

- `spots` 테이블의 `answer_lat` / `answer_lng` / `answer_index` / `answer_name_*` 는
  **컬럼 단위 GRANT 로 클라이언트 조회를 막습니다**. `select *` 는 권한 오류가 나고,
  공개 컬럼만 명시해 조회해야 합니다 (예: `?select=id,image_url,teaser_ko,choices_json`).
- 채점은 Postgres 함수 `submit_guess()`(SECURITY DEFINER)에서만 수행합니다.
  클라이언트는 좌표나 정답 번호를 받지 않고, 결과(거리·점수·정답지명)만 돌려받습니다.
- 한 문제는 유저당 1회만 점수 인정(`unique (spot_id, user_id)`).
- 이미지는 업로드 전 브라우저에서 리사이징해 EXIF GPS 를 제거하는 흐름(Step 5 구현).

## Supabase 연결 (Step 5)

1. supabase.com 에서 프로젝트 생성 → SQL Editor 에서 `supabase/schema.sql` 전체 실행
2. Storage 에 `spot-images` 버킷 생성 (schema.sql 하단 주석 참고)
3. `.env.local` 작성

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

4. 홈/피드 데이터를 `public_spots`(공개 컬럼 조회) + `weekly_leaderboard` 뷰로 교체

## 다음 단계

- Leaflet + OpenStreetMap 실제 지도 (현재 `MapBoard` 는 체험용 스타일드 지도)
- Supabase Auth(이메일·소셜) 로그인, 사진 업로드(EXIF 추출/제거), AdSense 신청
- Vercel 배포 (`vercel --prod`, 환경변수 등록)
