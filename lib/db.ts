import { getSupabase, SPOT_IMAGE_BUCKET } from "./supabase";
import type { LatLng } from "./geo";
import type { Difficulty, LeaderRow, Localized, Spot } from "./spots";

type Row = Record<string, unknown>;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return UUID_RE.test(value);
}

function str(row: Row, key: string, fallback = ""): string {
  const value = row[key];
  return typeof value === "string" ? value : fallback;
}

function num(row: Row, key: string, fallback = 0): number {
  const value = row[key];
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function nicknameOf(row: Row): string {
  const embedded = row.profiles;
  const profile = Array.isArray(embedded) ? embedded[0] : embedded;
  if (profile && typeof profile === "object") {
    const nickname = (profile as Row).nickname;
    if (typeof nickname === "string" && nickname) return nickname;
  }
  return "traveler";
}

/** choices_json 은 문자열 배열과 {ko,en} 객체 배열 둘 다 받아준다. */
export function parseChoices(raw: unknown): Localized<string[]> {
  const list = Array.isArray(raw) ? raw : [];
  const ko: string[] = [];
  const en: string[] = [];

  for (const item of list.slice(0, 4)) {
    if (typeof item === "string") {
      ko.push(item);
      en.push(item);
    } else if (item && typeof item === "object") {
      const entry = item as Row;
      const koText = typeof entry.ko === "string" ? entry.ko : "";
      const enText = typeof entry.en === "string" ? entry.en : "";
      const fallback = koText || enText;
      ko.push(koText || fallback);
      en.push(enText || fallback);
    } else {
      ko.push("—");
      en.push("—");
    }
  }
  while (ko.length < 4) {
    ko.push("—");
    en.push("—");
  }
  return { ko, en };
}

function normalizedDifficulty(value: string): Difficulty {
  return value === "easy" || value === "hard" ? value : "normal";
}

export function mapSpotRow(row: Row): Spot {
  const created = str(row, "created_at");
  const createdMs = created ? Date.parse(created) : NaN;
  const minutesAgo = Number.isFinite(createdMs)
    ? Math.max(0, Math.floor((Date.now() - createdMs) / 60000))
    : 0;

  const teaserKo = str(row, "teaser_ko");
  const teaserEn = str(row, "teaser_en");
  const titleKo = str(row, "title_ko") || teaserKo;
  const titleEn = str(row, "title_en") || teaserEn || titleKo;

  return {
    id: str(row, "id"),
    image: str(row, "image_url"),
    title: { ko: titleKo, en: titleEn },
    teaser: { ko: teaserKo, en: teaserEn || teaserKo },
    answer: null,
    correctIndex: null,
    choices: parseChoices(row.choices_json),
    playCount: num(row, "play_count"),
    uploader: nicknameOf(row),
    difficulty: normalizedDifficulty(str(row, "difficulty", "normal")),
    minutesAgo,
    source: "db",
  };
}

const COLUMNS_WITH_TITLE =
  "id,title_ko,title_en,teaser_ko,teaser_en,image_url,choices_json,difficulty,play_count,created_at,author_id,profiles(nickname)";
const COLUMNS_WITHOUT_TITLE =
  "id,teaser_ko,teaser_en,image_url,choices_json,difficulty,play_count,created_at,author_id,profiles(nickname)";
const COLUMNS_BARE =
  "id,teaser_ko,teaser_en,image_url,choices_json,difficulty,play_count,created_at,author_id";

/**
 * 공개 문제 목록. 스키마가 아직 없거나 권한이 없으면 빈 배열을 돌며
 * 화면은 샘플 문제로 계속 동작한다 (500 에러 없음).
 */
export async function fetchPublicSpots(limit = 30): Promise<Spot[]> {
  const supabase = getSupabase();
  if (!supabase) return [];

  for (const columns of [COLUMNS_WITH_TITLE, COLUMNS_WITHOUT_TITLE, COLUMNS_BARE]) {
    const { data, error } = await supabase
      .from("spots")
      .select(columns)
      .eq("is_published", true)
      .order("created_at", { ascending: false })
      .limit(limit);
    if (!error && Array.isArray(data)) {
      return (data as unknown as Row[]).map(mapSpotRow).filter((spot) => spot.id && spot.image);
    }
  }
  return [];
}

export async function fetchSpotById(id: string): Promise<Spot | null> {
  const supabase = getSupabase();
  if (!supabase || !isUuid(id)) return null;

  for (const columns of [COLUMNS_WITH_TITLE, COLUMNS_WITHOUT_TITLE, COLUMNS_BARE]) {
    const { data, error } = await supabase
      .from("spots")
      .select(columns)
      .eq("id", id)
      .eq("is_published", true)
      .limit(1);
    if (!error && Array.isArray(data)) {
      const row = (data as unknown as Row[])[0];
      return row ? mapSpotRow(row) : null;
    }
  }
  return null;
}

export type PlatformStats = {
  /** 공개된 DB 문제 수 */
  spots: number;
  /** 공개 문제들의 실제 참여 합계 (spots.play_count) */
  plays: number;
};

/**
 * 홈 화면에 보이는 플랫폼 수치.
 *  - 참여자 수를 지어내지 않도록, anon 권한으로 읽을 수 있는 실제 값만 센다.
 *  - 스키마/네트워크가 없으면 null 을 돌려주고 화면은 기본 문제 수만 표시한다.
 */
export async function fetchPlatformStats(): Promise<PlatformStats | null> {
  const supabase = getSupabase();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("spots")
    .select("id,play_count")
    .eq("is_published", true)
    .limit(1000);

  if (error || !Array.isArray(data)) return null;

  const rows = data as unknown as Row[];
  return {
    spots: rows.length,
    plays: rows.reduce((sum, row) => sum + Math.max(0, num(row, "play_count")), 0),
  };
}

export type UserProfileRow = {
  id: string;
  nickname: string;
  score: number;
  level: string;
};

export async function fetchProfile(userId: string): Promise<UserProfileRow | null> {
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("profiles")
    .select("id,nickname,score,level")
    .eq("id", userId)
    .maybeSingle();
  if (error || !data) return null;
  const row = data as Row;
  return {
    id: str(row, "id", userId),
    nickname: str(row, "nickname", "traveler"),
    score: num(row, "score"),
    level: str(row, "level", "traveler"),
  };
}

export async function ensureProfile(userId: string, nickname: string): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) return;
  const safeNickname =
    nickname.trim().length >= 2 && nickname.trim().length <= 20
      ? nickname.trim()
      : `traveler_${userId.slice(0, 6)}`;
  try {
    await supabase
      .from("profiles")
      .upsert({ id: userId, nickname: safeNickname }, { onConflict: "id", ignoreDuplicates: true });
  } catch {
    /* 스키마가 없거나 권한이 없으면 프로필 없이 계속 동작 */
  }
}

