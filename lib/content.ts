import type { Lang } from "./i18n";

/**
 * 사이트 안내 문서(소개·게임 방법·FAQ·약관·문의).
 *
 * 왜 lib 에 두는가:
 *  - 화면(서버·클라이언트)과 sitemap·메타데이터가 같은 문구를 쓰도록 한 곳에 모은다.
 *  - 한국어/영어를 같은 구조로 나란히 두어 한쪽만 고치는 실수를 줄인다.
 *  - 문장은 "게시자 콘텐츠"로 읽히도록 실제 정보(규칙·계산식·출처·연락처)를 담는다.
 */

export type L = Record<Lang, string>;

export type DocBlock =
  | { kind: "p"; text: L }
  | { kind: "h3"; text: L }
  | { kind: "ul"; items: L[] }
  | { kind: "ol"; items: L[] }
  | { kind: "table"; head: L[]; rows: L[][]; note?: L }
  | { kind: "note"; text: L };

export type DocSection = {
  id: string;
  heading: L;
  blocks: DocBlock[];
};

export type Doc = {
  slug: string;
  title: L;
  subtitle: L;
  /** 제목 아래 도입 문단 */
  intro: L[];
  sections: DocSection[];
  updated?: L;
};

export const CONTACT_EMAIL = "rladnwls7619@gmail.com";

/* ------------------------------------------------------------------ */
/* /about                                                              */
/* ------------------------------------------------------------------ */

export const aboutDoc: Doc = {
  slug: "about",
  title: { ko: "SpotGuess 소개", en: "About SpotGuess" },
  subtitle: {
    ko: "사진 한 장으로 떠나는 위치 추리 게임",
    en: "A location guessing game you play with a single photo",
  },
  intro: [
    {
      ko: "SpotGuess는 사진 한 장을 보고 '이 사진은 어디서 찍었을까'를 맞히는 웹 게임입니다. 설치할 것도, 회원가입부터 해야 하는 것도 아닙니다. 주소를 열면 바로 첫 문제가 나오고, 4지선다로 가볍게 풀 수도 있고 지도 위에 핀을 찍어 고수처럼 겨룰 수도 있습니다. 같은 사진으로 친구와 점수를 비교하는 것이 이 게임의 가장 큰 재미입니다.",
      en: "SpotGuess is a web game about looking at one photo and working out where it was taken. There is nothing to install and no sign-up wall before your first round: open the address, and the first spot is already there. You can play casually with four choices, or drop a pin on the map and compete like an expert. The real fun is comparing scores with a friend on the very same photo.",
    },
    {
      ko: "여행 사진을 찍어 두고도 그 장소의 이름을 잊는 일이 많습니다. 사진은 남았는데 이야기는 사라지는 셈이죠. SpotGuess는 그 사진에 다시 질문을 붙입니다. 이 사진 속 골목은 어느 도시인지, 저 지붕과 창문은 어느 나라의 것인지 스스로에게 물어보는 동안 사진은 다시 여행이 됩니다. 정답을 맞히고 나면 명소 도감에서 그곳의 배경과 사진 출처까지 읽을 수 있습니다.",
      en: "We take hundreds of travel photos and forget the names of the places in them. The picture stays, the story goes. SpotGuess puts a question back onto the photo: which city is this alley in, which country builds roofs and windows like that. Asking that question turns the photo back into a trip. Once you answer, the spot guide gives you the background of the place and the credit for the photo.",
    },
  ],
  sections: [
    {
      id: "why",
      heading: { ko: "왜 만들었나요", en: "Why we built it" },
      blocks: [
        {
          kind: "p",
          text: {
            ko: "만든 사람은 프로그래밍을 전공하지 않은 직장인입니다. 낮에는 회사에서 일하고, 저녁과 주말에 조금씩 배우면서 이 서비스를 만들고 있습니다. 거창한 투자나 개발팀이 아니라, 한 사람이 '내가 직접 쓸 만한 작은 게임'을 목표로 시작한 프로젝트입니다. 그래서 화면은 단순하고, 규칙은 짧고, 광고는 게임을 가리지 않는 하단 배너 하나로 제한했습니다.",
            en: "SpotGuess is built by an office worker who did not study computer science. He works during the day and builds this service in the evenings and on weekends, learning as he goes. There is no investment round and no development team: it started as one person's attempt to make a small game worth playing. That is why the screens are simple, the rules are short, and the advertising is a single bottom banner that never covers the game.",
          },
        },
        {
          kind: "p",
          text: {
            ko: "지도와 사진이 넘치는 시대인데, 정작 '여기가 어디인지' 스스로에게 묻는 놀이는 줄었습니다. 위치 추리 게임을 하려면 앱을 설치하고 계정을 만들어야 하는 경우가 많았습니다. 링크 하나로 바로 시작하고, 카카오톡이나 문자로 친구를 부를 수 있는 가벼운 버전을 만들고 싶었습니다.",
            en: "We live surrounded by maps and photos, yet we rarely ask ourselves where a place actually is. Most location games ask you to install an app and create an account first. We wanted something lighter: one link to start, and a score you can send to a friend over any messenger.",
          },
        },
      ],
    },
    {
      id: "how",
      heading: { ko: "어떻게 동작하나요", en: "How it works" },
      blocks: [
        {
          kind: "ul",
          items: [
            {
              ko: "문제는 사진 한 장과 제목·힌트로 이루어집니다. 정답 좌표는 서버에만 저장되고 브라우저로 내려오지 않습니다.",
              en: "Each spot is one photo plus a title and a hint. The answer coordinates stay on the server and are never sent to the browser.",
            },
            {
              ko: "라이트 모드는 4지선다, 고수 모드는 지도 핀입니다. 채점은 서버에서 거리(대권 거리)로 계산합니다.",
              en: "Casual mode offers four choices; expert mode uses a map pin. Scoring happens on the server and is based on great-circle distance.",
            },
            {
              ko: "사진을 올릴 때 촬영 위치·기기 정보(EXIF)는 브라우저에서 읽은 뒤 지우고 저장합니다. GPS는 정답 좌표를 채우는 데만 쓰입니다.",
              en: "When you upload a photo, camera location and device metadata (EXIF) are read in the browser and stripped before saving. GPS is used only to fill in the answer coordinates.",
            },
            {
              ko: "점수와 랭킹은 주간·전체 두 가지로 나뉘고, 로그인한 사용자에게만 저장됩니다. 비로그인 상태에서는 체험 2판까지 점수와 정답을 볼 수 있습니다.",
              en: "Scores are ranked weekly and all-time, and are saved only for signed-in players. Without an account you can still play two practice rounds with scores and answers.",
            },
          ],
        },
      ],
    },
    {
      id: "free",
      heading: { ko: "무료로 운영합니다", en: "Free to play, cheap to run" },
      blocks: [
        {
          kind: "p",
          text: {
            ko: "SpotGuess는 유료 결제나 구독이 없습니다. 서버는 Supabase와 Vercel의 무료 요금제로 운영하고, 사진은 위키미디어 공용의 자유 라이선스 사진과 이용자가 직접 올린 사진을 씁니다. 운영비는 화면 아래에 붙는 배너 광고(Google AdSense)로 충당합니다. 광고는 게임 화면을 가리지 않도록 본문이 있는 안내 페이지와 홈 화면 아래쪽에만 두었고, 로그인·업로드·플레이·오류 화면에는 넣지 않습니다.",
            en: "SpotGuess has no paid plans and no subscription. It runs on the free tiers of Supabase and Vercel, and the photos come from freely licensed Wikimedia Commons files and from players who upload their own. Running costs are covered by a single bottom banner (Google AdSense). Ads are limited to text-rich pages and the bottom of the home screen; they do not appear on sign-in, upload, play or error screens.",
          },
        },
      ],
    },
    {
      id: "next",
      heading: { ko: "앞으로의 계획", en: "What comes next" },
      blocks: [
        {
          kind: "ul",
          items: [
            {
              ko: "명소 도감을 더 넓히고, 도시별·대륙별 문제 묶음을 만드는 것.",
              en: "Expanding the spot guide and adding themed packs by city and continent.",
            },
            {
              ko: "주간 랭킹에 시즌 개념을 넣고, 정답을 맞힐수록 쌓이는 포인트로 힌트권 같은 보상을 주는 것.",
              en: "Seasonal weekly rankings, plus points you earn for correct answers and spend on rewards such as hint tickets.",
            },
            {
              ko: "친구와 같은 문제를 같은 조건에서 푸는 1:1 대결 모드.",
              en: "A head-to-head mode where friends play the same spot under the same conditions.",
            },
            {
              ko: "올린 사진이 많아지면 지역·난이도별로 골라 풀 수 있는 필터.",
              en: "Filters by region and difficulty once more players start uploading photos.",
            },
          ],
        },
        {
          kind: "p",
          text: {
            ko: "기능을 늘리는 것보다 지금 있는 것이 확실히 동작하게 만드는 쪽을 먼저 봅니다. 오류 제보나 제안은 언제든 환영합니다. 아래 문의 페이지에 적힌 메일로 보내 주세요.",
            en: "We prefer making what exists work reliably over adding features quickly. Bug reports and ideas are always welcome through the address on the contact page.",
          },
        },
      ],
    },
    {
      id: "maker",
      heading: { ko: "만든 사람", en: "Who makes it" },
      blocks: [
        {
          kind: "p",
          text: {
            ko: "기획·개발·운영을 한 사람이 맡고 있습니다. 기술 구성은 Next.js(앱 라우터)와 Tailwind CSS, Supabase(로그인·데이터베이스·사진 저장), Vercel(배포)입니다. 위치 이름은 OpenStreetMap Nominatim 역지오코딩을 쓰고, 지도 타일은 OpenStreetMap 기여자들이 만든 것을 사용합니다. 문의: ",
            en: "Planning, development and operation are handled by one person. The stack is Next.js (App Router) with Tailwind CSS, Supabase for auth, database and photo storage, and Vercel for deployment. Place names come from OpenStreetMap Nominatim reverse geocoding, and map tiles come from OpenStreetMap contributors. Contact: ",
          },
        },
      ],
    },
  ],
  updated: { ko: "최종 수정: 2026년 12월 9일", en: "Last updated: December 9, 2026" },
};

