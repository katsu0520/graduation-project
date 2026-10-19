"use client";

// 新規登録画面の本体。
// S1: ページ構成とステップ表示（背景・ロゴ・カード・フッター＋3段階の進捗表示）。
// S2: 招待コードの入力と確認（入力欄・未入力/無効エラー・確認中表示/二重送信防止・有効ならステップ2へ）。
//     ログインへの導線は S1 で設置済み。
// S3〜S4（アカウント情報入力・登録処理・完了表示）は未実装のため、
// ステップ2以降はプレースホルダ（準備中の案内）を表示する。
//
// 背景（AuthBackground）・ロゴ（AuthLogo）はログイン画面と共通。
// 招待コードの検証は lib/signupInvite を使う（デモ用、バックエンド接続時に差し替える前提）。

import { useId, useState } from "react";
import AuthBackground from "@/components/auth/AuthBackground";
import AuthLogo from "@/components/auth/AuthLogo";
import SignupSteps from "@/components/auth/SignupSteps";
import { isValidInviteCode } from "@/lib/signupInvite";

// 招待コードアイコン（元デザインの tag/key 風アイコン）。
function InviteIcon() {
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
      <path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z" />
      <circle cx="16.5" cy="7.5" r=".5" fill="currentColor" />
    </svg>
  );
}

// ステップ1: 招待コードの入力と確認フォーム。
// 有効なコードを確認できたら onVerified() を呼んで親にステップ遷移を通知する。
function InviteCodeForm({ onVerified }: { onVerified: () => void }) {
  const codeId = useId();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  // 確認中フラグ（処理中表示・二重送信防止）。
  const [checking, setChecking] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (checking) return; // 二重送信防止。

    const value = code.trim();
    if (!value) {
      setError("招待コードを入力してください");
      return;
    }
    if (!isValidInviteCode(value)) {
      setError(
        "招待コードが正しくないか、使えなくなっています。（デモ用コード：POSSE-2026）",
      );
      return;
    }

    // 確認中表示を出してから次のステップへ進む。
    // 実運用ではサーバー検証の非同期待ちになる想定なので、確認中状態を一拍置いて見せる。
    setError("");
    setChecking(true);
    window.setTimeout(() => {
      onVerified();
      // 戻ってくる導線は未実装のため checking はリセットしておく（ステップ2表示後の再入に備える）。
      setChecking(false);
    }, 400);
  }

  return (
    <>
      <div>
        <h1 className="text-brand-deep text-[22px] leading-[1.4] font-extrabold">
          新規登録
        </h1>
        <p className="text-body-text mt-[6px] text-[14px] leading-[1.7]">
          運営から受け取った招待コードを入力してください。招待コードがないと登録できません。
        </p>
      </div>

      <form className="flex flex-col gap-[18px]" onSubmit={handleSubmit} noValidate>
        <div className="flex flex-col gap-[7px]">
          <label
            htmlFor={codeId}
            className="text-text text-[13.5px] font-extrabold"
          >
            招待コード
          </label>
          <div className="relative flex items-center">
            <InviteIcon />
            <input
              id={codeId}
              type="text"
              autoComplete="off"
              spellCheck={false}
              maxLength={24}
              placeholder="POSSE-XXXX"
              value={code}
              disabled={checking}
              onChange={(e) => {
                setCode(e.target.value);
                if (error) setError("");
              }}
              onKeyDown={(e) => {
                // Enter で送信（IME 変換確定の Enter は除外）。
                if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  (e.currentTarget.form as HTMLFormElement)?.requestSubmit();
                }
              }}
              aria-invalid={!!error}
              className={`h-[48px] w-full rounded-[12px] border bg-white pr-[14px] pl-[44px] text-[15px] font-bold tracking-[0.14em] uppercase outline-none transition-[border-color,box-shadow] placeholder:font-normal placeholder:tracking-normal focus:border-brand focus:shadow-[0_0_0_4px_var(--color-sky)] disabled:bg-[#F3F7FB] ${
                error ? "border-red shadow-[0_0_0_4px_#FDEBEC]" : "border-border"
              }`}
            />
          </div>
          {error && (
            <div className="text-red text-[12.5px] leading-[1.5] font-bold">
              {error}
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={checking}
          aria-busy={checking}
          className="bg-brand hover:bg-ocean flex h-[50px] items-center justify-center gap-[8px] rounded-[13px] text-[15.5px] font-extrabold text-white shadow-[0_8px_20px_rgba(22,131,216,.28)] transition-[background,transform] active:translate-y-[1px] disabled:cursor-not-allowed disabled:bg-[#B9D9F2] disabled:shadow-none"
        >
          {checking ? "確認中…" : "次へ進む"}
        </button>
      </form>

      {/* ログインへの導線（S1 設置、文言は元デザイン踏襲） */}
      <p className="text-body-text text-center text-[14px]">
        すでにアカウントをお持ちの方は{" "}
        <a href="/login" className="text-brand font-bold hover:underline">
          ログイン
        </a>
      </p>

      {/* デモ用の招待コード案内 */}
      <div className="text-muted bg-page border-sky-blue rounded-[10px] border border-dashed px-[12px] py-[9px] text-[12px] leading-[1.7]">
        デモ用の招待コード{"　"}
        <code className="text-brand-deep border-border rounded-[5px] border bg-white px-[6px] py-[1px] font-mono text-[12px]">
          POSSE-2026
        </code>
      </div>
    </>
  );
}

function SignupView() {
  // 現在のステップ（1: 招待コード / 2: 情報入力 / 3: 完了）。S2 では 1→2 まで。
  const [step, setStep] = useState<1 | 2 | 3>(1);

  return (
    <div className="text-text relative flex min-h-screen items-center justify-center overflow-x-hidden bg-white px-4 py-8">
      <AuthBackground />

      <main className="relative z-10 flex w-full max-w-[480px] flex-col items-center gap-[18px]">
        <AuthLogo />

        <section
          aria-labelledby="signup-title"
          className="border-border flex w-full flex-col gap-[22px] rounded-[22px] border bg-white/95 px-9 py-8 backdrop-blur-[8px] max-[520px]:rounded-[18px] max-[520px]:px-5 max-[520px]:py-6"
          style={{ boxShadow: "0 10px 36px rgba(191,231,250,.95)" }}
        >
          <SignupSteps current={step} />

          {step === 1 ? (
            <InviteCodeForm onVerified={() => setStep(2)} />
          ) : (
            // S3〜S4 未実装のプレースホルダ（ステップ2以降の本体は後続）。
            <div>
              <h1
                id="signup-title"
                className="text-brand-deep text-[22px] leading-[1.4] font-extrabold"
              >
                アカウント情報の入力
              </h1>
              <p className="text-body-text mt-[6px] text-[14px] leading-[1.7]">
                招待コードを確認しました。アカウント情報の入力フォームは準備中です。
              </p>
            </div>
          )}
        </section>

        <p className="text-muted text-center text-[12px]">
          © 2025 POSSE. All rights reserved.
        </p>
      </main>
    </div>
  );
}

export default SignupView;
