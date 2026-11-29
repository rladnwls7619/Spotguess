export type Lang = "ko" | "en";

/**
 * UI 문자열 사전. 새 문구는 ko에 먼저 추가하면 en에도 같은 키가 강제된다.
 */
const ko = {
  "app.tagline": "사진으로 떠나는 위치 추리 게임",

  "nav.home": "홈",
  "nav.upload": "올리기",
  "nav.rank": "랭킹",
  "nav.profile": "프로필",

  "header.login": "로그인",
  "header.logout": "로그아웃",
  "header.langLabel": "언어 변경",

  "hero.badge": "오늘의 챌린지 · 매일 새 문제",
  "hero.title1": "이 사진,",
  "hero.title2": "어디일까요?",
  "hero.sub": "한 장의 사진으로 세계를 여행하세요. 맞히면 점수, 올리면 보너스.",
  "hero.players": "오늘 {n}명이 참여했어요",
  "hero.cta": "첫 문제 풀기",

  "demo.title": "플레이 방식 미리보기",
  "demo.sub": "취향대로 골라 플레이하세요",
  "demo.light": "라이트",
  "demo.lightMode": "4지선다",
  "demo.map": "고수",
  "demo.mapMode": "지도 핀",
  "demo.lightHint": "정답이라고 생각하는 곳을 골라보세요",
  "demo.mapHint": "지도에서 위치를 찍어보세요",
  "demo.pickHint": "지도를 눌러 핀을 놓아보세요",
  "demo.correct": "정답이에요!",
  "demo.wrong": "아쉬워요, 정답은 {answer}",
  "demo.gotPoints": "+{n}P",
  "demo.distance": "실제 거리 {d}",
  "demo.submit": "정답 확인",
  "demo.reset": "다시 해보기",
  "demo.answerTag": "정답",

  "feed.title": "지금 올라온 문제",
  "feed.sub": "최신 · 인기 순",
  "feed.chipNew": "최신",
  "feed.chipHot": "인기",
  "feed.plays": "{n}명 참여",
  "feed.minutesAgo": "{n}분 전",
  "feed.hoursAgo": "{n}시간 전",
  "feed.play": "풀기",
  "feed.by": "출제 {name}",
  "feed.more": "문제 더 보기",

  "diff.easy": "쉬움",
  "diff.normal": "보통",
  "diff.hard": "어려움",

  "play.title": "문제 풀기",
  "play.back": "뒤로",
  "play.question": "이 사진은 어디일까요?",
  "play.lightMode": "라이트 · 4지선다 100점",
  "play.mapMode": "고수 · 지도 핀 최대 1,000점",
  "play.submit": "제출하기",
  "play.selectFirst": "답을 먼저 선택해 주세요",
  "play.resultTitle": "결과",
  "play.correctAnswer": "정답은 {answer}",
  "play.distance": "실제 거리 {d}",
  "play.earned": "획득 점수",
  "play.next": "다음 문제",
  "play.share": "친구에게 공유",
  "play.again": "다시 풀기",
  "play.emptyChoice": "보기를 선택해 주세요",
  "play.emptyPin": "지도에 핀을 찍어 주세요",
  "play.points": "{n}P",

  "upload.title": "사진 올리기",
  "upload.sub": "오늘 찍은 사진으로 문제를 만들어 보세요",
  "upload.step1": "사진 선택",
  "upload.step1Desc": "브라우저에서 EXIF GPS를 읽어 위치를 자동으로 채웁니다.",
  "upload.step2": "위치 확인",
  "upload.step2Desc": "GPS가 없으면 지도에서 직접 핀을 찍습니다.",
  "upload.step3": "보기 입력",
  "upload.step3Desc": "정답 1개 + 오답 3개(한/영)를 넣고 게시합니다.",
  "upload.warningTitle": "올리기 전 확인",
  "upload.warning": "집·회사 등 개인 사생활이 드러나는 사진은 올릴 수 없습니다. 저장 시 EXIF 메타데이터는 자동 제거됩니다.",
  "upload.soon": "이 화면은 다음 단계(Step 5)에서 실제 업로드로 연결됩니다.",

  "rank.title": "랭킹",
  "rank.sub": "이번 주 · 전체",
  "rank.weekly": "주간",
  "rank.allTime": "전체",
  "rank.colUser": "플레이어",
  "rank.colScore": "점수",
  "rank.colSolved": "정답",
  "rank.you": "내 순위",
  "rank.soon": "로그인하면 내 기록이 여기에 표시됩니다.",

  "profile.title": "내 프로필",
  "profile.guest": "게스트",
  "profile.guestDesc": "로그인하면 점수와 레벨이 저장됩니다.",
  "profile.score": "누적 점수",
  "profile.level": "레벨",
  "profile.solved": "푼 문제",
  "profile.uploaded": "올린 문제",
  "profile.langSetting": "언어 설정",
  "profile.soon": "Supabase 로그인은 Step 5에서 연결됩니다.",

  "ad.label": "광고",
  "ad.placeholder": "배너 광고 영역 (AdSense 320×50 예약)",

  "common.soon": "준비 중",
  "common.km": "km",
  "common.m": "m",
  "common.points": "P",
} as const;