/* ------------------------------------------------------------------ */
/* /how-to-play                                                        */
/* ------------------------------------------------------------------ */

export const howToPlayDoc: Doc = {
  slug: "how-to-play",
  title: { ko: "게임 방법과 점수 계산", en: "How to play and how scoring works" },
  subtitle: {
    ko: "규칙은 세 줄, 점수는 거리로 결정됩니다",
    en: "Three rules, and the score depends on distance",
  },
  intro: [
    {
      ko: "SpotGuess의 규칙은 단순합니다. 사진 한 장을 보고, 어디서 찍었는지 고르거나 지도에 핀을 찍으면 끝입니다. 이 페이지에서는 두 가지 플레이 방식과 점수가 어떻게 계산되는지, 그리고 사진에서 어떤 단서를 읽으면 정답에 가까워지는지 정리했습니다. 처음 방문했다면 3분만 읽어 보세요. 같은 사진에서도 점수가 두 배 가까이 차이 나는 요령이 담겨 있습니다.",
      en: "The rules of SpotGuess are simple: look at a photo, then either pick one of four answers or drop a pin on the map. This page explains both modes, how the score is calculated, and which clues in a photo move you closer to the answer. If this is your first visit, three minutes here is worth it — the same photo can be worth nearly twice as many points once you know what to look for.",
    },
  ],
  sections: [
    {
      id: "start",
      heading: { ko: "1. 시작하기", en: "1. Getting started" },
      blocks: [
        {
          kind: "ol",
          items: [
            {
              ko: "홈 화면의 '지금 올라온 문제'에서 마음에 드는 사진 카드를 고르고 [풀기]를 누릅니다.",
              en: "On the home screen, pick a photo card under 'Fresh spots' and press Play.",
            },
            {
              ko: "라이트(4지선다)와 고수(지도 핀) 중 하나를 고릅니다. 한 문제에서 두 모드를 모두 쓸 수는 없으니, 확신이 있으면 고수 모드를 권합니다.",
              en: "Choose Casual (four choices) or Expert (map pin). You cannot use both on one spot, so pick expert mode when you feel confident.",
            },
            {
              ko: "답을 고르고 [제출하기]를 누르면 정답 지역, 실제 거리, 획득 점수, 티어가 나옵니다.",
              en: "Pick your answer and press Submit to see the answer place, the real distance, your points and your tier.",
            },
            {
              ko: "결과 화면의 [결과 공유하기]로 같은 사진을 친구에게 보낼 수 있습니다. 공유 문구에는 정답이 들어가지 않습니다.",
              en: "Use Share result to send the same photo to a friend. The shared text never contains the answer.",
            },
          ],
        },
        {
          kind: "p",
          text: {
            ko: "로그인하지 않아도 체험 2판까지는 점수와 정답을 볼 수 있습니다. 체험을 모두 쓰면 로그인 안내가 나오고, 로그인하면 그 판부터 점수가 랭킹에 저장됩니다. 이미 참여한 문제는 다시 채점되지 않으니, 한 문제는 한 번만 풀 수 있습니다.",
            en: "You can play two practice rounds without signing in, including the score and the answer. After those two rounds you will be asked to log in, and from then on every result is saved to the ranking. A spot can only be scored once per player.",
          },
        },
      ],
    },
    {
      id: "modes",
      heading: { ko: "2. 두 가지 플레이 방식", en: "2. The two play modes" },
      blocks: [
        {
          kind: "h3",
          text: { ko: "라이트 모드 — 4지선다, 100점", en: "Casual mode — four choices, 100 points" },
        },
        {
          kind: "p",
          text: {
            ko: "정답 하나와 오답 셋 중에서 고릅니다. 오답은 대개 같은 권역이나 비슷한 풍경의 장소라서, 지도 없이 사진만으로 판단해야 합니다. 정답이면 100점, 오답이면 0점입니다. 부분 점수는 없습니다. 감이 오지 않을 때, 또는 이동 중에 가볍게 한 판 하고 싶을 때 알맞습니다.",
            en: "Pick one of four options. The three wrong answers are usually places in the same region or with a similar look, so you have to judge from the photo alone. A correct choice is 100 points; a wrong one is 0. There are no partial points. This is the right mode when you are unsure, or when you want a quick round on the move.",
          },
        },
        {
          kind: "h3",
          text: { ko: "고수 모드 — 지도 핀, 최대 1,000점", en: "Expert mode — map pin, up to 1,000 points" },
        },
        {
          kind: "p",
          text: {
            ko: "지도를 움직여 원하는 곳을 누르면 핀이 놓입니다. 도시 단위로 대략 맞히면 수백 점, 정확한 명소까지 짚으면 거의 만점입니다. 틀려도 0점이 아니라 '얼마나 가까웠는지'가 점수가 되므로, 라이트 모드에서 오답을 고르는 것보다 대개 유리합니다. 지도는 두 손가락으로 확대·축소할 수 있고, [내 위치로]를 누르면 현재 위치가 지도 중심으로 옵니다(핀은 직접 찍어야 합니다).",
            en: "Move the map and tap to drop a pin. Getting the city roughly right already earns a few hundred points; pinpointing the exact landmark earns almost full marks. A miss is not zero — the score reflects how close you were — so expert mode usually beats guessing in casual mode. Pinch to zoom, and Use my location recentres the map on you (you still place the pin yourself).",
          },
        },
      ],
    },
    {
      id: "scoring",
      heading: { ko: "3. 점수 계산", en: "3. How the score is calculated" },
      blocks: [
        {
          kind: "p",
          text: {
            ko: "고수 모드의 점수는 정답 좌표와 핀 사이의 대권 거리로 계산합니다. 만점은 1,000점이고, 150m 이내는 모두 만점입니다. 그 밖에는 1,000 × e^(−거리km ÷ 600)을 반올림한 값입니다. 거리가 두 배가 되어도 점수가 절반이 되지는 않는다는 뜻이라, '대륙은 맞혔지만 도시를 틀린' 경우에도 점수가 남습니다.",
            en: "Expert-mode points come from the great-circle distance between your pin and the answer. The maximum is 1,000, awarded for anything within 150 m. Otherwise the score is 1,000 × e^(−distance in km ÷ 600), rounded. Because the curve is gentle, doubling the distance does not halve the score — getting the continent right but the city wrong still earns points.",
          },
        },
        {
          kind: "table",
          head: [
            { ko: "핀과 정답의 거리", en: "Distance from the answer" },
            { ko: "점수", en: "Points" },
            { ko: "감각", en: "What it feels like" },
          ],
          rows: [
            [
              { ko: "150m 이내", en: "within 150 m" },
              { ko: "1,000점", en: "1,000" },
              { ko: "같은 광장 안", en: "same square" },
            ],
            [
              { ko: "1km", en: "1 km" },
              { ko: "998점", en: "998" },
              { ko: "같은 동네", en: "same neighbourhood" },
            ],
            [
              { ko: "20km", en: "20 km" },
              { ko: "967점", en: "967" },
              { ko: "같은 도시 안", en: "same city" },
            ],
            [
              { ko: "100km", en: "100 km" },
              { ko: "846점", en: "846" },
              { ko: "옆 도시", en: "next city over" },
            ],
            [
              { ko: "300km", en: "300 km" },
              { ko: "607점", en: "607" },
              { ko: "같은 나라 안", en: "same country" },
            ],
            [
              { ko: "600km", en: "600 km" },
              { ko: "368점", en: "368" },
              { ko: "이웃 나라", en: "neighbouring country" },
            ],
            [
              { ko: "1,000km", en: "1,000 km" },
              { ko: "189점", en: "189" },
              { ko: "대륙은 맞음", en: "right continent" },
            ],
            [
              { ko: "3,000km", en: "3,000 km" },
              { ko: "7점", en: "7" },
              { ko: "사실상 오답", en: "effectively a miss" },
            ],
          ],
          note: {
            ko: "라이트 모드는 정답 100점, 오답 0점입니다. 두 모드의 점수는 같은 랭킹에 더해지므로, 확신이 없다고 아무 답이나 찍는 것보다 지도에 핀을 놓는 편이 손해가 적습니다.",
            en: "Casual mode gives 100 for a correct answer and 0 otherwise. Both modes add to the same ranking, so when you are unsure, a pin on the map is the safer play.",
          },
        },
      ],
    },
    {
      id: "tiers",
      heading: { ko: "4. 티어", en: "4. Tiers" },
      blocks: [
        {
          kind: "p",
          text: {
            ko: "결과 화면의 티어는 한 판에서 얻은 점수에 따라 붙습니다. 공유 카드에도 함께 표시되어 친구와 비교하기 좋습니다.",
            en: "The tier on the result screen depends on the points from that single round. It also appears on the share card, which makes it easy to compare with friends.",
          },
        },
        {
          kind: "table",
          head: [
            { ko: "티어", en: "Tier" },
            { ko: "조건", en: "Requirement" },
            { ko: "뜻", en: "Meaning" },
          ],
          rows: [
            [
              { ko: "지도 요정", en: "Map wizard" },
              { ko: "900점 이상", en: "900+" },
              { ko: "핀 하나로 명소를 짚는 수준", en: "You pin the landmark itself" },
            ],
            [
              { ko: "동네박사", en: "Street smart" },
              { ko: "600~899점", en: "600–899" },
              { ko: "도시와 구역을 정확히 맞힘", en: "Right city and district" },
            ],
            [
              { ko: "감 잡은 탐험가", en: "Getting warm" },
              { ko: "300~599점", en: "300–599" },
              { ko: "나라와 권역을 맞힘", en: "Right country and region" },
            ],
            [
              { ko: "방구석 탐험가", en: "Couch explorer" },
              { ko: "1~299점", en: "1–299" },
              { ko: "대륙 정도는 맞힘", en: "Right continent" },
            ],
            [
              { ko: "지구는 넓다", en: "The world is big" },
              { ko: "0점", en: "0" },
              { ko: "반대편에 핀을 놓음", en: "Pinned the other side of the planet" },
            ],
            [
              { ko: "정답 / 아쉬운 오답", en: "Nailed it / So close" },
              { ko: "라이트 모드", en: "Casual mode" },
              { ko: "100점 정답 또는 0점", en: "100 for correct, 0 for a miss" },
            ],
          ],
        },
      ],
    },
    {
      id: "clues",
      heading: { ko: "5. 사진에서 단서 읽는 법", en: "5. Reading clues in a photo" },
      blocks: [
        {
          kind: "p",
          text: {
            ko: "정답은 대개 사진 안에 이미 있습니다. 아래 항목을 위에서부터 차례로 확인하면 대륙 → 나라 → 도시 → 장소 순서로 후보를 좁힐 수 있습니다.",
            en: "The answer is usually already in the photo. Work through these in order and you can narrow the candidates from continent to country to city to landmark.",
          },
        },
        {
          kind: "ol",
          items: [
            {
              ko: "문자와 언어: 간판·표지판의 문자를 먼저 봅니다. 한글, 가나, 한자, 데바나가리, 아랍 문자, 키릴 문자는 권역을 크게 좁혀 줍니다. 같은 로마자라도 'Praça', 'Piazza', 'Place'처럼 표기가 다릅니다.",
              en: "Script and language: read the signs first. Hangul, kana, Chinese characters, Devanagari, Arabic and Cyrillic each cut out a large part of the world. Even within the Latin alphabet, Praça, Piazza and Place point to different countries.",
            },
            {
              ko: "차량과 도로: 운전석 위치와 차의 진행 방향을 봅니다. 영국·일본·태국·호주 등은 좌측통행이라 도로의 차선 방향이 반대이고, 택시·버스의 색과 번호판 형식도 나라마다 다릅니다.",
              en: "Cars and roads: check which side the driver sits on and which way traffic flows. The UK, Japan, Thailand and Australia drive on the left, and taxi colours and number-plate shapes differ by country.",
            },
            {
              ko: "건축 양식: 지붕의 경사와 재료, 창문의 형태, 발코니 난간을 봅니다. 붉은 기와와 하얀 벽, 아치와 타일, 목조 골격, 콘크리트 판상형 아파트는 서로 다른 지역의 답입니다.",
              en: "Architecture: look at roof pitch and material, window shapes and balcony railings. Red tiles with white walls, arches and azulejo tiles, timber framing and slab apartment blocks each belong to different regions.",
            },
            {
              ko: "식생과 계절: 야자수·소나무·자작나무·올리브 같은 식물은 기후를 알려 줍니다. 꽃이 핀 나무와 단풍, 눈의 양은 계절과 위도를 함께 보여 줍니다.",
              en: "Plants and season: palms, pines, birches and olives tell you the climate. Blossom, autumn colour and the amount of snow tell you the season and roughly the latitude.",
            },
            {
              ko: "지형: 바다와 호수, 산의 능선, 계단식 밭, 간척지의 직선 논길을 봅니다. 절벽 위 마을인지 강가 마을인지가 도시 후보를 바꿉니다.",
              en: "Terrain: sea or lake, ridgelines, terraced fields and the straight grid of reclaimed farmland. Whether a village sits on a cliff or a riverbank changes the shortlist entirely.",
            },
            {
              ko: "종교 건축: 첨탑·돔·미나렛·파고다·토리이는 종교와 지역을 함께 알려 주는 가장 강한 단서입니다. 첨탑 하나만으로도 유럽 중 어느 권역인지 갈립니다.",
              en: "Religious buildings: spires, domes, minarets, pagodas and torii are the strongest single clue, pointing at both a religion and a region. One spire can decide between parts of Europe.",
            },
            {
              ko: "빛과 그림자: 태양의 높이와 그림자 방향으로 남반구인지 북반구인지, 하루 중 어느 시각인지 가늠합니다. 해 질 녘 사진은 방향을 알려 주는 경우가 많습니다.",
              en: "Light and shadow: sun height and shadow direction hint at hemisphere and time of day. Sunset shots often reveal which way the camera is facing.",
            },
            {
              ko: "사람과 생활: 옷차림, 세탁물, 자전거, 시장의 물건, 간판의 영업시간까지 단서가 됩니다. 다만 사람의 얼굴이나 집 주소처럼 사생활이 드러나는 정보는 정답으로 쓰지 않습니다.",
              en: "People and daily life: clothing, laundry, bicycles, market goods and shop hours are all clues. Private details such as faces or home addresses are never the intended answer.",
            },
          ],
        },
      ],
    },
    {
      id: "mistakes",
      heading: { ko: "6. 자주 하는 실수", en: "6. Common mistakes" },
      blocks: [
        {
          kind: "ul",
          items: [
            {
              ko: "비슷한 도시를 헷갈리는 경우: 리스본과 포르투, 산토리니와 미코노스, 교토와 나라처럼 건축과 풍경이 닮은 도시가 대표적입니다. 오답 보기도 대개 이렇게 닮은 곳으로 구성됩니다.",
              en: "Confusing similar cities: Lisbon and Porto, Santorini and Mykonos, Kyoto and Nara. The wrong choices are usually built from exactly these lookalikes.",
            },
            {
              ko: "랜드마크만 보고 주변을 무시하는 경우: 에펠탑이 보여도 사진이 어디에서 찍혔는지에 따라 정답 좌표는 달라집니다. 다리 위인지 공원 안인지 확인하세요.",
              en: "Seeing only the landmark: even with the Eiffel Tower in frame, the answer coordinate depends on where the photo was taken — on the bridge or inside the park.",
            },
            {
              ko: "라이트 모드에서 소거법을 쓰지 않는 경우: 확실한 오답을 먼저 지우면 남은 두 개 중 하나를 고를 확률이 크게 올라갑니다.",
              en: "Not eliminating in casual mode: crossing out the clearly wrong options first raises your odds to one in two.",
            },
            {
              ko: "확신 없이 제출하는 경우: 한 문제는 한 번만 채점됩니다. 조금 더 확대해 보고, 간판 하나라도 더 읽은 뒤 제출하세요.",
              en: "Submitting on a hunch: each spot is scored once. Zoom in, read one more sign, then submit.",
            },
          ],
        },
      ],
    },
    {
      id: "upload",
      heading: { ko: "7. 직접 문제 올리기", en: "7. Uploading your own spot" },
      blocks: [
        {
          kind: "ul",
          items: [
            {
              ko: "직접 찍은 사진만 올릴 수 있습니다. 다른 사람의 사진이나 인터넷에서 받은 이미지는 저작권 문제로 올릴 수 없습니다.",
              en: "Upload only photos you took yourself. Other people's photos or images downloaded from the web cannot be used for copyright reasons.",
            },
            {
              ko: "집·회사·학교처럼 개인 사생활이 드러나는 장소, 사람의 얼굴이 주인공인 사진, 차량 번호판이 선명한 사진은 올리지 마세요.",
              en: "Do not upload private homes, workplaces or schools, photos where a person's face is the subject, or images with legible licence plates.",
            },
            {
              ko: "사진에 GPS가 있으면 정답 위치가 자동으로 채워집니다. 없으면 지도에서 직접 핀을 찍으면 됩니다.",
              en: "If the photo has GPS, the answer location is filled in automatically. Otherwise drop the pin yourself on the map.",
            },
            {
              ko: "보기 4개는 정답 이름을 입력하면 자동으로 만들어지고, 직접 고칠 수도 있습니다. 정답이 하나뿐인지, 오답이 너무 뻔하지 않은지 확인해 주세요.",
              en: "The four choices are generated from the answer name and can be edited. Make sure there is exactly one correct answer and the wrong ones are not too obvious.",
            },
            {
              ko: "올린 문제는 프로필에서 언제든지 삭제할 수 있고, 삭제하면 사진과 풀이 기록이 함께 사라집니다.",
              en: "You can delete any spot you uploaded from your profile; the photo and its guess records are removed with it.",
            },
          ],
        },
      ],
    },
    {
      id: "etiquette",
      heading: { ko: "8. 함께 쓰는 규칙", en: "8. Playing fair" },
      blocks: [
        {
          kind: "p",
          text: {
            ko: "정답을 댓글로 흘리거나 공유 문구에 정답을 넣는 일은 삼가 주세요. 친구가 같은 사진을 풀 때의 재미가 사라집니다. 부적절한 사진이나 정답이 없는 문제를 발견하면 문의 메일로 알려 주세요. 확인 후 사진을 내리거나 문제를 수정합니다.",
            en: "Please do not spoil answers in comments or in shared text — it removes the fun for the friend who is about to play the same photo. If you find an inappropriate photo or a spot with no correct answer, email us and we will review it and remove or fix it.",
          },
        },
      ],
    },
  ],
  updated: { ko: "최종 수정: 2026년 12월 9일", en: "Last updated: December 9, 2026" },
};

