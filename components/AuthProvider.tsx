"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import { ensureProfile, fetchProfile, updateNickname, type UserProfileRow } from "@/lib/db";
import { resetGuestPlays } from "@/lib/guest";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";

type AuthResult = { error: string | null };

/** DB 트리거가 만드는 자동 닉네임 형태(traveler_abc123). */
const AUTO_NICKNAME_RE = /^traveler_[0-9a-f]{6}$/i;

/** 닉네임으로 쓸 수 있는 문자열인지 정리한다 (2~20자). */
function sanitizeNickname(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const trimmed = raw.replace(/\s+/g, " ").trim();
  if (trimmed.length < 2) return "";
  return trimmed.slice(0, 20);
}

/**
 * 구글 등 외부 로그인은 nickname 메타데이터가 없을 수 있다.
 * full_name → name → 이메일 앞부분 순으로 안전하게 닉네임을 만든다.
 */
export function nicknameFromUser(user: User | null): string {
  if (!user) return "";
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const candidates: unknown[] = [
    meta.nickname,
    meta.full_name,
    meta.name,
    meta.preferred_username,
    meta.user_name,
    user.email ? user.email.split("@")[0] : "",
  ];
  for (const candidate of candidates) {
    const name = sanitizeNickname(candidate);
    if (name) return name;
  }
  return "";
}

type AuthContextValue = {
  configured: boolean;
  loading: boolean;
  session: Session | null;
  user: User | null;
  profile: UserProfileRow | null;
  displayName: string;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signInWithGoogle: () => Promise<AuthResult>;
  signUp: (
    email: string,
    password: string,
    nickname: string
  ) => Promise<AuthResult & { needsEmailConfirm: boolean }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  saveNickname: (nickname: string) => Promise<AuthResult>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfileRow | null>(null);

  const userId = user?.id ?? null;

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) {
      setLoading(false);
      return;
    }

    let alive = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!alive) return;
        setSession(data.session);
        setUser(data.session?.user ?? null);
        setLoading(false);
      })
      .catch(() => {
        if (alive) setLoading(false);
      });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      setLoading(false);
    });

    return () => {
      alive = false;
      subscription.subscription.unsubscribe();
    };
  }, []);

  const loadProfile = useCallback(async (id: string | null, fallbackName = "") => {
    if (!id) {
      setProfile(null);
      return;
    }
    let row = await fetchProfile(id);
    if (!row) {
      // schema.sql 실행 전에 가입했거나 트리거가 없는 경우를 스스로 보정한다.
      await ensureProfile(id, fallbackName);
      row = await fetchProfile(id);
    } else if (AUTO_NICKNAME_RE.test(row.nickname) && fallbackName) {
      // 구글 로그인은 nickname 메타데이터가 없어 DB 트리거가 traveler_xxxxxx 로
      // 프로필을 만들 수 있다. 이럴 때만 구글 이름/이메일 앞부분으로 한 번 바꿔 준다.
      const result = await updateNickname(id, fallbackName);
      if (result.ok) row = (await fetchProfile(id)) ?? row;
    }
    setProfile(row);
  }, []);

  useEffect(() => {
    if (!userId) {
      setProfile(null);
      return;
    }
    // 로그인했으니 비로그인 체험 횟수는 초기화한다.
    resetGuestPlays();
    let alive = true;
    void loadProfile(userId, nicknameFromUser(user)).then(() => {
      if (!alive) return;
    });
    return () => {
      alive = false;
    };
  }, [userId, loadProfile, user]);

  const refreshProfile = useCallback(async () => {
    await loadProfile(userId, nicknameFromUser(user));
  }, [loadProfile, userId, user]);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    const supabase = getSupabase();
    if (!supabase) return { error: "not_configured" };
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error ? error.message : null };
  }, []);

  const signInWithGoogle = useCallback(async (): Promise<AuthResult> => {
    const supabase = getSupabase();
    if (!supabase) return { error: "not_configured" };
    // 구글 OAuth 는 성공하면 브라우저가 accounts.google.com 으로 이동한다.
    // 돌아올 곳은 지금 화면(없으면 /profile)이다.
    const redirectTo =
      typeof window !== "undefined"
        ? `${window.location.origin}${window.location.pathname === "/" ? "/profile" : window.location.pathname}`
        : undefined;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo,
        queryParams: { prompt: "select_account" },
      },
    });
    return { error: error ? error.message : null };
  }, []);

  const signUp = useCallback(
    async (email: string, password: string, nickname: string) => {
      const supabase = getSupabase();
      if (!supabase) return { error: "not_configured", needsEmailConfirm: false };
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { nickname },
          emailRedirectTo:
            typeof window !== "undefined" ? `${window.location.origin}/profile` : undefined,
        },
      });
      if (error) return { error: error.message, needsEmailConfirm: false };
      return { error: null, needsEmailConfirm: !data.session };
    },
    []
  );

  const signOut = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) return;
    await supabase.auth.signOut();
    setProfile(null);
  }, []);

  const saveNickname = useCallback(
    async (nickname: string): Promise<AuthResult> => {
      if (!userId) return { error: "auth_required" };
      const result = await updateNickname(userId, nickname);
      if (result.ok) {
        const row = await fetchProfile(userId);
        if (!row) return { error: "profiles_missing" };
        setProfile(row);
        return { error: null };
      }
      return { error: result.error ?? "unknown" };
    },
    [userId, loadProfile]
  );

  const displayName = useMemo(() => {
    if (profile?.nickname) return profile.nickname;
    const fromUser = nicknameFromUser(user);
    if (fromUser) return fromUser;
    if (user?.email) return user.email.split("@")[0];
    return "";
  }, [profile, user]);

  const value = useMemo<AuthContextValue>(
    () => ({
      configured: isSupabaseConfigured,
      loading,
      session,
      user,
      profile,
      displayName,
      signIn,
      signInWithGoogle,
      signUp,
      signOut,
      refreshProfile,
      saveNickname,
    }),
    [
      loading,
      session,
      user,
      profile,
      displayName,
      signIn,
      signInWithGoogle,
      signUp,
      signOut,
      refreshProfile,
      saveNickname,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