export async function fetchProfileStats(userId: string): Promise<{ solved: number; uploaded: number }> {
  const supabase = getSupabase();
  if (!supabase) return { solved: 0, uploaded: 0 };

  const [guesses, spots] = await Promise.all([
    supabase
      .from("guesses")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("is_correct", true),
    supabase
      .from("spots")
      .select("id", { count: "exact", head: true })
      .eq("author_id", userId),
  ]);

  return {
    solved: guesses.error ? 0 : guesses.count ?? 0,
    uploaded: spots.error ? 0 : spots.count ?? 0,
  };
}

/* ---------------------------------------------------------------------------
 * 프로필 아카이브 — 내가 올린 사진 / 내가 푼 문제
 *  - spots 는 공개 컬럼만 조회한다 (answer_* 는 GRANT 자체가 없음)
 *  - guesses 는 RLS guesses_select_own 으로 본인 행만 내려온다
 * ------------------------------------------------------------------------- */

const MY_SPOT_COLUMNS =
  "id,title_ko,title_en,teaser_ko,teaser_en,image_url,difficulty,play_count,created_at";

function minutesAgoOf(created: string): number {
  const ms = created ? Date.parse(created) : NaN;
  return Number.isFinite(ms) ? Math.max(0, Math.floor((Date.now() - ms) / 60000)) : 0;
}

export type MySpot = {
  id: string;
  image: string;
  title: Localized;
  teaser: Localized;
  difficulty: Difficulty;
  playCount: number;
  createdAt: string;
  minutesAgo: number;
};

