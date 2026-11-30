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

type AuthContextValue = {
  configured: boolean;
  loading: boolean;
  session: Session | null;
  user: User | null;
  profile: UserProfileRow | null;
  displayName: string;
  signIn: (email: string, password: string) => Promise<AuthResult>;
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
    const meta = user?.user_metadata as Record<string, unknown> | undefined;
    const metaNickname = meta && typeof meta.nickname === "string" ? meta.nickname : "";
    void loadProfile(userId, metaNickname).then(() => {
      if (!alive) return;
    });
    return () => {
      alive = false;
    };
  }, [userId, loadProfile, user]);

  const refreshProfile = useCallback(async () => {
    const meta = user?.user_metadata as Record<string, unknown> | undefined;
    const metaNickname = meta && typeof meta.nickname === "string" ? meta.nickname : "";
    await loadProfile(userId, metaNickname);
  }, [loadProfile, userId, user]);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    const supabase = getSupabase();
    if (!supabase) return { error: "not_configured" };
    const { error } = await supabase.auth.signInWithPassword({ email, password });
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
    const meta = user?.user_metadata as Record<string, unknown> | undefined;
    if (meta && typeof meta.nickname === "string" && meta.nickname) return meta.nickname;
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
