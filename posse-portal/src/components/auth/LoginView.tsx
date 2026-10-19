"use client";

// ログイン画面の本体。
// L1: ページ構成とレイアウト（背景・ロゴ・カード・見出し/説明・フッター）。
// L2: フォームとログイン操作（入力・表示切替・状態保持・エラー・処理中/二重送信防止・成功時にホームへ遷移）。
// L3: パスワード再設定モーダル（開閉・メール入力・入力チェック・送信/完了案内・ログイン欄のメール引き継ぎ）。
//
// 認証は lib/auth（localStorage ベース、元デザイン踏襲）を使う。バックエンド接続時に差し替える前提。
// 完了案内のトーストは共通の Toast コンポーネントを再利用する。小型モーダルは元デザイン（max420px）に
// 合わせてこのファイル内に実装する（共通 Modal は最大幅980pxの詳細表示用で用途が異なるため）。

import { useCallback, useEffect, useId, useState } from "react";
import { useRouter } from "next/navigation";
import LogoMark from "@/components/common/LogoMark";
import Toast from "@/components/common/Toast";
import { ensureDemoUser, isEmail, login } from "@/lib/auth";

// 背景の淡いグラデーション円（元デザインの .bg i を再現）。
function BackgroundBlobs() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      <span
        className="absolute rounded-full opacity-75 blur-[70px]"
        style={{
          width: 560,
          height: 360,
          left: -120,
          top: -80,
          background: "radial-gradient(closest-side, #BFE7FA, transparent)",
        }}
      />
      <span
        className="absolute rounded-full opacity-55 blur-[70px]"
        style={{
          width: 620,
          height: 420,
          right: -160,
          top: "12%",
          background: "radial-gradient(closest-side, #9ED3F5, transparent)",
        }}
      />
      <span
        className="absolute rounded-full opacity-75 blur-[70px]"
        style={{
          width: 640,
          height: 380,
          left: "18%",
          bottom: -170,
          background: "radial-gradient(closest-side, #CFEAFB, transparent)",
        }}
      />
      <span
        className="absolute rounded-full opacity-50 blur-[70px]"
        style={{
          width: 380,
          height: 300,
          right: "6%",
          bottom: -60,
          background: "radial-gradient(closest-side, #F8D9DF, transparent)",
        }}
      />
    </div>
  );
}

// 画面上部のロゴ（画像アセットが無いため LogoMark + テキストで構成）。
function LoginLogo() {
  return (
    <div className="flex items-center gap-[10px]">
      <LogoMark size={44} ringWidth={3} />
      <div className="flex flex-col leading-none">
        <span className="text-brand-deep text-[26px] font-extrabold tracking-[0.5px]">
          POSSE
        </span>
        <span className="text-brand text-[14px] font-semibold tracking-[5px]">
          PORT
        </span>
      </div>
    </div>
  );
}