/* ------------------------------------------------------------------ */
/* /faq                                                                */
/* ------------------------------------------------------------------ */

export type FaqItem = { q: L; a: L[] };

export const faqItems: FaqItem[] = [
  {
    q: { ko: "정말 무료인가요? 결제 화면이 나오지 않아요.", en: "Is it really free? I never see a payment screen." },
    a: [
      {
        ko: "무료입니다. 회원가입, 문제 풀이, 문제 업로드, 랭킹 모두 결제 없이 쓸 수 있습니다. 운영비는 화면 아래의 배너 광고로만 충당합니다. 유료 아이템이나 구독을 파는 화면은 아직 없고, 생기더라도 게임을 하려면 반드시 사야 하는 형태로 만들지 않겠습니다.",
        en: "Yes. Signing up, playing, uploading spots and the ranking are all free. Running costs come only from the bottom banner ad. There are no paid items or subscriptions, and if any are added later they will never be required to play.",
      },
    ],
  },
  {
    q: { ko: "로그인 없이도 플레이할 수 있나요?", en: "Can I play without an account?" },
    a: [
      {
        ko: "네. 다만 점수와 정답 확인은 체험 2판까지입니다. 그 뒤에는 로그인 안내가 나오고, 로그인하면 그 판부터 점수가 랭킹에 저장됩니다. Google 계정으로 계속하기를 쓰면 비밀번호를 따로 만들지 않아도 됩니다.",
        en: "Yes, but scores and answers are available for two practice rounds only. After that you are asked to log in, and every round from then on is saved to the ranking. Continue with Google means you do not need a separate password.",
      },
    ],
  },
  {
    q: { ko: "정답은 언제 공개되나요?", en: "When is the answer revealed?" },
    a: [
      {
        ko: "답을 제출한 직후에 공개됩니다. 정답 지역 이름과 실제 거리, 획득 점수가 함께 나옵니다. 사진을 보는 동안에는 정답 좌표가 브라우저로 전송되지 않으므로 개발자 도구를 열어도 미리 볼 수 없습니다.",
        en: "Right after you submit: the place name, the real distance and your points. While you are looking at the photo, the answer coordinates are not sent to the browser, so opening developer tools will not reveal them.",
      },
    ],
  },
  {
    q: { ko: "사진을 올리면 촬영 위치가 그대로 남나요?", en: "Does my photo keep its location data when I upload?" },
    a: [
      {
        ko: "아니요. 사진을 고르면 브라우저에서 EXIF(촬영 위치·기기 정보)를 읽어 정답 좌표를 채우는 데만 쓰고, 저장 전에 제거합니다. 서버에는 위치 정보가 지워진 이미지가 저장됩니다.",
        en: "No. When you choose a photo, EXIF (camera location and device) is read in your browser only to fill the answer coordinates, then stripped before saving. The file stored on the server has no location metadata.",
      },
    ],
  },
  {
    q: { ko: "내가 올린 사진을 다른 사람이 볼 수 있나요?", en: "Can other people see the photos I upload?" },
    a: [
      {
        ko: "네, 올린 사진은 공개 문제로 등록되어 홈 화면과 문제 목록에 나타납니다. 그래서 집·회사처럼 사생활이 드러나는 사진은 올리지 않도록 안내하고 있습니다. 올리기 전에 확인 문구에 동의해야 게시됩니다.",
        en: "Yes — an uploaded photo becomes a public spot and appears on the home screen and in the feed. That is why we ask you not to upload anything that reveals a private home or workplace, and why publishing requires accepting a confirmation.",
      },
    ],
  },
  {
    q: { ko: "올린 문제를 지우고 싶어요.", en: "How do I delete a spot I uploaded?" },
    a: [
      {
        ko: "프로필 화면의 '내가 올린 사진'에서 문제를 고르고 [삭제]를 누르면 됩니다. 사진 파일과 그 문제의 풀이 기록이 함께 삭제되고 되돌릴 수 없습니다.",
        en: "Open your profile, choose the spot under My photos and press Delete. The photo file and every guess on that spot are removed and cannot be restored.",
      },
    ],
  },
  {
    q: { ko: "계정을 삭제하려면 어떻게 하나요?", en: "How do I delete my account?" },
    a: [
      {
        ko: "화면에서 직접 계정을 지우는 기능은 아직 없습니다. 문의 메일로 가입에 쓴 이메일 주소와 함께 삭제를 요청해 주시면, 본인 확인 후 계정·프로필·점수 기록을 지웁니다. 올린 문제도 함께 삭제할지 알려 주세요. 영업일 기준 2~3일 안에 처리하고 결과를 회신합니다.",
        en: "There is no in-app account deletion yet. Email us from the address you signed up with and ask to delete your account; after confirming it is yours we remove the account, profile and score records. Tell us whether to delete your uploaded spots as well. We handle it within 2–3 business days and reply when it is done.",
      },
    ],
  },
  {
    q: { ko: "사진 저작권은 누구에게 있나요?", en: "Who owns the copyright of uploaded photos?" },
    a: [
      {
        ko: "올린 사진의 저작권은 올린 사람에게 그대로 있습니다. SpotGuess는 그 사진을 서비스 안에서 문제로 보여 주는 용도로만 사용합니다. 기본 문제 사진은 위키미디어 공용의 자유 라이선스(CC BY-SA, CC0) 사진이고, 각 사진의 촬영자와 라이선스는 명소 도감 페이지에 적어 두었습니다.",
        en: "The copyright stays with the person who uploaded it. SpotGuess uses the photo only to show it as a spot inside the service. The built-in spot photos come from Wikimedia Commons under free licences (CC BY-SA, CC0), and the photographer and licence for each one are listed on its spot guide page.",
      },
    ],
  },
  {
    q: { ko: "부적절한 사진이나 정답이 없는 문제를 발견했어요.", en: "I found an inappropriate photo or a spot with no correct answer." },
    a: [
      {
        ko: "문의 메일로 문제 주소(/play/… 형태의 링크)와 어떤 점이 문제인지 적어 보내 주세요. 확인 후 사진을 내리거나 문제를 수정하고, 필요하면 올린 사람에게 안내합니다. 처리 결과는 회신으로 알려 드립니다.",
        en: "Email us the spot link (the /play/… address) and what is wrong with it. We review it, remove the photo or fix the spot, and contact the uploader if needed. We reply with the outcome.",
      },
    ],
  },
  {
    q: { ko: "랭킹은 언제 초기화되나요?", en: "When does the ranking reset?" },
    a: [
      {
        ko: "주간 랭킹은 매주 월요일 00시(한국 시간)에 새 주간으로 넘어갑니다. 전체 랭킹은 초기화되지 않고 누적 점수로 유지됩니다. 한 문제는 한 번만 채점되므로 같은 사진을 반복해서 점수를 올릴 수는 없습니다.",
        en: "The weekly ranking rolls over at 00:00 Monday, Korea time. The all-time ranking never resets and keeps accumulating. A spot is scored once per player, so repeating the same photo cannot inflate your score.",
      },
    ],
  },
  {
    q: { ko: "점수를 냈는데 저장되지 않았어요.", en: "I played but my score was not saved." },
    a: [
      {
        ko: "로그인하지 않은 체험 판이었거나, 이미 참여한 문제였을 수 있습니다. 체험 판은 점수가 저장되지 않습니다. 로그인한 상태에서 처음 푸는 문제라면 결과 카드에 '랭킹에 저장됐어요'가 표시됩니다. 그래도 저장되지 않으면 새로고침 후 다시 시도하고, 계속 문제가 있으면 문의해 주세요.",
        en: "It may have been a practice round without login, or a spot you had already played. Practice rounds are never saved. If you were signed in and it was your first attempt, the result card says Saved to the ranking. If it still does not save, reload and try again, and contact us if it keeps happening.",
      },
    ],
  },
  {
    q: { ko: "광고와 쿠키는 어떻게 쓰이나요?", en: "How are ads and cookies used?" },
    a: [
      {
        ko: "Google AdSense를 통해 하단 배너 광고를 게재하며, Google과 광고 파트너가 쿠키를 사용해 광고를 표시할 수 있습니다. 맞춤 광고는 Google 광고 설정(adssettings.google.com)에서 끌 수 있습니다. 광고는 본문이 있는 안내 페이지와 홈 아래쪽에만 나오고, 로그인·업로드·플레이·오류 화면에는 나오지 않습니다.",
        en: "We serve a bottom banner through Google AdSense, and Google and its partners may use cookies to display ads. You can turn off personalised ads at adssettings.google.com. Ads appear only on text-rich guide pages and at the bottom of the home screen — never on sign-in, upload, play or error screens.",
      },
    ],
  },
  {
    q: { ko: "영어로도 볼 수 있나요?", en: "Can I use the site in English?" },
    a: [
      {
        ko: "네. 오른쪽 위의 한/EN 버튼으로 화면 언어를 바꿀 수 있습니다. 선택한 언어는 브라우저에 저장되어 다음 방문에도 유지됩니다. 문제 제목과 보기, 안내 페이지 모두 두 언어로 제공됩니다.",
        en: "Yes. Use the 한/EN switch in the top right corner. Your choice is stored in the browser for the next visit. Spot titles, choices and guide pages are all available in both languages.",
      },
    ],
  },
  {
    q: { ko: "지도가 안 뜨거나 오류가 나요.", en: "The map does not load, or I get an error." },
    a: [
      {
        ko: "지도 타일은 OpenStreetMap에서 받아 오므로 네트워크가 느리거나 차단된 환경에서는 늦게 뜰 수 있습니다. 잠시 기다렸다가 다시 시도해 보세요. 특정 화면에서 계속 오류가 난다면 브라우저 이름과 버전, 화면 주소, 오류 문구를 함께 보내 주시면 원인을 찾는 데 큰 도움이 됩니다.",
        en: "Map tiles come from OpenStreetMap, so they can be slow on weak or restricted networks. Wait a moment and try again. If a specific screen keeps failing, send us your browser name and version, the page address and the error message — that usually reveals the cause quickly.",
      },
    ],
  },
  {
    q: { ko: "제안이나 제보는 어디로 보내나요?", en: "Where do I send ideas or bug reports?" },
    a: [
      {
        ko: "문의 페이지에 적힌 메일로 보내 주세요. 새로운 명소 제안, 점수 규칙에 대한 의견, 오류 제보 모두 환영합니다. 가능하면 스크린샷이나 문제 주소를 함께 보내 주시면 빠르게 확인할 수 있습니다.",
        en: "Use the address on the contact page. New spot suggestions, opinions about the scoring rules and bug reports are all welcome. Screenshots or the spot address help us check quickly.",
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* /terms                                                              */
/* ------------------------------------------------------------------ */

export const termsDoc: Doc = {
  slug: "terms",
  title: { ko: "이용약관", en: "Terms of Service" },
  subtitle: {
    ko: "SpotGuess를 쓰기 전에 확인해 주세요",
    en: "Please read before using SpotGuess",
  },
  intro: [
    {
      ko: "이 약관은 SpotGuess(이하 '서비스')를 이용하는 모든 사람과 운영자 사이의 조건을 정합니다. 서비스를 쓰면 이 약관에 동의한 것으로 봅니다. 어려운 법률 문구보다 실제로 지켜야 할 내용을 중심으로 적었습니다.",
      en: "These terms set the conditions between everyone who uses SpotGuess (the 'service') and the operator. Using the service means you agree to them. They are written around what actually needs to be followed rather than legal boilerplate.",
    },
  ],
  sections: [
    {
      id: "purpose",
      heading: { ko: "1. 목적", en: "1. Purpose" },
      blocks: [
        {
          kind: "p",
          text: {
            ko: "이 약관은 서비스의 이용 조건과 절차, 운영자와 이용자의 권리·의무·책임을 정하는 것을 목적으로 합니다.",
            en: "These terms set out the conditions and process for using the service and the rights, duties and responsibilities of the operator and users.",
          },
        },
      ],
    },
    {
      id: "account",
      heading: { ko: "2. 계정", en: "2. Accounts" },
      blocks: [
        {
          kind: "ul",
          items: [
            {
              ko: "이메일 또는 Google 계정으로 가입할 수 있으며, 계정 관리 책임은 이용자에게 있습니다.",
              en: "You may sign up with an email address or a Google account, and you are responsible for keeping it secure.",
            },
            {
              ko: "닉네임은 랭킹에 공개됩니다. 타인의 권리를 침해하거나 불쾌감을 주는 닉네임은 변경을 요청할 수 있습니다.",
              en: "Your nickname is public on the ranking. We may ask you to change a nickname that infringes someone's rights or is offensive.",
            },
            {
              ko: "만 14세 미만 아동은 보호자의 동의 없이 가입할 수 없습니다.",
              en: "Children under 14 may not sign up without a guardian's consent.",
            },
          ],
        },
      ],
    },
    {
      id: "content",
      heading: { ko: "3. 이용자가 올린 콘텐츠", en: "3. Content you upload" },
      blocks: [
        {
          kind: "ul",
          items: [
            {
              ko: "사진과 문제의 저작권은 올린 사람에게 있습니다. 이용자는 서비스가 그 콘텐츠를 문제로 전시하고 채점하는 데 필요한 범위에서 사용하는 것을 허락합니다.",
              en: "The copyright of photos and spots stays with the uploader. You grant the service permission to use that content to the extent needed to display it as a spot and score guesses.",
            },
            {
              ko: "직접 촬영한 사진만 올릴 수 있습니다. 타인의 사진, 초상권을 침해하는 사진, 개인 사생활이 드러나는 사진, 불법·음란·혐오 콘텐츠는 올릴 수 없습니다.",
              en: "Upload only photos you took. Other people's photos, images that violate likeness rights, photos revealing private life, and illegal, sexual or hateful content are not allowed.",
            },
            {
              ko: "운영자는 약관을 위반한 콘텐츠를 사전 통지 없이 내리거나 수정할 수 있습니다.",
              en: "The operator may remove or edit content that breaks these terms without prior notice.",
            },
          ],
        },
      ],
    },
    {
      id: "rules",
      heading: { ko: "4. 금지 행위", en: "4. Prohibited behaviour" },
      blocks: [
        {
          kind: "ul",
          items: [
            {
              ko: "자동화 도구로 점수를 조작하거나 다른 사람의 계정을 사용하는 행위.",
              en: "Manipulating scores with automation, or using someone else's account.",
            },
            {
              ko: "서비스의 서버나 데이터베이스에 무단으로 접근하려는 행위.",
              en: "Attempting unauthorised access to the service's servers or database.",
            },
            {
              ko: "다른 이용자의 사진을 허락 없이 내려받아 다른 곳에 쓰는 행위.",
              en: "Downloading another user's photo and reusing it elsewhere without permission.",
            },
            {
              ko: "서비스 운영을 방해하거나 다른 이용자의 이용을 막는 행위.",
              en: "Interfering with the operation of the service or preventing others from using it.",
            },
          ],
        },
      ],
    },
    {
      id: "service",
      heading: { ko: "5. 서비스의 변경과 중단", en: "5. Changes and interruption" },
      blocks: [
        {
          kind: "p",
          text: {
            ko: "서비스는 개인이 운영하는 무료 서비스입니다. 기능이 바뀌거나, 점검·장애·호스팅 정책 변경으로 잠시 또는 완전히 중단될 수 있습니다. 중단이 예정되어 있으면 가능한 범위에서 홈 화면에 미리 알립니다. 무료로 제공되는 부분에 대해 별도의 보상을 약속하지는 않습니다.",
            en: "The service is run by one person and is free to use. Features may change, and it may be paused or discontinued for maintenance, outages or hosting policy changes. When a shutdown is planned we will announce it on the home screen where possible. No compensation is promised for free parts of the service.",
          },
        },
      ],
    },
    {
      id: "ads",
      heading: { ko: "6. 광고", en: "6. Advertising" },
      blocks: [
        {
          kind: "p",
          text: {
            ko: "서비스는 Google AdSense 배너 광고를 게재합니다. 광고 내용은 광고 제공자가 정하며, 광고를 통해 연결된 외부 사이트의 거래나 내용에 대해 운영자는 책임지지 않습니다. 광고는 게임 화면을 가리지 않는 위치에만 배치합니다.",
            en: "The service displays Google AdSense banner ads. Ad content is chosen by the ad provider, and the operator is not responsible for transactions or content on external sites reached through ads. Ads are placed only where they do not cover the game.",
          },
        },
      ],
    },
    {
      id: "liability",
      heading: { ko: "7. 책임의 한계", en: "7. Limitation of liability" },
      blocks: [
        {
          kind: "p",
          text: {
            ko: "운영자는 천재지변, 호스팅·네트워크 장애, 이용자의 기기나 브라우저 문제로 생긴 손해에 대해 책임지지 않습니다. 이용자가 올린 콘텐츠로 생긴 분쟁은 올린 사람이 해결합니다. 다만 운영자의 고의 또는 중대한 과실이 있는 경우에는 그러하지 않습니다.",
            en: "The operator is not liable for damage caused by natural events, hosting or network failures, or problems with a user's device or browser. Disputes arising from content a user uploaded are resolved by that user, except where the operator acted intentionally or with gross negligence.",
          },
        },
      ],
    },
    {
      id: "law",
      heading: { ko: "8. 준거법과 문의", en: "8. Governing law and contact" },
      blocks: [
        {
          kind: "p",
          text: {
            ko: "이 약관은 대한민국 법령에 따릅니다. 약관이나 서비스 이용에 관한 문의는 아래 메일로 보내 주세요.",
            en: "These terms are governed by the laws of the Republic of Korea. Questions about the terms or the service can be sent to the address below.",
          },
        },
      ],
    },
  ],
  updated: { ko: "시행일: 2026년 12월 9일", en: "Effective: December 9, 2026" },
};

/* ------------------------------------------------------------------ */
/* /contact                                                            */
/* ------------------------------------------------------------------ */

export const contactDoc: Doc = {
  slug: "contact",
  title: { ko: "문의하기", en: "Contact" },
  subtitle: {
    ko: "한 사람이 읽고 답합니다",
    en: "One person reads and answers",
  },
  intro: [
    {
      ko: "SpotGuess는 한 사람이 만들고 운영합니다. 아래 메일로 보내 주시면 영업일 기준 2~3일 안에 답장을 드립니다. 주말과 공휴일에 보낸 메일은 다음 영업일에 확인합니다.",
      en: "SpotGuess is built and run by one person. Write to the address below and you will get a reply within 2–3 business days. Messages sent at the weekend or on public holidays are read on the next business day.",
    },
  ],
  sections: [
    {
      id: "email",
      heading: { ko: "메일 주소", en: "Email" },
      blocks: [
        { kind: "p", text: { ko: CONTACT_EMAIL, en: CONTACT_EMAIL } },
        {
          kind: "note",
          text: {
            ko: "제목에 문의 종류를 적어 주시면 더 빠르게 분류됩니다. 예: [계정 삭제], [문제 신고], [오류], [제안]",
            en: "Putting the type of request in the subject line helps us sort it faster, e.g. [Delete account], [Report a spot], [Bug], [Idea].",
          },
        },
      ],
    },
    {
      id: "delete",
      heading: { ko: "계정·데이터 삭제 요청", en: "Deleting your account or data" },
      blocks: [
        {
          kind: "ol",
          items: [
            {
              ko: "가입에 사용한 이메일 주소에서 메일을 보내 주세요. 다른 주소에서 보내면 본인 확인을 위해 추가 확인을 요청할 수 있습니다.",
              en: "Send the message from the address you signed up with. From another address we may need extra verification.",
            },
            {
              ko: "올린 문제도 함께 삭제할지, 랭킹 기록만 지우면 되는지 알려 주세요.",
              en: "Tell us whether to delete your uploaded spots too, or only your score records.",
            },
            {
              ko: "확인 후 계정·프로필·점수 기록을 삭제하고, 처리 결과를 회신합니다. 삭제한 데이터는 되돌릴 수 없습니다.",
              en: "After verification we delete the account, profile and scores, and reply with the result. Deleted data cannot be restored.",
            },
          ],
        },
        {
          kind: "p",
          text: {
            ko: "올린 문제 하나만 지우고 싶다면 메일 없이 프로필 화면에서 직접 [삭제]를 누르면 됩니다.",
            en: "If you only want to remove one spot, you can press Delete on your profile screen without emailing us.",
          },
        },
      ],
    },
    {
      id: "report",
      heading: { ko: "문제·사진 신고", en: "Reporting a spot or photo" },
      blocks: [
        {
          kind: "ul",
          items: [
            {
              ko: "문제 주소: 브라우저 주소창의 /play/로 시작하는 링크를 그대로 복사해 주세요.",
              en: "The spot address: copy the link that starts with /play/ from your browser's address bar.",
            },
            {
              ko: "문제가 되는 이유: 사생활 노출, 타인 사진, 정답이 없음, 부적절한 내용 등.",
              en: "Why it is a problem: private information, someone else's photo, no correct answer, inappropriate content.",
            },
            {
              ko: "가능하면 스크린샷. 확인 후 사진을 내리거나 문제를 수정합니다.",
              en: "A screenshot if possible. We review it and remove the photo or fix the spot.",
            },
          ],
        },
      ],
    },
    {
      id: "bug",
      heading: { ko: "오류 제보에 함께 적어 주세요", en: "What to include in a bug report" },
      blocks: [
        {
          kind: "ul",
          items: [
            {
              ko: "오류가 난 화면의 주소와, 그때 하려던 동작(예: 지도에 핀을 찍고 제출).",
              en: "The address of the failing screen and what you were doing (for example dropping a pin and submitting).",
            },
            {
              ko: "브라우저와 기기(예: iPhone Safari 18, Chrome 131).",
              en: "Browser and device (for example iPhone Safari 18, Chrome 131).",
            },
            {
              ko: "화면에 표시된 오류 문구나 스크린샷.",
              en: "The error message shown, or a screenshot.",
            },
          ],
        },
      ],
    },
    {
      id: "other",
      heading: { ko: "그 밖의 문의", en: "Other enquiries" },
      blocks: [
        {
          kind: "p",
          text: {
            ko: "새로운 명소 제안, 점수 규칙에 대한 의견, 인터뷰·소개 요청도 같은 주소로 보내 주세요. 광고나 제휴 제안은 서비스와 관련 있는 내용만 검토합니다.",
            en: "Suggestions for new spots, opinions on the scoring rules, and interview or press requests all go to the same address. Advertising and partnership proposals are reviewed only when they relate to the service.",
          },
        },
      ],
    },
  ],
  updated: { ko: "최종 수정: 2026년 12월 9일", en: "Last updated: December 9, 2026" },
};

/* ------------------------------------------------------------------ */
/* 랭킹 화면에 함께 보여 주는 규칙 (서버 HTML에도 포함된다)             */
/* ------------------------------------------------------------------ */

export const rankingNotes: { title: L; body: L[] }[] = [
  {
    title: { ko: "주간 랭킹은 이렇게 정해집니다", en: "How the weekly ranking works" },
    body: [
      {
        ko: "매주 월요일 00시(한국 시간)에 새 주간이 시작됩니다. 그 주에 얻은 점수를 합산해 순위를 정하고, 같은 문제를 반복해서 점수를 올릴 수는 없습니다. 한 문제는 한 번만 채점됩니다.",
        en: "A new week starts every Monday at 00:00 Korea time. Ranks are decided by adding up the points earned during that week. Repeating the same spot cannot inflate a score — each spot is scored once per player.",
      },
      {
        ko: "전체 랭킹은 초기화되지 않고 그동안 쌓인 점수를 그대로 보여 줍니다. 주간에서 밀렸어도 전체에서는 오래 쌓은 기록이 남습니다.",
        en: "The all-time ranking never resets and shows every point accumulated so far. Even after a quiet week, long-term records remain there.",
      },
    ],
  },
  {
    title: { ko: "점수와 티어", en: "Points and tiers" },
    body: [
      {
        ko: "라이트(4지선다) 모드는 정답 100점, 오답 0점입니다. 고수(지도 핀) 모드는 최대 1,000점이고, 정답까지의 거리에 따라 1,000 × e^(−거리km ÷ 600)으로 줄어듭니다. 150m 이내는 만점입니다.",
        en: "Casual mode (four choices) gives 100 for a correct answer and 0 otherwise. Expert mode (map pin) is worth up to 1,000, decreasing with distance as 1,000 × e^(−km ÷ 600); anything within 150 m is full marks.",
      },
      {
        ko: "한 판의 점수로 티어가 붙습니다. 900점 이상 지도 요정, 600점 이상 동네박사, 300점 이상 감 잡은 탐험가, 1점 이상 방구석 탐험가, 0점은 '지구는 넓다'입니다.",
        en: "Each round earns a tier: 900+ Map wizard, 600+ Street smart, 300+ Getting warm, 1+ Couch explorer, and 0 is 'The world is big'.",
      },
    ],
  },
  {
    title: { ko: "랭킹이 비어 있을 때", en: "When the board is empty" },
    body: [
      {
        ko: "아직 기록이 적어 서버 랭킹이 비어 있으면, 화면은 규칙을 설명하는 대신 예시 기록을 보여 줍니다. 예시는 실제 사용자 점수가 아니며, 첫 기록이 쌓이면 실제 순위로 바뀝니다.",
        en: "While the server ranking is still empty, the screen shows sample records (labelled as samples) so you can see how the board works. They are not real player scores, and real ranks replace them as soon as records arrive.",
      },
    ],
  },
];

export const docs: Record<string, Doc> = {
  about: aboutDoc,
  "how-to-play": howToPlayDoc,
  terms: termsDoc,
  contact: contactDoc,
};

/** 문서의 본문 글자 수(공백 제외) — 콘텐츠 분량 점검용 */
export function docCharCount(doc: Doc, lang: Lang = "ko"): number {
  const text: string[] = doc.intro.map((paragraph) => paragraph[lang]);
  for (const section of doc.sections) {
    text.push(section.heading[lang]);
    for (const block of section.blocks) {
      if (block.kind === "p" || block.kind === "h3") text.push(block.text[lang]);
      else if (block.kind === "ul" || block.kind === "ol") {
        for (const item of block.items) text.push(item[lang]);
      } else if (block.kind === "table") {
        for (const cell of block.head) text.push(cell[lang]);
        for (const row of block.rows) for (const cell of row) text.push(cell[lang]);
        if (block.note) text.push(block.note[lang]);
      } else if (block.kind === "note") text.push(block.text[lang]);
    }
  }
  return text.join("").replace(/\s/g, "").length;
}