/** 내가 출제한 문제 목록 (최신순). 정답 컬럼은 절대 조회하지 않는다. */
export async function fetchMySpots(userId: string): Promise<MySpot[]> {
  const supabase = getSupabase();
  if (!supabase || !isUuid(userId)) return [];

  const { data, error } = await supabase
    .from("spots")
    .select(MY_SPOT_COLUMNS)
    .eq("author_id", userId)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error || !Array.isArray(data)) return [];

  return (data as unknown as Row[])
    .map((row) => {
      const teaserKo = str(row, "teaser_ko");
      const teaserEn = str(row, "teaser_en");
      const titleKo = str(row, "title_ko") || teaserKo;
      const titleEn = str(row, "title_en") || teaserEn || titleKo;
      const created = str(row, "created_at");
      return {
        id: str(row, "id"),
        image: str(row, "image_url"),
        title: { ko: titleKo, en: titleEn },
        teaser: { ko: teaserKo, en: teaserEn || teaserKo },
        difficulty: normalizedDifficulty(str(row, "difficulty", "normal")),
        playCount: num(row, "play_count"),
        createdAt: created,
        minutesAgo: minutesAgoOf(created),
      };
    })
    .filter((spot) => spot.id && spot.image);
}

/** storage 공개 URL 에서 버킷 내부 경로만 뽑아낸다. 우리 버킷이 아니면 null. */
function storagePathFromPublicUrl(imageUrl: string): string | null {
  const marker = `/object/public/${SPOT_IMAGE_BUCKET}/`;
  const at = imageUrl.indexOf(marker);
  if (at < 0) return null;
  const path = imageUrl.slice(at + marker.length).split("?")[0];
  if (!path) return null;
  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
}

export type DeleteSpotResult = { ok: boolean; error?: string; imageRemoved: boolean };

/**
 * 내가 올린 문제 삭제.
 *  1) Storage 사진 삭제 시도 (실패해도 row 삭제는 계속)
 *  2) spots row 삭제 — RLS spots_delete_own 이 남의 문제를 막는다
 * 풀이 기록은 guesses 의 on delete cascade 로 함께 정리된다.
 */
export async function deleteMySpot(
  spotId: string,
  userId: string,
  imageUrl?: string
): Promise<DeleteSpotResult> {
  const supabase = getSupabase();
  if (!supabase) return { ok: false, error: "not_configured", imageRemoved: false };
  if (!isUuid(spotId) || !isUuid(userId)) {
    return { ok: false, error: "invalid_id", imageRemoved: false };
  }

  let imageRemoved = false;
  const path = imageUrl ? storagePathFromPublicUrl(imageUrl) : null;
  if (path) {
    const { error: storageError } = await supabase.storage.from(SPOT_IMAGE_BUCKET).remove([path]);
    imageRemoved = !storageError;
  }

  const { data, error } = await supabase
    .from("spots")
    .delete()
    .eq("id", spotId)
    .eq("author_id", userId)
    .select("id")
    .maybeSingle();

  if (error) return { ok: false, error: error.message, imageRemoved };
  if (!data) return { ok: false, error: "not_deleted", imageRemoved };
  return { ok: true, imageRemoved };
}

export type MyGuess = {
  spotId: string;
  image: string;
  title: Localized;
  mode: "choice" | "map";
  score: number;
  distanceKm: number | null;
  isCorrect: boolean;
  createdAt: string;
  minutesAgo: number;
};

const GUESS_COLUMNS = "spot_id,mode,earned_score,distance_km,is_correct,created_at";

