/**
 * 비로그인 체험 횟수 관리.
 *  - 첫 방문자는 로그인 없이 기본 문제를 몇 판 체험하고, 그다음 판에서 가입을 유도한다.
 *  - 횟수는 브라우저(localStorage)에만 남고 서버에는 아무것도 저장하지 않는다.
 *  - 로그인한 사용자는 이 카운터를 쓰지 않는다 (기존 흐름 유지).
 */

export const GUEST_FREE_PLAYS = 2;

const STORAGE_KEY = "spotguess.guestPlays";

export function readGuestPlays(): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const value = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
}

/** 체험 한 판을 기록하고 누적 횟수를 돌려준다. */
export function recordGuestPlay(): number {
  const next = readGuestPlays() + 1;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(next));
    } catch {
      /* 사생활 보호 모드 등 저장이 막힌 경우: 이번 방문에서만 카운트 */
    }
  }
  return next;
}

/** 로그인 성공 시 남은 체험 횟수를 초기화한다. */
export function resetGuestPlays(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* 무시 */
  }
}
