# SpotGuess — 사진 위치 추리 소셜 게임 (Step 5: 실서비스 연동)

사진 한 장을 보고 어디서 찍은 사진인지 맞히는 글로벌 소셜 게임입니다.
`Next.js 16 (App Router, TypeScript) + Tailwind CSS 4 + Supabase + Leaflet/OpenStreetMap` **무료 스택**으로 구성했습니다.

## 실행

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start   # 프로덕션 빌드 확인
```

Node.js 20.9 이상 필요 (검증: Node 26.13.1 / npm 11.20.0).

## 지금 동작하는 것 (Step 5)

| 구분 | 상태 |
| --- | --- |
| 한/영 언어 전환 (헤더 + 프로필) | ✅ `localStorage` 저장, `<html lang>` 갱신 |
| 모바일 반응형 (480px 기준 컬럼) | ✅ |
| PWA 기본 설정 | ✅ `manifest.json`, 아이콘, `theme-color`, 서비스 워커(프로덕션 등록) |
| 하단 고정 배너 광고 자리 | ✅ 예약 (`#ad-slot-bottom`, AdSense 심사 후 삽입) |
| 이메일 회원가입·로그인·로그아웃 | ✅ Supabase Auth (`signUp` / `signInWithPassword` / `onAuthStateChange`) |
| 프로필 | ✅ 닉네임 변경, 누적 점수·레벨·정답 수·올린 문제 수 |
| 프로필 아카이브 | ✅ [내가 올린 사진] 탭(썸네일·제목·참여자 수·작성 시간·삭제) · [내가 푼 문제] 탭(모드·획득 점수·정답 여부/거리), 빈 상태 안내 + 바로가기 |
| 홈 피드 `/` | ✅ `spots` 공개 컬럼 조회 + 샘플 문제 fallback, 최신/인기 탭 |
| 문제 풀이 `/play/[id]` | ✅ DB 문제 조회, 라이트(4지선다 100P)·고수(지도 핀 최대 1,000P) |
| 실제 채점 | ✅ `submit_guess` RPC (로그인) / `preview_guess` (비로그인 체험) |
| 실제 세계 지도 | ✅ Leaflet + OpenStreetMap 타일, 실패 시에도 핀 찍기 유지 |
| 사진 업로드 `/upload` | ✅ EXIF GPS 자동 추출 → Canvas 재인코딩(EXIF 제거) → Storage 업로드 → `spots` insert |
| 4지선다 자동 생성 | ✅ `lib/placePool.ts` 한/영 지명 177개 풀에서 오답 3개 + 무작위 순서, `🎲 보기 다시 뽑기`·`✏️ 보기 직접 수정` |
| 정답 이름 자동 추천 | ✅ 지도 핀/EXIF GPS → `/api/reverse-geocode` (OpenStreetMap Nominatim 프록시, 무료·1초 간격·24시간 캐시) |
| 랭킹 `/leaderboard` | ✅ 주간(`weekly_leaderboard`)·전체(`all_time_leaderboard`) 뷰 + 샘플 fallback |
| 결과 공유 `/play/[id]` | ✅ 결과 카드의 **결과 공유하기** — 점수·티어·오차 + 경쟁심 자극 한/영 문구를 담아 `navigator.share`(모바일 공유 시트) → 실패/미지원 시 클립보드 복사 + 토스트 |
| 공유 썸네일(OG) | ✅ `/play/[id]/opengraph-image` 동적 카드(문제 사진·제목·도전 문구, 1200×630) + 홈 `/opengraph-image`, `generateMetadata` 로 `og:title`·`og:description`·`twitter:card` 보강 |
| DB 미설정/빈 상태 | ✅ 500 없이 샘플 문제·샘플 랭킹으로 동작 |

## Supabase 설정 (한 번만)

1. 프로젝트 생성 후 **SQL Editor** 에서 `supabase/schema.sql` 전체를 실행합니다.
   - 테이블 4개(`profiles`·`spots`·`guesses`·`reports`), RLS, 컬럼 권한
   - 채점 함수 `submit_guess` / `preview_guess`
   - 랭킹 뷰 `weekly_leaderboard` / `all_time_leaderboard`
   - **Storage 버킷 `spot-images`(public) 와 `storage.objects` 정책까지 함께 생성**
