"use client";

import { useState } from "react";
import { useAuth } from "./AuthProvider";
import { useLang } from "./LangProvider";

function GoogleMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className}>
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59A14.5 14.5 0 0 1 9.77 24c0-1.6.27-3.15.76-4.59l-7.98-6.19A23.94 23.94 0 0 0 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.46-9.91l-7.97 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

type Props = {
  /** 로그인 버튼이 들어가는 화면에 맞춰 크기를 고른다. */
  variant?: "full" | "compact";
};

/**
 * "Google로 계속하기" 버튼.
 * Supabase 의 signInWithOAuth 로 accounts.google.com 에 다녀오고,
 * 돌아온 세션은 AuthProvider 가 그대로 이어받는다.
 */
export default function GoogleSignInButton({ variant = "full" }: Props) {
  const { configured, signInWithGoogle } = useAuth();
  const { t } = useLang();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function handleClick() {
    if (busy || !configured) return;
    setBusy(true);
    setFailed(false);
    const result = await signInWithGoogle();
    if (result.error) {
      setFailed(true);
      setBusy(false);
    }
    // 성공하면 구글 동의 화면으로 이동하므로 busy 를 되돌리지 않는다.
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => void handleClick()}
        disabled={busy || !configured}
        className={`flex w-full items-center justify-center gap-2.5 rounded-2xl border border-line bg-white font-extrabold text-ink shadow-sm transition active:scale-[0.99] disabled:opacity-60 ${
          variant === "compact" ? "py-2.5 text-[12.5px]" : "py-3.5 text-[14px]"
        }`}
      >
        <GoogleMark className={variant === "compact" ? "h-[15px] w-[15px]" : "h-[17px] w-[17px]"} />
        {busy ? t("common.working") : t("auth.googleBtn")}
      </button>
      {failed ? (
        <p className="mt-2 rounded-xl bg-rose-50 px-3 py-2 text-[11.5px] font-semibold leading-relaxed text-rose-600">
          {t("auth.googleError")}
        </p>
      ) : null}
    </div>
  );
}
