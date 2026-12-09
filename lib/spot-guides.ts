import type { L } from "./content";

/**
 * 명소 도감 — 샘플 문제 15곳의 해설.
 *
 * 각 항목은 (1) 명소 설명, (2) 사진에서 읽는 단서, (3) 비슷한 오답지와 구분하는 법,
 * (4) 사진 출처를 담는다. 사진 출처는 public/spots/CREDITS.md 와 같은 내용이다.
 *
 * 왜 필요한가: 문제 카드는 한 줄 힌트만 보여 주므로, 크롤러와 처음 방문한 사람이
 * 읽을 수 있는 글이 거의 없었다. 이 도감이 서비스의 '게시자 콘텐츠' 역할을 한다.
 */

export type SpotCredit = {
  file: string;
  author: L;
  license: string;
  /** 원본 파일 페이지 (위키미디어 공용). 저장소에 원래 있던 파일은 null */
  url: string | null;
};

export type SpotGuide = {
  id: string;
  name: L;
  region: L;
  coords: string;
  /** 한 줄 요약 */
  tagline: L;
  /** 명소 설명 문단 (2개) */
  intro: L[];
  /** 사진에서 읽는 단서 (3개) */
  clues: L[];
  /** 비슷한 오답지와 구분하는 법 (2개) */
  lookalikes: L[];
  credit: SpotCredit;
};