2. `.env.local` 작성 (Git 에 커밋되지 않음 — `.gitignore` 의 `.env*.local`):

```
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<publishable / anon key>
```

3. Vercel 에 배포할 경우 **Project Settings → Environment Variables** 에 같은 두 값을 넣고 재배포합니다.
4. Supabase **Authentication → URL Configuration** 의 `Site URL` / `Redirect URLs` 에 실제 배포 주소
   (예: `https://spotguess.vercel.app`)를 넣습니다. 인증 메일 링크가 이 주소의 `/profile` 로 돌아옵니다.
5. 이 프로젝트는 이메일 인증(`mailer_autoconfirm = false`)이 켜져 있습니다. 가입 후 메일함(스팸함 포함)의
   인증 링크를 눌러야 로그인됩니다. 무료 플랜은 인증 메일 발송 횟수 제한이 있으니 반복 가입은 피하세요.

## 폴더 구조

```
app/
  app/            페이지 (App Router)
    page.tsx        홈 피드
    play/[id]/      문제 풀이
    upload/ leaderboard/ profile/
    api/reverse-geocode/  Nominatim 역지오코딩 프록시 (지명 자동 추천)
    layout.tsx      메타데이터 · PWA · 언어/인증 Provider · Leaflet CSS
    globals.css     Tailwind v4 테마 토큰
  components/     Header, BottomDock(광고+탭), ModeDemo, MapBoard, PlayClient, SpotCard, AuthProvider ...
  lib/            supabase(클라이언트), db(조회·RPC·업로드), exif(GPS 파싱), image(EXIF 제거), placePool(4지선다 지명 풀), i18n, geo, spots
  public/         manifest.json, sw.js, 아이콘, 샘플 사진
  assets/fonts/   OG 썸네일용 한글 폰트(Noto Sans KR, OFL) — satori 는 시스템 폰트를 쓰지 않음
  supabase/       schema.sql (표·뷰·함수·RLS·Storage 정책)
```

## 보안 설계 (정답 노출 방지)

- `spots` 의 `answer_lat` / `answer_lng` / `answer_index` / `answer_name_*` 는
  **컬럼 단위 GRANT 로 클라이언트 조회를 막습니다**. `select *` 는 권한 오류가 나고,
  공개 컬럼만 명시해 조회해야 합니다.
- 채점은 Postgres 함수 `submit_guess()`(SECURITY DEFINER)에서만 수행하며,
  한 문제는 유저당 1회만 점수 인정(`unique (spot_id, user_id)`).
- 비로그인 체험 채점 `preview_guess()` 는 **라이트(4지선다)만** 허용하고
  정답 이름·좌표를 돌려주지 않습니다. (거리 탐색으로 정답을 알아내는 우회 차단)
- 사진은 브라우저에서 Canvas 로 다시 그려 JPEG 로 인코딩하므로
  촬영 위치(GPS)·기기 정보(EXIF)가 업로드 파일에 남지 않습니다.
- Storage 쓰기·삭제는 로그인 유저의 `auth.uid()` 폴더에만 허용됩니다.

## 다음 단계

- AdSense 신청·배너 삽입, 개인정보처리방침/이용약관
- 소셜 로그인(Google/Apple), 신고·검수 화면
- Vercel 프로덕션 배포·실사용 테스트 — ✅ 완료 (`https://spotguess.vercel.app`)

## Step 6 계획 — 포인트 활용

지금은 점수가 랭킹 표시용이지만, Step 6 에서는 모은 점수를 실제로 쓸 수 있게 만듭니다.

| 아이디어 | 내용 |
| --- | --- |
| 힌트권 | 포인트로 힌트 한 줄 더 보기 (고수 모드는 반경 힌트) |
| 오답 지우기 | 틀린 문제를 포인트로 한 번 더 도전 |
| 프로필 배지 | 누적 점수·연속 정답으로 배지 획득, 프로필에 전시 |
| 내 사진 부스트 | 내가 올린 문제를 포인트로 피드 상단에 노출 |

포인트 차감은 서버 함수(SECURITY DEFINER)에서만 처리해 클라이언트 조작을 막고,
지급·차감 내역은 별도 ledger 테이블로 남기는 방향으로 설계합니다.