/** 내가 푼 문제 목록 (최신순). guesses + spots 2차 조회로 합친다. */
export async function fetchMyGuesses(userId: string): Promise<MyGuess[]> {
  const supabase = getSupabase();
  if (!supabase || !isUuid(userId)) return [];

  const { data, error } = await supabase
    .from("guesses")
    .select(GUESS_COLUMNS)
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error || !Array.isArray(data)) return [];

  const rows = data as unknown as Row[];
  const spotIds = Array.from(
    new Set(rows.map((row) => str(row, "spot_id")).filter((id) => isUuid(id)))
  );

  const spots = new Map<string, { title: Localized; image: string }>();
  for (let i = 0; i < spotIds.length; i += 40) {
    const chunk = spotIds.slice(i, i + 40);
    const { data: spotData, error: spotError } = await supabase
      .from("spots")
      .select("id,title_ko,title_en,teaser_ko,teaser_en,image_url")
      .in("id", chunk);
    if (spotError || !Array.isArray(spotData)) continue;
    for (const raw of spotData as unknown as Row[]) {
      const teaserKo = str(raw, "teaser_ko");
      const titleKo = str(raw, "title_ko") || teaserKo;
      spots.set(str(raw, "id"), {
        title: { ko: titleKo, en: str(raw, "title_en") || str(raw, "teaser_en") || titleKo },
        image: str(raw, "image_url"),
      });
    }
  }

  return rows
    .map((row) => {
      const spotId = str(row, "spot_id");
      const spot = spots.get(spotId);
      const created = str(row, "created_at");
      const distance = row.distance_km;
      return {
        spotId,
        image: spot?.image ?? "",
        title: spot?.title ?? { ko: "", en: "" },
        mode: str(row, "mode") === "map" ? ("map" as const) : ("choice" as const),
        score: num(row, "earned_score"),
        distanceKm:
          typeof distance === "number" && Number.isFinite(distance) ? distance : null,
        isCorrect: Boolean(row.is_correct),
        createdAt: created,
        minutesAgo: minutesAgoOf(created),
      };
    })
    .filter((guess) => guess.spotId && guess.image);
}