export const spotGuides: SpotGuide[] = [
  {
    id: "namsan-seoul",
    name: { ko: "남산서울타워", en: "Namsan Seoul Tower" },
    region: { ko: "서울 용산구, 대한민국", en: "Yongsan-gu, Seoul, South Korea" },
    coords: "37.5512, 126.9882",
    tagline: {
      ko: "도시 한가운데 262m 남산 위에 선 236.7m 전망 타워",
      en: "A 236.7 m tower on Namsan hill, 262 m above the middle of the city",
    },
    intro: [
      {
        ko: "남산서울타워는 서울 도심 한가운데 솟은 남산(해발 262m) 정상에 세워진 전망 타워입니다. 1969년에 공사를 시작해 1975년에 완공됐고, 철탑까지 포함한 높이는 236.7m입니다. 방송 송신 시설로 쓰이면서 전망대와 전망 카페, 레스토랑이 함께 들어서 지금은 서울을 대표하는 관광지가 됐습니다. 타워 아래 남산 케이블카와 사랑의 자물쇠를 거는 난간이 이어집니다.",
        en: "Namsan Seoul Tower stands on the summit of Namsan, a 262 m hill in the middle of Seoul. Construction began in 1969 and the tower opened in 1975; including its antenna it is 236.7 m tall. Built as a broadcast transmitter, it also has observation decks, cafés and restaurants, and has become one of the city's best-known landmarks. The Namsan cable car and the railings covered in love locks sit just below it.",
      },
      {
        ko: "사진처럼 해 질 무렵에 찍으면 도시의 사각형 건물들이 주황색 빛을 받고, 그 뒤로 한강과 북한산 능선이 겹겹이 들어옵니다. 타워가 사진의 주인공인지, 타워에서 내려다본 도시가 주인공인지에 따라 정답 좌표가 달라지므로 제출 전에 구도를 확인하는 편이 좋습니다.",
        en: "Shot at sunset, as in this photo, the city's square blocks catch orange light with the Han River and the Bukhansan ridgeline layered behind. Whether the tower is the subject or the view from it decides the answer coordinate, so check the framing before submitting.",
      },
    ],
    clues: [
      {
        ko: "탑의 아래쪽이 넓은 콘크리트 기단이고 위로 갈수록 가늘어지는, 매끈한 원통형 철탑이라는 점. 전망대 부분에 두툼한 원반이 얹혀 있습니다.",
        en: "The shaft is a smooth concrete cylinder that widens at the base, with a thick disc of observation decks near the top.",
      },
      {
        ko: "아래로 보이는 도시가 격자형 도로와 판상형 아파트, 낮은 구릉이 섞인 서울의 모습이라는 점. 한강이 멀리 가로로 흐릅니다.",
        en: "The streets below form a grid mixed with slab apartment blocks and low hills — Seoul — with the Han River running across the distance.",
      },
      {
        ko: "노을의 방향과 도시가 놓인 각도. 해가 지는 쪽이 서쪽이므로 사진 속 한강의 위치로 촬영 지점을 가늠할 수 있습니다.",
        en: "The direction of the sunset: since the sun sets in the west, the position of the river tells you where the camera stood.",
      },
    ],
    lookalikes: [
      {
        ko: "부산 광안대교와 헷갈리기 쉽지만, 사진에 바다와 다리가 아니라 도시와 산이 겹겹이 보이면 서울입니다.",
        en: "Don't confuse it with Busan's Gwangandaegyo: if you see layers of city and mountains rather than sea and a bridge, it is Seoul.",
      },
      {
        ko: "대구 앞산전망대는 낮은 산봉우리에 얹힌 전망 데크라 탑의 실루엣이 없습니다. 인천 월미도는 바다와 놀이공원이 함께 보입니다.",
        en: "Daegu's Apsan observatory is a low deck on a ridge with no tower silhouette, and Incheon's Wolmido shows sea and a amusement park instead.",
      },
    ],
    credit: {
      file: "seoul.jpg",
      author: { ko: "저장소에 원래 포함된 파일(출처 기록 없음)", en: "Original file in this repository (no source record)" },
      license: "—",
      url: null,
    },
  },
  {
    id: "alfama-lisbon",
    name: { ko: "리스본 알파마", en: "Alfama, Lisbon" },
    region: { ko: "리스본, 포르투갈", en: "Lisbon, Portugal" },
    coords: "38.7114, -9.13",
    tagline: {
      ko: "노란 28번 트램이 계단 골목을 오르는 리스본에서 가장 오래된 동네",
      en: "Lisbon's oldest quarter, where the yellow 28 tram climbs stair-like alleys",
    },
    intro: [
      {
        ko: "알파마는 리스본에서 가장 오래된 구역으로, 타구스강을 내려다보는 언덕과 상조르즈 성 아래 비탈에 붙어 있습니다. 이름은 아랍어로 '온천'을 뜻하는 알하마(al-hamma)에서 왔다고 전해지며, 8세기 무어인의 시대부터 형성됐습니다. 1755년 대지진 때 시내 중심부가 무너진 것과 달리 언덕 위의 좁은 골목은 비교적 옛 모습을 간직했습니다.",
        en: "Alfama is Lisbon's oldest quarter, clinging to a hillside below São Jorge Castle, looking down on the Tagus. Its name is said to come from the Arabic al-hamma ('baths'), and it took shape under Moorish rule from the 8th century. When the 1755 earthquake levelled the lower city, the narrow lanes on the hill largely kept their old shape.",
      },
      {
        ko: "사진의 노란 트램은 알파마와 바이샤를 잇는 28번 전차(Electrico 28)입니다. 폭이 좁아 양쪽 벽에 닿을 듯한 골목을 지나고, 창가에 빨래가 걸리고 벽에는 아줄레주(푸른 타일)가 붙어 있습니다. 파두의 선율이 흐르는 작은 바와 식당도 이 골목 곳곳에 숨어 있습니다.",
        en: "The yellow tram in the photo is the 28, the Electrico that links Alfama with Baixa. It squeezes through lanes so narrow it seems to brush both walls, past laundry hung from windows and walls covered in blue azulejo tiles. Small bars and restaurants where fado is sung hide along the same alleys.",
      },
    ],
    clues: [
      {
        ko: "노란색 단칸 전차와, 전차가 오르는 가파른 경사. 리스본의 28번 전차는 이 색과 크기로 거의 특정됩니다.",
        en: "A single-car yellow tram on a steep climb — that colour and size on a hill almost always means Lisbon's 28.",
      },
      {
        ko: "창문 옆에 나란히 붙은 푸른 타일(아줄레주)과 하얀 석회 벽, 좁은 발코니의 철제 난간. 지중해 서쪽 도시의 주택 양식입니다.",
        en: "Blue azulejo tiles beside whitewashed walls and narrow iron balconies — the housing style of the western Mediterranean.",
      },
      {
        ko: "골목 바닥의 검고 흰 조약돌 포장(칼사다 포르투게자)과 오른쪽 통행. 포르투갈은 차량이 우측통행입니다.",
        en: "Black-and-white cobbles underfoot (calçada portuguesa) and traffic on the right — Portugal drives on the right.",
      },
    ],
    lookalikes: [
      {
        ko: "포르투 히베이라도 비슷한 골목이지만, 도루강과 철교(동루이스 1세 다리)가 보이거나 건물이 더 높고 어둡습니다.",
        en: "Porto's Ribeira has similar lanes, but you would see the Douro and the iron Dom Luís I bridge, and the buildings are taller and darker.",
      },
      {
        ko: "마드리드 라 라티나와 세비야 산타크루스는 흙빛·노란 회벽과 안뜰이 특징이고, 경사진 전차 골목이 없습니다.",
        en: "Madrid's La Latina and Seville's Santa Cruz use ochre plaster and courtyards, and have no steep tram alleys.",
      },
    ],
    credit: {
      file: "lisbon.jpg",
      author: { ko: "저장소에 원래 포함된 파일(출처 기록 없음)", en: "Original file in this repository (no source record)" },
      license: "—",
      url: null,
    },
  },
  {
    id: "eiffel-paris",
    name: { ko: "에펠탑", en: "Eiffel Tower" },
    region: { ko: "파리, 프랑스", en: "Paris, France" },
    coords: "48.8584, 2.2945",
    tagline: {
      ko: "1889년 만국박람회를 위해 세운 철탑, 파리의 상징",
      en: "The iron tower built for the 1889 World's Fair, and Paris's symbol",
    },
    intro: [
      {
        ko: "에펠탑은 1889년 파리 만국박람회를 위해 구스타브 에펠의 회사가 세운 철제 격자 탑입니다. 처음에는 '도시의 흉물'이라는 비판을 받았지만, 방송 안테나가 올라가고 관광객이 몰리면서 파리를 대표하는 구조물이 됐습니다. 현재 높이는 안테나를 포함해 약 330m이고, 1층과 2층, 정상 전망대까지 엘리베이터와 계단으로 오를 수 있습니다.",
        en: "The Eiffel Tower is a wrought-iron lattice tower built by Gustave Eiffel's company for the 1889 Paris World's Fair. Critics first called it a blot on the city, but broadcast antennas and crowds of visitors turned it into the emblem of Paris. Including its antennas it now stands about 330 m tall, with first and second floors and a summit reached by lift or stairs.",
      },
      {
        ko: "사진은 탑의 아래쪽을 길게 잡고 봄꽃이 핀 나무를 앞에 두었습니다. 이렇게 아래에서 올려다보는 구도라면 샹 드 마르스 공원이나 트로카데로 광장 쪽에서 찍었을 가능성이 큽니다. 같은 탑이라도 어디에서 찍었는지에 따라 정답 좌표가 수백 미터씩 달라집니다.",
        en: "This photo catches the lower tower from below with a spring blossom tree in front. That upward framing usually means the Champ de Mars or the Trocadéro esplanade. Even with the same tower, the answer coordinate shifts by hundreds of metres depending on where the photographer stood.",
      },
    ],
    clues: [
      {
        ko: "아래가 넓게 벌어진 네 개의 다리와, 그 사이를 X자로 가로지르는 격자 철골. 세계에서 이 형태는 에펠탑 하나입니다.",
        en: "Four splayed legs crossed by X-shaped lattice bracing — no other structure in the world shares this shape.",
      },
      {
        ko: "갈색에 가까운 어두운 철골 색과 촘촘한 리벳. 도쿄타워의 빨강·흰색 줄무늬와 확실히 구분됩니다.",
        en: "Dark brown ironwork packed with rivets, clearly different from Tokyo Tower's red-and-white bands.",
      },
      {
        ko: "앞쪽의 꽃나무와 잘 정돈된 잔디, 프랑스식 정원의 직선로. 파리 도심의 공원에서 바라본 구도입니다.",
        en: "Blossom, clipped lawns and the straight paths of a French formal garden place the camera in a central Paris park.",
      },
    ],
    lookalikes: [
      {
        ko: "도쿄타워는 빨강과 흰색으로 칠해져 있고 상단 전망대가 더 넓적합니다. 베를린 TV타워는 콘크리트 기둥 위에 은빛 구체가 얹힌 모양입니다.",
        en: "Tokyo Tower is painted red and white with a broader observation deck; Berlin's TV Tower is a concrete shaft with a silver sphere.",
      },
      {
        ko: "런던 아이는 철탑이 아니라 거대한 관람차입니다. 파리의 몽파르나스 타워는 검은 사각 빌딩이라 실루엣이 전혀 다릅니다.",
        en: "The London Eye is a giant wheel, not a tower, and Paris's Montparnasse tower is a black rectangular block with a completely different silhouette.",
      },
    ],
    credit: {
      file: "eiffel.jpg",
      author: { ko: "Jorge Royan", en: "Jorge Royan" },
      license: "CC BY-SA 3.0",
      url: "https://commons.wikimedia.org/wiki/File%3AParis_-_The_Eiffel_Tower_in_spring_-_2307.jpg",
    },
  },
  {
    id: "gyeongbokgung-seoul",
    name: { ko: "경복궁 근정전", en: "Geunjeongjeon, Gyeongbokgung" },
    region: { ko: "서울 종로구, 대한민국", en: "Jongno-gu, Seoul, South Korea" },
    coords: "37.5779, 126.9769",
    tagline: {
      ko: "조선 왕조의 법궁, 두 층 처마의 정전",
      en: "The throne hall of the Joseon dynasty, with two tiers of eaves",
    },
    intro: [
      {
        ko: "근정전은 1395년 태조가 경복궁을 세울 때 지은 정전으로, 임진왜란 때 불타 1867년 흥선대원군의 중건으로 지금의 모습을 갖췄습니다. 국보 제223호로 지정된 조선 궁궐 건축의 중심이며, 왕의 즉위식과 조회, 외국 사신 접견 같은 국가 의식이 열린 곳입니다. '근정'은 '부지런히 정사하면 하늘이 돕는다'는 뜻을 담고 있습니다.",
        en: "Geunjeongjeon is the main throne hall of Gyeongbokgung, first built in 1395 when King Taejo founded the palace. It burned during the Imjin War and was rebuilt in 1867 under Regent Heungseon, which is the building seen today. Designated National Treasure No. 223, it hosted coronations, royal audiences and receptions for foreign envoys; the name means 'diligent governance earns heaven's help'.",
      },
      {
        ko: "건물 앞에는 넓은 월대가 놓이고 그 아래로 품계석이 줄지어 서 있습니다. 사진처럼 마당에서 올려다보면 2층 중층의 팔작지붕과 두 줄로 겹친 공포, 단청의 붉은 기둥이 한눈에 들어옵니다. 바닥에 깔린 네모난 박석과 좌우로 늘어선 회랑도 근정전 마당의 특징입니다.",
        en: "A wide stone terrace stands in front of the hall, with rank stones lined up below it. Seen from the courtyard as here, you get the two-storey hip-and-gable roof, the double rows of bracketing and the red dancheong columns at once. The square paving stones and the corridors running along both sides are signatures of this courtyard.",
      },
    ],
    clues: [
      {
        ko: "두 층으로 겹친 처마와 지붕 위의 잡상, 단청의 붉은 기둥. 조선 궁궐 가운데 2층 정전은 근정전이 대표적입니다.",
        en: "Two stacked tiers of eaves with roof figurines and red painted columns: among Joseon palaces, a two-storey throne hall means Geunjeongjeon.",
      },
      {
        ko: "앞마당의 품계석(작은 돌기둥)과 넓은 월대. 신하가 품계에 따라 서던 자리가 그대로 남아 있습니다.",
        en: "The rank stones in the forecourt and the broad terrace, where officials stood in order of rank.",
      },
      {
        ko: "배경의 산과 도심 빌딩. 뒤로 북악산 능선이 보이고 좌우로는 현대식 건물이 섞여 서울 도심임을 알려 줍니다.",
        en: "Mountains behind with city buildings at the edges — the Bukaksan ridge with modern Seoul around it.",
      },
    ],
    lookalikes: [
      {
        ko: "창덕궁 인정전은 단층 건물이고 마당이 좁으며 박석이 깔린 안뜰 느낌이 강합니다. 근정전처럼 넓은 월대와 품계석이 없습니다.",
        en: "Changdeokgung's Injeongjeon is a single-storey hall with a tighter courtyard and no broad terrace or rank stones.",
      },
      {
        ko: "덕수궁 석조전은 서양식 석조 건물이고, 종묘 정전은 정면이 길게 이어진 일자형 건물입니다.",
        en: "Deoksugung's Seokjojeon is a Western stone building, and Jongmyo's main hall is a long, single-line hall.",
      },
    ],
    credit: {
      file: "gyeongbokgung.jpg",
      author: { ko: "kallerna", en: "kallerna" },
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File%3AGeunjeongjeon_Seoul.jpg",
    },
  },
  {
    id: "oia-santorini",
    name: { ko: "오이아, 산토리니", en: "Oia, Santorini" },
    region: { ko: "산토리니 섬, 그리스", en: "Santorini, Greece" },
    coords: "36.4618, 25.3753",
    tagline: {
      ko: "칼데라 절벽 위에 하얀 집과 파란 돔이 겹친 마을",
      en: "White houses and blue domes stacked on the caldera cliff",
    },
    intro: [
      {
        ko: "오이아는 산토리니 섬 북서쪽, 화산이 무너져 생긴 칼데라 절벽 위에 붙은 마을입니다. 집들은 절벽을 깎아 만든 계단식 터에 올라앉아 있고, 지붕과 벽은 하얀 석회로 덮여 있습니다. 1956년 아모르고스 지진으로 큰 피해를 입은 뒤 마을을 다시 지으면서 지금의 하얀 마을 풍경이 자리 잡았습니다.",
        en: "Oia sits on the north-west rim of Santorini, on the caldera cliff left by a collapsed volcano. Houses perch on terraces cut into the rock, their walls and roofs coated in white lime. After the 1956 Amorgos earthquake the village was rebuilt, and that rebuilding fixed the whitewashed look we know today.",
      },
      {
        ko: "사진의 파란 돔은 마을 교회들의 지붕입니다. 하얀 벽과 파란 돔, 아치형 종탑, 좁은 계단 길, 절벽 아래로 이어지는 에게해의 짙은 파랑이 한 화면에 겹칩니다. 해 질 무렵이면 마을 전체가 붉게 물들어 일몰을 보려는 사람들로 골목이 가득 찹니다.",
        en: "The blue domes in the photo are the roofs of village churches. White walls, blue domes, arched bell towers, stepped lanes and the deep blue of the Aegean below all overlap in one frame. At sunset the whole village turns red and the lanes fill with people waiting for the light.",
      },
    ],
    clues: [
      {
        ko: "하얗게 칠한 곡선 지붕과 파란 반구 돔. 그리스 키클라데스 제도 교회의 전형입니다.",
        en: "Curved whitewashed roofs with blue hemispherical domes — a Cycladic church type.",
      },
      {
        ko: "건물이 절벽 위에 계단처럼 겹쳐 있고, 그 아래로 바다가 수직으로 떨어집니다. 해안 평지 마을이 아닙니다.",
        en: "Buildings stacked like steps on a cliff with sea directly below — not a flat coastal town.",
      },
      {
        ko: "테라스의 수영장과 흰 가구, 난간의 석회 마감. 관광객용 숙소로 개조된 절벽 집들의 특징입니다.",
        en: "Terraces with small pools, white furniture and lime-washed parapets: cliff houses converted into guest rooms.",
      },
    ],
    lookalikes: [
      {
        ko: "미코노스의 리틀 베니스는 바다 바로 옆 2~3층 집과 풍차가 특징이고, 절벽 위 계단식 배치가 아닙니다.",
        en: "Mykonos's Little Venice has waterfront three-storey houses and windmills rather than stepped cliff terraces.",
      },
      {
        ko: "이탈리아 아말피의 포시타노는 파란 돔 대신 파스텔 회벽과 둥근 우산 소나무, 가파른 계단 골목이 이어집니다.",
        en: "Positano on the Amalfi coast shows pastel plaster and umbrella pines, not blue domes.",
      },
    ],
    credit: {
      file: "oia.jpg",
      author: { ko: "Giles Laurent", en: "Giles Laurent" },
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File%3A1000_Three_domes_of_Oia_in_Santorini_Photo_by_Giles_Laurent.jpg",
    },
  },
  {
    id: "sydney-opera",
    name: { ko: "시드니 오페라하우스", en: "Sydney Opera House" },
    region: { ko: "시드니, 호주", en: "Sydney, Australia" },
    coords: "-33.8568, 151.2153",
    tagline: {
      ko: "항구의 곶 위에 조개껍질을 세워 놓은 듯한 공연장",
      en: "Concert halls that look like shells standing on a harbour point",
    },
    intro: [
      {
        ko: "시드니 오페라하우스는 덴마크 건축가 유타 존의 설계로 1959년 공사를 시작해 1973년 문을 연 공연장입니다. 벤넬롱 포인트라는 곶 위에 세워져 있어 물 위에 떠 있는 것처럼 보이고, 지붕은 1,056,006장의 스웨덴산 타일로 덮여 있습니다. 2007년 유네스코 세계유산에 등재된, 20세기 건축 가운데 가장 유명한 건물 중 하나입니다.",
        en: "Sydney Opera House was designed by Danish architect Jørn Utzon, begun in 1959 and opened in 1973. It stands on Bennelong Point so it appears to float on the water, and its shells are clad in 1,056,006 Swedish tiles. Inscribed as a UNESCO World Heritage site in 2007, it is one of the most famous buildings of the twentieth century.",
      },
      {
        ko: "사진은 밤에 물 건너에서 찍었습니다. 하얀 조개 지붕이 조명을 받아 빛나고, 오른쪽 뒤로 시드니 하버브리지의 철골 아치가 어둠 속에 겹칩니다. 낮에 찍으면 지붕 타일의 광택과 계단식 유리벽, 콘서트홀 입구의 계단이 함께 보입니다.",
        en: "This one is shot at night from across the water: the white shells glow under floodlights and the steel arch of the Sydney Harbour Bridge sits in the dark behind them. By day you would also see the tile sheen, the glass foyers and the monumental steps.",
      },
    ],
    clues: [
      {
        ko: "여러 개의 곡선 지붕이 서로 겹쳐 조개나 돛처럼 보이는 형태. 다른 나라에는 같은 모양의 대형 공연장이 없습니다.",
        en: "Overlapping curved shells, like sails or shells — no other country has a concert hall in this shape.",
      },
      {
        ko: "건물이 삼면이 물에 둘러싸인 곶 위에 있다는 점과, 배경의 거대한 철골 아치 다리.",
        en: "The site is a point surrounded by water on three sides, with a huge steel arch bridge behind.",
      },
      {
        ko: "지붕의 흰색 타일 격자 무늬. 밤 사진에서도 조명을 받은 지붕에 격자가 보입니다.",
        en: "The white tile grid on the shells is visible even at night under the lights.",
      },
    ],
    lookalikes: [
      {
        ko: "오클랜드 하버브리지는 다리만 있고 공연장이 없습니다. 홍콩 컬처럴센터는 곡선 대신 경사진 평면 지붕입니다.",
        en: "Auckland Harbour Bridge has only the bridge; Hong Kong's Cultural Centre has sloped flat roofs, not shells.",
      },
      {
        ko: "두바이 오페라하우스는 유리와 금속의 유선형 박스 형태이고, 항구의 곶 위에 서 있지 않습니다.",
        en: "Dubai Opera is a streamlined glass and metal box and does not stand on a harbour point.",
      },
    ],
    credit: {
      file: "sydney.jpg",
      author: { ko: "Diliff", en: "Diliff" },
      license: "CC BY-SA 3.0",
      url: "https://commons.wikimedia.org/wiki/File%3ASydney_Opera_House_-_Dec_2008.jpg",
    },
  },
  {
    id: "machu-picchu",
    name: { ko: "마추픽추", en: "Machu Picchu" },
    region: { ko: "쿠스코주, 페루", en: "Cusco Region, Peru" },
    coords: "-13.1631, -72.545",
    tagline: {
      ko: "안데스 산허리 2,430m에 남은 잉카의 도시",
      en: "An Inca city at 2,430 m on an Andean ridge",
    },
    intro: [
      {
        ko: "마추픽추는 15세기 중엽 잉카 제국의 파차쿠티 황제 때 지어진 산악 도시입니다. 해발 2,430m의 산허리에 계단식 농경지와 석조 건물, 신전이 남아 있고, 아래로는 우루밤바 강이 S자로 흐르는 협곡이 내려다보입니다. 1911년 미국의 역사학자 하이럼 빙엄이 이곳을 세계에 알렸고, 1983년 유네스코 세계유산이 됐습니다.",
        en: "Machu Picchu is a mountain city built in the mid-15th century under the Inca emperor Pachacuti. At 2,430 m, its terraced fields, stone buildings and shrines survive on a ridge above the S-shaped bend of the Urubamba river. American historian Hiram Bingham brought it to world attention in 1911, and it became a UNESCO World Heritage site in 1983.",
      },
      {
        ko: "사진은 전망대에서 도시 전체를 내려다본 구도입니다. 초록 산등성이 겹겹이 이어지고, 그 사이로 안개가 낮게 깔립니다. 날씨가 맑으면 뒤편의 와이나픽추 봉우리까지 보이지만, 구름이 많으면 이 사진처럼 도시와 계단밭만 또렷하게 남습니다.",
        en: "The photo looks down on the whole city from the classic viewpoint: green ridges layer into the distance with low cloud between them. On a clear day Huayna Picchu appears behind; with more cloud, as here, the city and its terraces stand out alone.",
      },
    ],
    clues: [
      {
        ko: "산등성이를 따라 이어지는 계단식 밭과, 지붕 없이 돌담만 남은 집터들. 잉카 특유의 정교한 석축입니다.",
        en: "Terraces following the ridge and roofless stone house foundations — classic Inca masonry.",
      },
      {
        ko: "도시를 감싸는 급한 절벽과 구름, 그리고 멀리 골짜기로 흐르는 강. 안데스 고산 지대의 지형입니다.",
        en: "Sheer cliffs and cloud around the site, with a river far below in the valley: high Andes terrain.",
      },
      {
        ko: "배경의 뾰족한 봉우리(와이나픽추)와 안개. 같은 각도로 찍은 사진이 많아 구도만으로도 특정됩니다.",
        en: "The sharp peak (Huayna Picchu) behind and drifting mist — the framing alone identifies it.",
      },
    ],
    lookalikes: [
      {
        ko: "치첸이트사는 유카탄 평지의 계단식 피라미드이고 주변이 정글 평원입니다. 산허리에 매달린 도시가 아닙니다.",
        en: "Chichen Itza is a stepped pyramid on flat Yucatán ground surrounded by jungle plain, not a city on a ridge.",
      },
      {
        ko: "티칼은 과테말라 정글 속 피라미드 유적이고, 나스카는 사막의 지상화라 마을 유적이 보이지 않습니다.",
        en: "Tikal is pyramids in Guatemalan jungle, and Nazca is desert geoglyphs with no town ruins.",
      },
    ],
    credit: {
      file: "machu.jpg",
      author: { ko: "Diego Delso", en: "Diego Delso" },
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File%3AMachu_Picchu%2C_Per%C3%BA%2C_2015-07-30%2C_DD_47.JPG",
    },
  },
  {
    id: "colosseum-rome",
    name: { ko: "콜로세움", en: "Colosseum" },
    region: { ko: "로마, 이탈리아", en: "Rome, Italy" },
    coords: "41.8902, 12.4922",
    tagline: {
      ko: "80년에 문을 연, 5만 명이 들어가던 로마의 원형 경기장",
      en: "Rome's amphitheatre, opened in AD 80 for some 50,000 spectators",
    },
    intro: [
      {
        ko: "콜로세움은 서기 72년 베스파시아누스 황제가 착공해 80년 티투스 황제 때 완성된 원형 경기장입니다. 검투사 경기와 야수 사냥이 열렸고, 4층으로 겹친 아치와 트라버틴 석회암, 벽돌로 이루어져 있습니다. 한때는 5만 명 가까운 관중이 들어갔으며, 지금은 로마 포룸과 함께 로마를 찾는 사람들이 가장 먼저 찾는 유적입니다.",
        en: "The Colosseum is an amphitheatre begun by Emperor Vespasian in AD 72 and completed under Titus in AD 80. Gladiator fights and wild-animal hunts took place here, in a structure of travertine, brick and four stacked tiers of arches. It once held close to 50,000 spectators and is now the first ruin visitors seek out in Rome, together with the Forum.",
      },
      {
        ko: "사진은 해 질 무렵 바깥에서 찍어 아치가 주황빛을 받습니다. 오른쪽 벽면은 지진과 석재 반출로 무너져 안쪽의 복도와 관중석 구조가 드러나 있고, 왼쪽은 바깥벽이 온전히 남아 있습니다. 이 비대칭 실루엣이 콜로세움을 다른 원형 극장과 구분하는 가장 쉬운 단서입니다.",
        en: "This shot is from outside at dusk, the arches catching orange light. The right-hand wall has collapsed through earthquakes and stone removal, exposing the inner corridors and seating, while the left wall still stands full height. That asymmetry is the easiest way to tell the Colosseum from other arenas.",
      },
    ],
    clues: [
      {
        ko: "네 층으로 겹친 아치와 각 층의 기둥 양식 차이. 아래로 갈수록 두꺼운 기둥이 서 있습니다.",
        en: "Four stacked tiers of arches with different column orders, heaviest at the bottom.",
      },
      {
        ko: "한쪽 벽이 무너져 내부 구조가 드러난 비대칭 실루엣. 원형 극장 가운데 이렇게 크게 남은 곳은 드뭅니다.",
        en: "One side collapsed and open to the inside — few arenas survive at this scale with such a broken profile.",
      },
      {
        ko: "주변의 소나무와 로마 포룸 방향의 낮은 폐허. 도심 한가운데 대형 유적이 있다는 점도 특징입니다.",
        en: "Umbrella pines and low ruins toward the Forum, with a monumental ruin in the middle of a living city.",
      },
    ],
    lookalikes: [
      {
        ko: "아크로폴리스는 언덕 위 신전이고 아치가 아닌 열주가 이어집니다. 님의 원형경기장(프랑스)은 훨씬 작고 외벽이 온전합니다.",
        en: "The Acropolis is a hilltop temple of colonnades, not arches; the arena at Nîmes is far smaller with an intact outer wall.",
      },
      {
        ko: "페트라는 암벽을 깎아 만든 도시라 석조 아치가 암벽에 붙은 모양이고, 주변이 사막 절벽입니다.",
        en: "Petra is carved into rock, so its arches are cut into cliff faces in desert surroundings.",
      },
    ],
    credit: {
      file: "colosseum.jpg",
      author: { ko: "Wilfredor", en: "Wilfredor" },
      license: "CC0",
      url: "https://commons.wikimedia.org/wiki/File%3AColosseum_of_Rome%2C_Italy.jpg",
    },
  },
  {
    id: "hallstatt-austria",
    name: { ko: "할슈타트", en: "Hallstatt" },
    region: { ko: "잘츠카머구트, 오스트리아", en: "Salzkammergut, Austria" },
    coords: "47.5622, 13.6493",
    tagline: {
      ko: "호수와 절벽 사이 좁은 땅에 들어선 소금 광산 마을",
      en: "A salt-mining village squeezed between lake and cliff",
    },
    intro: [
      {
        ko: "할슈타트는 오스트리아 잘츠카머구트 지역, 할슈타트 호수의 서쪽 기슭에 붙은 작은 마을입니다. 뒤로는 다흐슈타인 산맥의 급한 절벽이, 앞으로는 호수가 있어 마을이 들어설 땅이 거의 없습니다. 이곳의 소금 광산은 7,000년 전부터 채굴된 것으로 알려져 있으며, 1997년 잘츠카머구트 문화경관의 일부로 유네스코 세계유산에 등재됐습니다.",
        en: "Hallstatt is a small village on the western shore of Hallstätter See in Austria's Salzkammergut. Steep Dachstein cliffs rise behind it and the lake lies in front, leaving almost no flat land. Salt has been mined here for some 7,000 years, and in 1997 the village became part of the UNESCO World Heritage cultural landscape of the Salzkammergut.",
      },
      {
        ko: "마을 중심에는 16세기 르네상스 양식의 집들이 비좁게 붙어 있고, 호숫가에는 뾰족한 첨탑을 세운 교회가 서 있습니다. 사진처럼 호수 건너에서 찍으면 산비탈에 겹겹이 붙은 지붕과 물 위로 늘어선 집들이 함께 담깁니다. 겨울에는 지붕에 눈이 쌓이고 호수에 안개가 낮게 깔립니다.",
        en: "In the centre, 16th-century Renaissance houses stand shoulder to shoulder, and a church with a slender spire sits at the water's edge. Photographed from across the lake, as here, the roofs stacked up the slope and the houses lining the shore appear together. In winter snow settles on the roofs and mist hangs low over the water.",
      },
    ],
    clues: [
      {
        ko: "호수에 바로 닿을 듯 선 집들과 뒤쪽의 수직 절벽, 그 사이로 이어지는 좁은 길. 평지가 거의 없는 지형입니다.",
        en: "Houses almost touching the water with a vertical cliff behind and a narrow lane between: terrain with almost no flat ground.",
      },
      {
        ko: "뾰족한 첨탑과 시계가 있는 작은 교회, 알프스식 박공지붕과 나무 발코니.",
        en: "A slender spire and small clock tower, Alpine gable roofs and timber balconies.",
      },
      {
        ko: "물빛이 짙은 청록색인 호수와 잔물결. 오스트리아 알프스 호수의 석회 성분이 만드는 색입니다.",
        en: "Deep turquoise lake water — the colour limestone gives Alpine lakes in Austria.",
      },
    ],
    lookalikes: [
      {
        ko: "스위스 브리엔츠 호수도 비슷하지만, 할슈타트처럼 절벽과 호수가 맞닿은 좁은 마을 형태는 드뭅니다.",
        en: "Lake Brienz in Switzerland looks similar, but few villages are wedged this tightly between cliff and water.",
      },
      {
        ko: "체코 체스키크롬로프는 블타바 강이 굽이치는 안쪽에 마을이 있고, 프랑스 안시는 운하와 중세 성이 중심입니다.",
        en: "Český Krumlov sits inside a bend of the Vltava, and Annecy is built around canals and a castle.",
      },
    ],
    credit: {
      file: "hallstatt.jpg",
      author: { ko: "C.Stadler/Bwag", en: "C.Stadler/Bwag" },
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File%3AHallstatt_-_Zentrum_.JPG",
    },
  },
  {
    id: "gamcheon-busan",
    name: { ko: "감천문화마을", en: "Gamcheon Culture Village" },
    region: { ko: "부산 사하구, 대한민국", en: "Saha-gu, Busan, South Korea" },
    coords: "35.0974, 129.0106",
    tagline: {
      ko: "산비탈에 계단처럼 쌓인 집들, 벽화로 물든 마을",
      en: "Houses stacked like stairs on a hillside, painted with murals",
    },
    intro: [
      {
        ko: "감천문화마을은 부산 사하구의 산비탈에 형성된 마을로, 1950년 한국전쟁 때 피난민들이 모여 살기 시작했습니다. 집집마다 아래집 지붕이 위집 마당이 될 만큼 경사가 급해 '부산의 마추픽추'라고도 불립니다. 2009년부터 문화마을 조성 사업으로 골목과 집을 정비하고 벽화와 공방을 들이면서 관광지로 바뀌었습니다.",
        en: "Gamcheon Culture Village grew on a hillside in Saha-gu, Busan, when refugees settled here during the Korean War. The slope is so steep that one house's roof is the next one's yard, which is why it is nicknamed 'Busan's Machu Picchu'. From 2009 a culture-village project repaved the lanes, repainted the houses and brought in studios and murals, turning it into a destination.",
      },
      {
        ko: "사진처럼 아래에서 올려다보면 파스텔색 집들이 계단식으로 겹치고, 그 사이로 좁은 계단 골목이 이어집니다. 마을 위쪽의 산복도로에서는 부산항과 감천만이 한눈에 내려다보입니다. 지금도 주민이 사는 마을이라 큰 소리를 내지 않고, 집 앞을 함부로 들여다보지 않는 것이 예의입니다.",
        en: "Seen from below, as in the photo, pastel houses overlap in steps with narrow stairways between them. From the mountain road above, the port of Busan and Gamcheon bay open up at once. People still live here, so visitors are asked to keep the noise down and not peer into doorways.",
      },
    ],
    clues: [
      {
        ko: "경사진 지형에 계단처럼 겹친 낮은 집들, 골목마다 이어지는 계단. 지붕 위가 곧 위집의 마당입니다.",
        en: "Low houses stacked like steps on a slope, with stairways between them; one roof becomes the next yard.",
      },
      {
        ko: "벽화와 색칠한 벽, 작은 공방과 카페. 주거지가 관광지로 바뀌며 생긴 표시입니다.",
        en: "Murals, painted walls and small studios and cafés — the marks of a residential area turned destination.",
      },
      {
        ko: "아래로 보이는 항구와 바다. 부산 북항과 감천만의 모양이 부산임을 알려 줍니다.",
        en: "The harbour and sea below: the shape of Busan's north port and Gamcheon bay.",
      },
    ],
    lookalikes: [
      {
        ko: "북촌한옥마을은 기와지붕의 한옥이 이어지고 경사가 완만합니다. 감천처럼 색색의 집이 계단식으로 쌓이지 않습니다.",
        en: "Bukchon is a gentler slope of tiled hanok roofs, not stacked colourful houses.",
      },
      {
        ko: "이화벽화마을도 벽화가 있지만 규모가 작고 낮은 언덕이며, 항구가 내려다보이지 않습니다.",
        en: "Ihwa Mural Village has murals too but is smaller, lower and has no harbour view.",
      },
    ],
    credit: {
      file: "gamcheon.jpg",
      author: { ko: "Bernard Gagnon", en: "Bernard Gagnon" },
      license: "CC0",
      url: "https://commons.wikimedia.org/wiki/File%3AGamcheon_Culture_Village.jpg",
    },
  },
  {
    id: "seongsan-jeju",
    name: { ko: "성산일출봉", en: "Seongsan Ilchulbong" },
    region: { ko: "제주 서귀포시, 대한민국", en: "Seogwipo, Jeju, South Korea" },
    coords: "33.4586, 126.9425",
    tagline: {
      ko: "바다 위로 솟은 182m 응회구, 분화구가 왕관처럼 남은 봉우리",
      en: "A 182 m tuff cone rising from the sea, its crater like a crown",
    },
    intro: [
      {
        ko: "성산일출봉은 제주도 동쪽 끝, 바다와 맞닿은 곳에 솟은 높이 182m의 화산체입니다. 약 5,000년 전 얕은 바다에서 화산이 분출하면서 쌓인 응회구(tuff cone)로, 정상에는 지름 약 600m의 넓고 평평한 분화구가 남아 있습니다. 성벽처럼 깎인 절벽과 그 위의 풀밭이 특징이며, 2007년 제주 화산섬과 용암동굴의 일부로 유네스코 자연유산에 등재됐습니다.",
        en: "Seongsan Ilchulbong is a 182 m volcanic cone at the eastern tip of Jeju, rising straight from the sea. It is a tuff cone built by eruptions in shallow water about 5,000 years ago, and its flat summit holds a crater roughly 600 m across. Its cliff walls and grassy rim are its signature; in 2007 it was inscribed with Jeju's volcanic island and lava tubes as a UNESCO natural site.",
      },
      {
        ko: "사진은 봉우리 앞에서 찍어 절벽의 층층이 쌓인 화산재와 위쪽의 초록 능선이 함께 보입니다. 동쪽에 있어 해가 가장 먼저 뜨는 곳으로 유명하고, 정상에 오르면 분화구 안쪽과 맞은편의 섬 우도가 내려다보입니다.",
        en: "Shot from the foot of the cone, the photo shows layered volcanic ash in the cliff and the green rim above. Because it faces east it is famous for the year's first sunrise, and from the top you look into the crater and across to the island of Udo.",
      },
    ],
    clues: [
      {
        ko: "바다에 바로 닿은 채 성벽처럼 수직으로 깎인 절벽과, 그 위로 완만하게 이어진 풀밭 능선.",
        en: "Cliff walls cut vertically straight out of the sea, with a gently rounded grassy rim above.",
      },
      {
        ko: "절벽에 드러난 층층의 화산재 퇴적층. 응회구 특유의 두께입니다.",
        en: "Layers of volcanic ash exposed in the cliff — the thick bedding of a tuff cone.",
      },
      {
        ko: "주변에 다른 높은 산이 없고 사방이 바다와 평지. 제주 동쪽 해안의 지형입니다.",
        en: "No higher mountains nearby, sea and flat land all around: the east Jeju coast.",
      },
    ],
    lookalikes: [
      {
        ko: "새별오름·용눈이오름·다랑쉬오름은 모두 제주 오름이지만, 바다에 붙어 있지 않고 분화구 모양과 능선이 다릅니다.",
        en: "Saebyeol, Yongnuni and Darangshi are Jeju cones too, but they sit inland with different crater shapes.",
      },
      {
        ko: "제주 밖의 다른 화산섬(예: 울릉도)은 봉우리가 여러 개 이어지고 절벽 아래 파도가 다른 양상입니다.",
        en: "Other volcanic islands such as Ulleungdo have chains of peaks rather than one cone at the shore.",
      },
    ],
    credit: {
      file: "seongsan.jpg",
      author: { ko: "Basile Morin", en: "Basile Morin" },
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File%3AHydrangea_macrophylla_in_front_of_Seongsan_Ilchulbong_volcano_at_blue_hour_in_Jeju_Island_South_Korea.jpg",
    },
  },
  {
    id: "cheomseongdae-gyeongju",
    name: { ko: "첨성대", en: "Cheomseongdae" },
    region: { ko: "경주, 대한민국", en: "Gyeongju, South Korea" },
    coords: "35.8347, 129.219",
    tagline: {
      ko: "돌 362개로 쌓은 신라의 천문대, 병 모양 석조 구조물",
      en: "Silla's observatory of 362 stones, shaped like a bottle",
    },
    intro: [
      {
        ko: "첨성대는 경주에 남은 신라 시대의 석조 구조물로, 선덕여왕 재위 기간(632~647년)에 세워진 것으로 전해집니다. 높이 약 9m, 화강암 362개를 다듬어 곡선으로 쌓았고, 위아래가 좁고 가운데가 불룩한 병 모양입니다. 국보 제31호로 지정되어 있으며, 동아시아에서 가장 오래된 천문대 가운데 하나로 평가됩니다.",
        en: "Cheomseongdae is a stone structure from the Silla kingdom in Gyeongju, said to have been built during the reign of Queen Seondeok (632–647). About 9 m tall, it is built from 362 dressed granite blocks in a curve that narrows at top and bottom and swells in the middle, like a bottle. Designated National Treasure No. 31, it is considered one of the oldest observatories in East Asia.",
      },
      {
        ko: "주변은 넓은 들판과 낮은 능선, 계림 숲과 남천이 이어집니다. 사진처럼 맑은 하늘 아래 홀로 서 있는 모습이 자주 찍히며, 밤에는 구조물에 조명이 들어옵니다. 규모는 크지 않지만 좌우 대칭의 곡선과 창문 하나가 인상적인 실루엣을 만듭니다.",
        en: "Around it are wide fields, low ridges, the Gyerim forest and the Namcheon stream. It is most often photographed standing alone under a clear sky, as here, and at night it is lit. It is not large, but its symmetrical curve and single opening make an unmistakable silhouette.",
      },
    ],
    clues: [
      {
        ko: "가운데가 불룩한 병 모양의 곡선과, 아래위로 좁아지는 단면. 같은 형태의 석조물이 거의 없습니다.",
        en: "A bottle-shaped curve that swells in the middle and narrows at both ends — a shape almost unique to this structure.",
      },
      {
        ko: "잘 다듬은 화강암 블록의 규칙적인 줄눈과 남쪽을 향한 네모난 창.",
        en: "Regular joints of dressed granite blocks and the square opening facing south.",
      },
      {
        ko: "주변이 넓은 평지와 낮은 숲, 멀리 능선. 도심 빌딩이 아니라 경주의 고분군·들판 지형입니다.",
        en: "Flat open ground, low woods and distant ridges — Gyeongju's field and tomb landscape rather than a city.",
      },
    ],
    lookalikes: [
      {
        ko: "석빙고는 반원형 아치를 이룬 얼음 저장고이고, 분황사 모전석탑은 벽돌 모양으로 다듬은 돌을 층층이 쌓은 탑입니다.",
        en: "Seokbinggo is a half-circular ice store, and the Bunhwangsa pagoda is built of brick-shaped stones stacked in tiers.",
      },
      {
        ko: "익산 미륵사지 석탑은 목탑을 돌로 옮긴 듯한 사각 층탑이라 병 모양 곡선이 없습니다.",
        en: "The Mireuksa pagoda in Iksan is a square stone copy of a wooden pagoda, with no bottle curve.",
      },
    ],
    credit: {
      file: "cheomseongdae.jpg",
      author: { ko: "Basile Morin", en: "Basile Morin" },
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File%3ACheomseongdae_Observatory_under_blue_sky_in_Gyeongju_South_Korea.jpg",
    },
  },
  {
    id: "fushimi-inari-kyoto",
    name: { ko: "후시미이나리 신사", en: "Fushimi Inari Taisha" },
    region: { ko: "교토, 일본", en: "Kyoto, Japan" },
    coords: "34.9671, 135.7727",
    tagline: {
      ko: "산길을 따라 수천 개의 주홍 토리이가 이어지는 신사",
      en: "A shrine where thousands of vermilion torii line the mountain path",
    },
    intro: [
      {
        ko: "후시미이나리 신사는 711년에 창건된 교토 남쪽의 신사로, 벼와 상업의 신인 이나리를 모십니다. 신사 뒤의 이나리야마(233m) 산길을 따라 수천 개의 주홍색 토리이가 늘어서 '센본토리이(천 개의 문)'라고 불립니다. 토리이는 개인과 기업이 소원을 빌며 봉납한 것으로, 기둥 뒷면에 봉납한 사람의 이름이 새겨져 있습니다.",
        en: "Fushimi Inari Taisha, founded in 711 south of Kyoto, honours Inari, the deity of rice and commerce. Thousands of vermilion torii line the trail up Inariyama (233 m) behind the shrine, which is why it is called Senbon Torii, 'a thousand gates'. Each gate was donated by an individual or a company, and the donor's name is carved on the back of its pillars.",
      },
      {
        ko: "사진은 토리이가 빽빽하게 이어지는 구간을 정면에서 찍은 모습입니다. 주홍 기둥과 검은 머리 부분이 반복되면서 원근감이 강하게 생기고, 낮에는 빛이 틈으로 새어 들어옵니다. 산길은 한 바퀴 도는 데 두 시간 가까이 걸리고, 중간중간 작은 신사와 여우 석상이 나옵니다.",
        en: "This photo looks straight down a dense run of gates: vermilion pillars and black lintels repeat into strong perspective, with daylight leaking between them. A full loop of the mountain trail takes close to two hours, passing small shrines and fox statues along the way.",
      },
    ],
    clues: [
      {
        ko: "같은 모양의 주홍 토리이가 끝없이 반복되는 터널. 이 밀도는 후시미이나리에서만 볼 수 있습니다.",
        en: "Endless repetition of identical vermilion gates forming a tunnel — a density found only here.",
      },
      {
        ko: "기둥 아래쪽의 검은 받침과 기둥 뒷면의 글자. 봉납자의 이름이 새겨져 있습니다.",
        en: "Black bases at the foot of the pillars and inscriptions on their backs — the donors' names.",
      },
      {
        ko: "산길의 계단과 돌바닥, 주변의 상록수. 도심 신사가 아니라 산자락 사찰·신사입니다.",
        en: "Stone steps, paved path and evergreen trees: a shrine on a wooded mountainside, not in a city.",
      },
    ],
    lookalikes: [
      {
        ko: "기요미즈데라는 커다란 무대와 목조 본당이 특징이고, 토리이 터널이 없습니다.",
        en: "Kiyomizu-dera is known for its great wooden stage, not a torii tunnel.",
      },
      {
        ko: "이쓰쿠시마 신사는 바다 위에 세운 큰 토리이 하나가 상징이고, 센소지는 도쿄의 대문과 탑이 중심입니다.",
        en: "Itsukushima has one great gate standing in the sea, and Senso-ji is defined by its gate and pagoda in Tokyo.",
      },
    ],
    credit: {
      file: "fushimi.jpg",
      author: { ko: "Balon Greyjoy", en: "Balon Greyjoy" },
      license: "CC0",
      url: "https://commons.wikimedia.org/wiki/File%3A20181110_Fushimi_Inari_Torii_12.jpg",
    },
  },
  {
    id: "tower-bridge-london",
    name: { ko: "타워브리지", en: "Tower Bridge" },
    region: { ko: "런던, 영국", en: "London, United Kingdom" },
    coords: "51.5055, -0.0754",
    tagline: {
      ko: "가운데가 두 쪽으로 열리는 런던 템스강의 도개교",
      en: "The bascule bridge over the Thames whose middle opens in two leaves",
    },
    intro: [
      {
        ko: "타워브리지는 1886년에 공사를 시작해 1894년에 문을 연 런던 템스강의 도개교입니다. 호레이스 존스가 설계했고, 길이는 약 244m입니다. 커다란 배가 지나갈 때 가운데 다리 부분이 두 쪽으로 들려 올라가고, 다리 위쪽에는 두 개의 보행 통로가 있습니다. 빅토리아 고딕 양식의 석조 탑과 파란 강줄기가 이 다리의 표지입니다.",
        en: "Tower Bridge was begun in 1886 and opened in 1894 across the Thames in London. Designed by Horace Jones, it is about 244 m long. When a large ship passes, the two bascule leaves in the middle lift, and two high-level walkways connect the towers above. Its Victorian Gothic stone towers and the blue river are its signature.",
      },
      {
        ko: "사진은 강 건너에서 다리 전체를 담은 구도입니다. 왼쪽 탑 아래로 배가 지나가고, 다리의 파란 철골과 석조 탑의 회색이 대비됩니다. 밤에는 탑과 도로에 조명이 들어와 강 위에 반사됩니다.",
        en: "This view from the far bank takes in the whole bridge: a boat passing under the left tower, blue steelwork against grey stone. At night the towers and roadway are lit and reflect in the river.",
      },
    ],
    clues: [
      {
        ko: "두 개의 고딕 탑과 그 사이를 잇는 두 개의 다리 날개. 가운데가 열리는 구조가 실루엣에 그대로 보입니다.",
        en: "Two Gothic towers with two bascule leaves between them — the opening mechanism is visible in the silhouette.",
      },
      {
        ko: "탑 위쪽을 잇는 수평 보행 통로와, 탑 꼭대기의 뾰족한 지붕·깃발.",
        en: "The horizontal high-level walkways and the pointed roofs and flags on top of the towers.",
      },
      {
        ko: "강 건너편의 현대식 유리 빌딩과 낮은 리버사이드. 템스강 남안에서 본 런던의 스카이라인입니다.",
        en: "Modern glass towers and a low riverside behind: London's skyline from the south bank of the Thames.",
      },
    ],
    lookalikes: [
      {
        ko: "런던브리지는 평범한 콘크리트 다리이고 탑이 없습니다. 웨스트민스터브리지는 국회의사당과 빅벤이 배경입니다.",
        en: "London Bridge is a plain concrete span with no towers; Westminster Bridge is framed by Parliament and Big Ben.",
      },
      {
        ko: "밀레니엄브리지는 보행자용 철제 현수교로, 탑 없이 얇은 케이블만 이어집니다.",
        en: "The Millennium Bridge is a slender pedestrian suspension bridge with no towers.",
      },
    ],
    credit: {
      file: "towerbridge.jpg",
      author: { ko: "Dietmar Rabich", en: "Dietmar Rabich" },
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File%3ALondon%2C_Tower_Bridge_--_2016_--_4676.jpg",
    },
  },
  {
    id: "wat-arun-bangkok",
    name: { ko: "왓아룬", en: "Wat Arun" },
    region: { ko: "방콕 톤부리, 태국", en: "Thonburi, Bangkok, Thailand" },
    coords: "13.7437, 100.4887",
    tagline: {
      ko: "짜오프라야강 서안에 솟은 장식된 첨탑의 사원",
      en: "A temple of ornate spires on the west bank of the Chao Phraya",
    },
    intro: [
      {
        ko: "왓아룬은 방콕 짜오프라야강 서안, 톤부리 지역에 있는 사원입니다. 아유타야 시대인 17세기부터 있었고, 라마 2세 때 다시 지었으며 라마 3세 때 지금의 높이로 키웠습니다. 가운데 프랑(첨탑)은 약 79m로, 표면이 중국 도자기 조각과 채색 타일로 덮여 있어 햇빛에 반짝입니다. 새벽에 강 건너에서 보는 모습이 아름다워 '새벽 사원'이라는 이름이 붙었습니다.",
        en: "Wat Arun stands on the west bank of the Chao Phraya in Thonburi, Bangkok. It dates from the 17th century in the Ayutthaya period, was rebuilt under King Rama II and raised to its present height under Rama III. The central prang is about 79 m tall and covered in fragments of Chinese porcelain and coloured tiles that glitter in the sun. Seen from across the river at dawn it gave the temple its name, the Temple of Dawn.",
      },
      {
        ko: "사진은 해 질 무렵 강 건너에서 찍어 첨탑이 빛을 받고, 나룻배들이 오가는 강물과 사원의 실루엣이 겹칩니다. 첨탑에는 계단이 있어 중간 전망대까지 오를 수 있고, 강 건너 왕궁 쪽에서 배를 타고 건너오는 사람이 많습니다.",
        en: "This shot is from across the river at dusk: the prang catches the light above boats crossing the water. Stairs climb partway up the central tower, and most visitors arrive by ferry from the palace side.",
      },
    ],
    clues: [
      {
        ko: "여러 겹으로 좁아지며 솟는 크메르 양식의 첨탑과, 그 표면을 덮은 도자기 조각·타일 장식.",
        en: "A Khmer-style prang narrowing in tiers, its surface covered in porcelain fragments and tiles.",
      },
      {
        ko: "강 바로 옆에 있는 사원과 나룻배, 강 건너의 왕궁 지붕. 방콕의 강변 풍경입니다.",
        en: "A riverside temple with ferries and the palace roofs across the water: Bangkok's riverfront.",
      },
      {
        ko: "첨탑을 감싼 작은 탑 네 개와 사원 경내의 불상·종. 태국 사원의 배치입니다.",
        en: "Four smaller prangs around the central tower, with Buddha images and bells in the grounds.",
      },
    ],
    lookalikes: [
      {
        ko: "왓포는 거대한 와불상과 탑이 낮은 사원이고 강가의 첨탑이 없습니다. 왓프라깨우는 왕궁 안에 있고 황금 탑과 에메랄드 불상을 모십니다.",
        en: "Wat Pho is famous for its reclining Buddha and has no river-side spire; Wat Phra Kaew sits inside the palace with the Emerald Buddha.",
      },
      {
        ko: "왓트라이밋은 금빛 불상이 있는 도심 사원으로, 강변에 서 있지 않습니다.",
        en: "Wat Traimit, with its golden Buddha, is a city temple rather than a riverside one.",
      },
    ],
    credit: {
      file: "watarun.jpg",
      author: { ko: "Trip.with.taste", en: "Trip.with.taste" },
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File%3AWat_Arun_on_the_sunset.jpg",
    },
  },
];

export function getSpotGuide(id: string): SpotGuide | undefined {
  return spotGuides.find((guide) => guide.id === id);
}

/** 도감 본문 글자 수(공백 제외) — 분량 점검용 */
export function guideCharCount(guide: SpotGuide, lang: "ko" | "en" = "ko"): number {
  return [...guide.intro, ...guide.clues, ...guide.lookalikes]
    .map((text) => text[lang])
    .join("")
    .replace(/\s/g, "").length;
}