export type DictKey = keyof typeof ko;

const en: Record<DictKey, string> = {
  "app.tagline": "A photo location guessing game",

  "nav.home": "Home",
  "nav.upload": "Upload",
  "nav.rank": "Ranking",
  "nav.profile": "Profile",

  "header.login": "Log in",
  "header.logout": "Log out",
  "header.langLabel": "Change language",

  "hero.badge": "Today's challenge · new every day",
  "hero.title1": "Guess where",
  "hero.title2": "this photo is.",
  "hero.sub": "Travel the world one photo at a time. Guess it, score it, upload it for bonus points.",
  "hero.players": "{n} players today",
  "hero.cta": "Play first round",

  "demo.title": "Preview both play modes",
  "demo.sub": "Pick the style you like",
  "demo.light": "Casual",
  "demo.lightMode": "4 choices",
  "demo.map": "Expert",
  "demo.mapMode": "Map pin",
  "demo.lightHint": "Pick the answer you think is right",
  "demo.mapHint": "Drop a pin on the map",
  "demo.pickHint": "Tap the map to drop a pin",
  "demo.correct": "Correct!",
  "demo.wrong": "Not quite — it's {answer}",
  "demo.gotPoints": "+{n}P",
  "demo.distance": "Distance {d}",
  "demo.submit": "Check answer",
  "demo.reset": "Try again",
  "demo.answerTag": "Answer",

  "feed.title": "Fresh spots",
  "feed.sub": "Newest · popular",
  "feed.chipNew": "Newest",
  "feed.chipHot": "Popular",
  "feed.plays": "{n} plays",
  "feed.minutesAgo": "{n}m ago",
  "feed.hoursAgo": "{n}h ago",
  "feed.play": "Play",
  "feed.by": "by {name}",
  "feed.more": "See more spots",

  "diff.easy": "Easy",
  "diff.normal": "Medium",
  "diff.hard": "Hard",

  "play.title": "Play",
  "play.back": "Back",
  "play.question": "Where was this photo taken?",
  "play.lightMode": "Casual · 4 choices, 100 pts",
  "play.mapMode": "Expert · map pin, up to 1,000 pts",
  "play.submit": "Submit",
  "play.selectFirst": "Pick an answer first",
  "play.resultTitle": "Result",
  "play.correctAnswer": "The answer is {answer}",
  "play.distance": "Distance {d}",
  "play.earned": "Points earned",
  "play.next": "Next spot",
  "play.share": "Share with friends",
  "play.again": "Play again",
  "play.emptyChoice": "Choose one of the options",
  "play.emptyPin": "Drop a pin on the map",
  "play.points": "{n}P",

  "upload.title": "Upload a photo",
  "upload.sub": "Turn a photo you took today into a spot",
  "upload.step1": "Choose a photo",
  "upload.step1Desc": "We read EXIF GPS in the browser and fill in the location.",
  "upload.step2": "Confirm location",
  "upload.step2Desc": "No GPS? Drop the pin yourself on the map.",
  "upload.step3": "Add choices",
  "upload.step3Desc": "One answer and three distractors (KR/EN), then publish.",
  "upload.warningTitle": "Before you upload",
  "upload.warning": "Photos revealing private homes or workplaces are not allowed. EXIF metadata is stripped on save.",
  "upload.soon": "This screen connects to real uploads in Step 5.",

  "rank.title": "Ranking",
  "rank.sub": "This week · all time",
  "rank.weekly": "Weekly",
  "rank.allTime": "All time",
  "rank.colUser": "Player",
  "rank.colScore": "Score",
  "rank.colSolved": "Correct",
  "rank.you": "Your rank",
  "rank.soon": "Log in to see your record here.",

  "profile.title": "My profile",
  "profile.guest": "Guest",
  "profile.guestDesc": "Log in to save your score and level.",
  "profile.score": "Total score",
  "profile.level": "Level",
  "profile.solved": "Solved",
  "profile.uploaded": "Uploaded",
  "profile.langSetting": "Language",
  "profile.soon": "Supabase sign-in connects in Step 5.",

  "ad.label": "Ad",
  "ad.placeholder": "Banner ad space (AdSense 320×50 reserved)",

  "common.soon": "Coming soon",
  "common.km": "km",
  "common.m": "m",
  "common.points": "P",
};

export const dict: Record<Lang, Record<DictKey, string>> = { ko, en };

export function translate(
  lang: Lang,
  key: DictKey,
  vars?: Record<string, string | number>
): string {
  const raw = dict[lang][key] ?? dict.ko[key] ?? key;
  if (!vars) return raw;
  return Object.entries(vars).reduce(
    (acc, [k, v]) => acc.replaceAll(`{${k}}`, String(v)),
    raw
  );
}