export async function updateNickname(userId: string, nickname: string): Promise<{ ok: boolean; error?: string }> {
  const supabase = getSupabase();
  if (!supabase) return { ok: false, error: "not_configured" };
  const { error } = await supabase.from("profiles").update({ nickname }).eq("id", userId);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function fetchLeaderboard(kind: "weekly" | "all", currentUserId?: string): Promise<LeaderRow[] | null> {
  const supabase = getSupabase();
  if (!supabase) return null;

  const view = kind === "weekly" ? "weekly_leaderboard" : "all_time_leaderboard";
  const { data, error } = await supabase
    .from(view)
    .select("user_id,nickname,level,score,solved,rank_position")
    .order("rank_position", { ascending: true })
    .limit(20);

  if (!error && Array.isArray(data) && data.length > 0) {
    return (data as unknown as Row[]).map((row) => ({
      rank: num(row, "rank_position", 0),
      name: str(row, "nickname", "traveler"),
      score: num(row, "score"),
      solved: num(row, "solved"),
      level: str(row, "level", "traveler"),
      isMe: Boolean(currentUserId) && str(row, "user_id") === currentUserId,
    }));
  }

  // all_time_leaderboard 뷰가 없을 때는 profiles 점수로 대신한다.
  if (kind === "all") {
    const fallback = await supabase
      .from("profiles")
      .select("id,nickname,level,score")
      .order("score", { ascending: false })
      .limit(20);
    if (!fallback.error && Array.isArray(fallback.data) && fallback.data.length > 0) {
      return (fallback.data as unknown as Row[]).map((row, index) => ({
        rank: index + 1,
        name: str(row, "nickname", "traveler"),
        score: num(row, "score"),
        solved: 0,
        level: str(row, "level", "traveler"),
        isMe: Boolean(currentUserId) && str(row, "id") === currentUserId,
      }));
    }
  }

  return null;
}

export type GuessOutcome = {
  isCorrect: boolean;
  distanceKm: number | null;
  score: number;
  answerName: Localized | null;
  answerPoint: LatLng | null;
};

export type GuessResponse = { outcome: GuessOutcome | null; error: string | null; saved: boolean };

type RpcRow = {
  is_correct?: boolean;
  distance_km?: number | null;
  earned_score?: number;
  answer_name_ko?: string;
  answer_name_en?: string;
  answer_lat?: number;
  answer_lng?: number;
};

function mapOutcome(row: RpcRow): GuessOutcome {
  const answerName =
    typeof row.answer_name_ko === "string" || typeof row.answer_name_en === "string"
      ? {
          ko: row.answer_name_ko ?? row.answer_name_en ?? "",
          en: row.answer_name_en ?? row.answer_name_ko ?? "",
        }
      : null;
  const answerPoint =
    typeof row.answer_lat === "number" && typeof row.answer_lng === "number"
      ? { lat: row.answer_lat, lng: row.answer_lng }
      : null;

  return {
    isCorrect: Boolean(row.is_correct),
    distanceKm: typeof row.distance_km === "number" ? row.distance_km : null,
    score: typeof row.earned_score === "number" ? row.earned_score : 0,
    answerName,
    answerPoint,
  };
}

export async function submitGuess(
  spotId: string,
  mode: "choice" | "map",
  choiceIndex: number | null,
  pin: LatLng | null
): Promise<GuessResponse> {
  return callGuessRpc("submit_guess", spotId, mode, choiceIndex, pin, true);
}

/** 비로그인 체험 채점. 점수·기록을 저장하지 않는다. */
export async function previewGuess(
  spotId: string,
  mode: "choice" | "map",
  choiceIndex: number | null,
  pin: LatLng | null
): Promise<GuessResponse> {
  return callGuessRpc("preview_guess", spotId, mode, choiceIndex, pin, false);
}

async function callGuessRpc(
  fn: "submit_guess" | "preview_guess",
  spotId: string,
  mode: "choice" | "map",
  choiceIndex: number | null,
  pin: LatLng | null,
  saved: boolean
): Promise<GuessResponse> {
  const supabase = getSupabase();
  if (!supabase) return { outcome: null, error: "not_configured", saved: false };

  const { data, error } = await supabase.rpc(fn, {
    p_spot_id: spotId,
    p_mode: mode,
    p_choice_index: choiceIndex,
    p_lat: pin?.lat ?? null,
    p_lng: pin?.lng ?? null,
  });

  if (error) {
    return { outcome: null, error: error.message || "unknown", saved: false };
  }

  const row = (Array.isArray(data) ? data[0] : data) as RpcRow | undefined;
  if (!row) return { outcome: null, error: "empty_result", saved: false };
  return { outcome: mapOutcome(row), error: null, saved };
}

export type NewSpotInput = {
  authorId: string;
  imageUrl: string;
  titleKo: string;
  titleEn: string;
  teaserKo: string;
  teaserEn: string;
  choices: { ko: string; en: string }[];
  correctIndex: number;
  difficulty: Difficulty;
  answerNameKo: string;
  answerNameEn: string;
  answer: LatLng;
};

export async function uploadSpotImage(
  userId: string,
  blob: Blob
): Promise<{ path: string; publicUrl: string } | { error: string }> {
  const supabase = getSupabase();
  if (!supabase) return { error: "not_configured" };

  const suffix = Math.random().toString(36).slice(2, 8);
  const path = `${userId}/${Date.now()}-${suffix}.jpg`;

  const { error } = await supabase.storage.from(SPOT_IMAGE_BUCKET).upload(path, blob, {
    contentType: "image/jpeg",
    upsert: false,
  });
  if (error) return { error: error.message };

  const { data } = supabase.storage.from(SPOT_IMAGE_BUCKET).getPublicUrl(path);
  return { path, publicUrl: data.publicUrl };
}

export async function insertSpot(input: NewSpotInput): Promise<{ id: string } | { error: string }> {
  const supabase = getSupabase();
  if (!supabase) return { error: "not_configured" };

  const { data, error } = await supabase
    .from("spots")
    .insert({
      author_id: input.authorId,
      image_url: input.imageUrl,
      title_ko: input.titleKo,
      title_en: input.titleEn,
      teaser_ko: input.teaserKo,
      teaser_en: input.teaserEn,
      choices_json: input.choices,
      difficulty: input.difficulty,
      answer_name_ko: input.answerNameKo,
      answer_name_en: input.answerNameEn,
      answer_index: input.correctIndex,
      answer_lat: input.answer.lat,
      answer_lng: input.answer.lng,
      is_published: true,
    })
    .select("id")
    .maybeSingle();

  if (error) return { error: error.message };
  const row = data as Row | null;
  if (!row || typeof row.id !== "string") return { error: "insert_no_id" };
  return { id: row.id };
}