// メールアイコン（lucide mail）。
function MailIcon() {
  return (
    <svg
      className="text-muted pointer-events-none absolute left-[14px] h-[19px] w-[19px]"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

// 鍵アイコン（lucide lock）。
function LockIcon() {
  return (
    <svg
      className="text-muted pointer-events-none absolute left-[14px] h-[19px] w-[19px]"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

// 目アイコン（表示中）。
function EyeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-[19px] w-[19px]"
      aria-hidden="true"
    >
      <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

// 目アイコン（非表示 / 斜線）。
function EyeOffIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-[19px] w-[19px]"
      aria-hidden="true"
    >
      <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
      <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
      <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
      <path d="m2 2 20 20" />
    </svg>
  );
}

function LoginView() {
  const router = useRouter();
  const emailId = useId();
  const pwId = useId();
  const resetEmailId = useId();

  // フォーム入力。
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [keep, setKeep] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // 各フィールドのエラーメッセージ（空文字 = エラーなし）。
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  // 認証失敗などのフォーム全体バナー。
  const [banner, setBanner] = useState("");
  // 処理中フラグ（二重送信防止・ボタン無効化）。
  const [submitting, setSubmitting] = useState(false);

  // L3: パスワード再設定モーダル関連。
  const [resetOpen, setResetOpen] = useState(false); // モーダル開閉。
  const [resetEmail, setResetEmail] = useState(""); // モーダル内メール入力。
  const [resetError, setResetError] = useState(""); // モーダル内エラー。
  // 完了案内トーストのメッセージ（null = 非表示、共通 Toast を再利用）。
  const [toast, setToast] = useState<string | null>(null);

  // マウント時にデモアカウントを用意（クライアントのみ）。
  useEffect(() => {
    void ensureDemoUser();
  }, []);

  // モーダルを閉じる（入力・エラーもリセット）。
  const closeReset = useCallback(() => {
    setResetOpen(false);
    setResetError("");
  }, []);

  // モーダルを開く。ログイン欄のメールを初期値として引き継ぐ。
  function openReset() {
    setResetEmail(email);
    setResetError("");
    setResetOpen(true);
  }

  // 再設定リンク送信。未入力・形式チェック後、閉じて完了トーストを出す。
  function handleResetSubmit() {
    const value = resetEmail.trim();
    const nextError = !value
      ? "メールアドレスを入力してください"
      : !isEmail(value)
        ? "メールアドレスの形式が正しくありません"
        : "";
    setResetError(nextError);
    if (nextError) return;
    closeReset();
    // 登録の有無を明かさない文言（元デザイン踏襲）。
    setToast("再設定用のリンクを送りました（登録がある場合）");
  }

  // Esc キーでモーダルを閉じる。
  useEffect(() => {
    if (!resetOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeReset();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [resetOpen, closeReset]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return; // 二重送信防止。

    setBanner("");
    const normalizedEmail = email.trim().toLowerCase();

    // 未入力・形式のバリデーション。
    const nextEmailError = !normalizedEmail
      ? "メールアドレスを入力してください"
      : !isEmail(normalizedEmail)
        ? "メールアドレスの形式が正しくありません"
        : "";
    const nextPasswordError = !password
      ? "パスワードを入力してください"
      : "";
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    if (nextEmailError || nextPasswordError) return;

    setSubmitting(true);
    try {
      const ok = await login(normalizedEmail, password, keep);
      if (!ok) {
        setBanner("メールアドレスまたはパスワードが正しくありません。");
        setSubmitting(false);
        return;
      }
      // 成功: ホームへ遷移。submitting は維持したまま（ボタンを押せない状態で遷移）。
      router.push("/");
    } catch {
      setBanner("ログイン処理でエラーが発生しました。時間をおいて再度お試しください。");
      setSubmitting(false);
    }
  }

  return (
    <div className="text-text relative flex min-h-screen items-center justify-center overflow-x-hidden bg-white px-4 py-8">
      <BackgroundBlobs />

      <main className="relative z-10 flex w-full max-w-[480px] flex-col items-center gap-[18px]">
        <LoginLogo />

        <section
          aria-labelledby="login-title"
          className="border-border flex w-full flex-col gap-[22px] rounded-[22px] border bg-white/95 px-9 py-8 backdrop-blur-[8px] max-[520px]:rounded-[18px] max-[520px]:px-5 max-[520px]:py-6"
          style={{ boxShadow: "0 10px 36px rgba(191,231,250,.95)" }}
        >
          <div>
            <h1
              id="login-title"
              className="text-brand-deep text-[22px] leading-[1.4] font-extrabold"
            >
              ログイン
            </h1>
            <p className="text-body-text mt-[6px] text-[14px] leading-[1.7]">
              登録したメールアドレスとパスワードを入力してください。
            </p>
          </div>

          <form className="flex flex-col gap-[18px]" onSubmit={handleSubmit} noValidate>
            {/* 認証失敗などのフォーム全体エラーバナー */}
            {banner && (
              <div
                role="alert"
                className="rounded-[12px] border border-[#F8CACD] bg-[#FDEBEC] px-[14px] py-[11px] text-[13.5px] leading-[1.6] font-bold text-[#B42318]"
              >
                {banner}
              </div>
            )}

            {/* メールアドレス */}
            <div className="flex flex-col gap-[7px]">
              <label
                htmlFor={emailId}
                className="text-text text-[13.5px] font-extrabold"
              >
                メールアドレス
              </label>
              <div className="relative flex items-center">
                <MailIcon />
                <input
                  id={emailId}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="example@gmail.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailError) setEmailError("");
                  }}
                  aria-invalid={!!emailError}
                  className={`h-[48px] w-full rounded-[12px] border bg-white pr-[14px] pl-[44px] text-[15px] outline-none transition-[border-color,box-shadow] focus:border-brand focus:shadow-[0_0_0_4px_var(--color-sky)] ${
                    emailError
                      ? "border-red shadow-[0_0_0_4px_#FDEBEC]"
                      : "border-border"
                  }`}
                />
              </div>
              {emailError && (
                <div className="text-red text-[12.5px] leading-[1.5] font-bold">
                  {emailError}
                </div>
              )}
            </div>

            {/* パスワード */}
            <div className="flex flex-col gap-[7px]">
              <label
                htmlFor={pwId}
                className="text-text text-[13.5px] font-extrabold"
              >
                パスワード
              </label>
              <div className="relative flex items-center">
                <LockIcon />
                <input
                  id={pwId}
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="パスワード"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (passwordError) setPasswordError("");
                  }}
                  aria-invalid={!!passwordError}
                  className={`h-[48px] w-full rounded-[12px] border bg-white pr-[50px] pl-[44px] text-[15px] outline-none transition-[border-color,box-shadow] focus:border-brand focus:shadow-[0_0_0_4px_var(--color-sky)] ${
                    passwordError
                      ? "border-red shadow-[0_0_0_4px_#FDEBEC]"
                      : "border-border"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "パスワードを隠す" : "パスワードを表示"}
                  className="text-muted hover:bg-mist hover:text-brand absolute right-[6px] flex h-[38px] w-[38px] items-center justify-center rounded-[10px]"
                >
                  {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
              {passwordError && (
                <div className="text-red text-[12.5px] leading-[1.5] font-bold">
                  {passwordError}
                </div>
              )}
            </div>

            {/* ログイン状態の保持 ＋ パスワード再設定への導線 */}
            <div className="flex flex-wrap items-center justify-between gap-[12px]">
              <label className="text-body-text flex cursor-pointer items-center gap-[9px] text-[13.5px] leading-[1.55]">
                <input
                  type="checkbox"
                  checked={keep}
                  onChange={(e) => setKeep(e.target.checked)}
                  className="accent-brand h-[19px] w-[19px] shrink-0 cursor-pointer"
                />
                <span>ログイン状態を保持する</span>
              </label>
              <button
                type="button"
                onClick={openReset}
                className="text-brand text-[14px] font-bold hover:underline"
              >
                パスワードをお忘れの方
              </button>
            </div>

            {/* ログインボタン（処理中は無効化して二重送信を防止） */}
            <button
              type="submit"
              disabled={submitting}
              aria-busy={submitting}
              className="bg-brand hover:bg-ocean flex h-[50px] items-center justify-center gap-[8px] rounded-[13px] text-[15.5px] font-extrabold text-white shadow-[0_8px_20px_rgba(22,131,216,.28)] transition-[background,transform] active:translate-y-[1px] disabled:cursor-not-allowed disabled:bg-[#B9D9F2] disabled:shadow-none"
            >
              {submitting ? "ログイン中…" : "ログイン"}
            </button>
          </form>

          {/* 新規登録への導線（遷移先 /signup は未実装） */}
          <p className="text-body-text text-center text-[14px]">
            はじめての方は{" "}
            <a href="/signup" className="text-brand font-bold hover:underline">
              新規登録（招待コードが必要です）
            </a>
          </p>

          {/* デモ用アカウントの案内（元デザイン踏襲） */}
          <div className="text-muted bg-page border-sky-blue rounded-[10px] border border-dashed px-[12px] py-[9px] text-[12px] leading-[1.7]">
            デモ用アカウント{"　"}
            <code className="text-brand-deep border-border rounded-[5px] border bg-white px-[6px] py-[1px] font-mono text-[12px]">
              sato@example.com
            </code>{" "}
            /{" "}
            <code className="text-brand-deep border-border rounded-[5px] border bg-white px-[6px] py-[1px] font-mono text-[12px]">
              posse2026
            </code>
            <br />
            新規登録で作ったアカウントでもログインできます。
          </div>
        </section>

        <p className="text-muted text-center text-[12px]">
          © 2025 POSSE. All rights reserved.
        </p>
      </main>

      {/* L3: パスワード再設定モーダル（元デザインの小型モーダル max420px を踏襲） */}
      {resetOpen && (
        <div
          className="fixed inset-0 z-[40] flex items-center justify-center p-4"
          style={{ background: "rgba(23,50,77,.38)" }}
          onClick={(e) => {
            // overlay（枠外）クリックで閉じる。
            if (e.target === e.currentTarget) closeReset();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-title"
            className="flex w-full max-w-[420px] flex-col gap-[16px] rounded-[18px] bg-white px-[26px] pt-[26px] pb-[22px] shadow-[0_20px_50px_rgba(23,59,99,.25)]"
          >
            <h2
              id="reset-title"
              className="text-brand-deep text-[18px] font-extrabold"
            >
              パスワードの再設定
            </h2>
            <p className="text-body-text text-[14px] leading-[1.7]">
              登録したメールアドレスに、再設定用のリンクを送ります。
            </p>

            <div className="flex flex-col gap-[7px]">
              <label
                htmlFor={resetEmailId}
                className="text-text text-[13.5px] font-extrabold"
              >
                メールアドレス
              </label>
              <div className="relative flex items-center">
                <MailIcon />
                <input
                  id={resetEmailId}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="example@gmail.com"
                  value={resetEmail}
                  autoFocus
                  onChange={(e) => {
                    setResetEmail(e.target.value);
                    if (resetError) setResetError("");
                  }}
                  onKeyDown={(e) => {
                    // モーダル内 Enter で送信（IME 変換確定の Enter は除外）。
                    if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                      e.preventDefault();
                      handleResetSubmit();
                    }
                  }}
                  aria-invalid={!!resetError}
                  className={`h-[48px] w-full rounded-[12px] border bg-white pr-[14px] pl-[44px] text-[15px] outline-none transition-[border-color,box-shadow] focus:border-brand focus:shadow-[0_0_0_4px_var(--color-sky)] ${
                    resetError
                      ? "border-red shadow-[0_0_0_4px_#FDEBEC]"
                      : "border-border"
                  }`}
                />
              </div>
              {resetError && (
                <div className="text-red text-[12.5px] leading-[1.5] font-bold">
                  {resetError}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-[10px]">
              <button
                type="button"
                onClick={closeReset}
                className="border-sky-blue text-brand hover:bg-mist flex h-[44px] items-center justify-center rounded-[13px] border bg-white px-[20px] text-[14.5px] font-extrabold"
              >
                キャンセル
              </button>
              <button
                type="button"
                onClick={handleResetSubmit}
                className="bg-brand hover:bg-ocean flex h-[44px] items-center justify-center rounded-[13px] px-[20px] text-[14.5px] font-extrabold text-white shadow-[0_8px_20px_rgba(22,131,216,.28)] active:translate-y-[1px]"
              >
                リンクを送る
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 完了案内トースト（共通コンポーネントを再利用） */}
      <Toast message={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

export default LoginView;
