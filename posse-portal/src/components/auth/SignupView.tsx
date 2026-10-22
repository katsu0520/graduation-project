"use client";

// 新規登録画面の本体。
// S1: ページ構成とステップ表示（背景・ロゴ・カード・フッター＋3段階の進捗表示）。
// S2: 招待コードの入力と確認（入力欄・未入力/無効エラー・確認中表示/二重送信防止・有効ならステップ2へ）。
// S3: アカウント情報の入力（姓・名・メール・所属POSSE・期生・パスワード・確認用・同意、
//     パスワード表示切替、入力チェック、前のステップに戻る）。
// S4（登録処理・二重送信防止・登録失敗表示・完了画面）は未実装のため、
// S3 の全項目バリデーション通過後はステップ3のプレースホルダ（準備中）を表示する。
//
// 背景（AuthBackground）・ロゴ（AuthLogo）はログイン画面と共通。
// 招待コードの検証は lib/signupInvite を使う（デモ用、バックエンド接続時に差し替える前提）。
// 入力データは S4（登録・完了サマリ）で使うため、親（SignupView）の state で保持する。
//
// 備考: 入力欄アイコンは LoginView にも類似実装があるが、本 S3 のスコープを広げないため
// このファイル内に閉じて定義する（共通化は別途）。

import { useId, useState } from "react";
import Link from "next/link";
import AuthBackground from "@/components/auth/AuthBackground";
import AuthLogo from "@/components/auth/AuthLogo";
import SignupSteps from "@/components/auth/SignupSteps";
import { isEmail, isStrongPassword } from "@/lib/auth";
import { isValidInviteCode } from "@/lib/signupInvite";
import { signupAction } from "@/app/(auth)/signup/signupAction";
import type { SignupOptions } from "@/types/profile";

// 新規登録で収集するアカウント情報。S4 の登録・完了サマリで使う。
export type AccountInfo = {
  lastName: string;
  firstName: string;
  email: string;
  classRoomId: number | null;
  periodId: number | null;
  password: string;
};

const periodLabel = (periodNumber: number) => `${periodNumber.toFixed(1)}期生`;

// ---- 入力欄アイコン（装飾） ----

function InviteIcon() {
  return (
    <svg
      className="text-muted pointer-events-none absolute left-[12px] h-[18px] w-[18px] sm:left-[14px] sm:h-[19px] sm:w-[19px]"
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

function UserIcon() {
  return (
    <svg
      className="text-muted pointer-events-none absolute left-[12px] h-[18px] w-[18px] sm:left-[14px] sm:h-[19px] sm:w-[19px]"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg
      className="text-muted pointer-events-none absolute left-[12px] h-[18px] w-[18px] sm:left-[14px] sm:h-[19px] sm:w-[19px]"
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

function LockIcon() {
  return (
    <svg
      className="text-muted pointer-events-none absolute left-[12px] h-[18px] w-[18px] sm:left-[14px] sm:h-[19px] sm:w-[19px]"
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

function TermIcon() {
  return (
    <svg
      className="text-muted pointer-events-none absolute left-[12px] h-[18px] w-[18px] sm:left-[14px] sm:h-[19px] sm:w-[19px]"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z" />
      <path d="M22 10v6" />
      <path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg
      className="text-muted pointer-events-none absolute right-[14px] h-[18px] w-[18px]"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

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

// 必須ラベルのチップ。
function RequiredChip() {
  return (
    <span className="bg-brand rounded-[5px] px-[6px] py-[1px] text-[11px] font-extrabold text-white">
      必須
    </span>
  );
}

// 入力欄共通のクラス（エラー時は赤枠）。
function fieldInputClass(hasError: boolean, extra = "") {
  return `h-[46px] w-full rounded-[10px] border bg-white text-base outline-none transition-[border-color,box-shadow] focus:border-brand focus:shadow-[0_0_0_3px_var(--color-sky)] sm:h-[48px] sm:rounded-[12px] sm:focus:shadow-[0_0_0_4px_var(--color-sky)] ${
    hasError ? "border-red shadow-[0_0_0_4px_#FDEBEC]" : "border-border"
  } ${extra}`;
}

function FieldError({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div className="text-red text-[12.5px] leading-[1.5] font-bold">
      {message}
    </div>
  );
}

// ---- ステップ1: 招待コードの入力と確認フォーム（S2） ----
type InviteCodeFormProps = {
  onVerified: (inviteCode: string) => void;
};

function InviteCodeForm({ onVerified }: InviteCodeFormProps) {
  const codeId = useId();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (checking) return;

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

    setError("");
    setChecking(true);
    window.setTimeout(() => {
      onVerified(value);
      setChecking(false);
    }, 400);
  }

  return (
    <>
      <div>
        <h1 className="text-brand-deep text-[20px] leading-[1.4] font-extrabold sm:text-[22px]">
          新規登録
        </h1>
        <p className="text-body-text mt-[6px] text-[14px] leading-[1.7]">
          運営から受け取った招待コードを入力してください。招待コードがないと登録できません。
        </p>
      </div>

      <form
        className="flex flex-col gap-[14px] sm:gap-[18px]"
        onSubmit={handleSubmit}
        noValidate
      >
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
                if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  (e.currentTarget.form as HTMLFormElement)?.requestSubmit();
                }
              }}
              aria-invalid={!!error}
              className={fieldInputClass(
                !!error,
                "pr-[12px] pl-[40px] font-bold tracking-[0.12em] uppercase placeholder:font-normal placeholder:tracking-normal disabled:bg-[#F3F7FB] sm:pr-[14px] sm:pl-[44px] sm:tracking-[0.14em]",
              )}
            />
          </div>
          <FieldError message={error} />
        </div>

        <button
          type="submit"
          disabled={checking}
          aria-busy={checking}
          className="bg-brand hover:bg-ocean active:bg-ocean flex h-[48px] min-w-[240px] items-center justify-center gap-[8px] self-center rounded-[10px] px-8 text-[16px] font-bold text-white shadow-[0_4px_10px_rgba(22,131,216,.22)] transition-[background,transform] active:translate-y-[1px] disabled:cursor-not-allowed disabled:bg-[#B9D9F2] disabled:shadow-none sm:h-[50px] sm:w-full sm:min-w-0 sm:self-stretch sm:rounded-[13px] sm:px-0 sm:text-[15.5px] sm:font-extrabold sm:shadow-[0_8px_20px_rgba(22,131,216,.28)]"
        >
          {checking ? "確認中…" : "次へ進む"}
        </button>
      </form>

      <p className="text-body-text text-center text-[14px]">
        すでにアカウントをお持ちの方は{" "}
        <a href="/login" className="text-brand font-bold hover:underline">
          ログイン
        </a>
      </p>

      <div className="text-muted bg-page border-sky-blue rounded-[10px] border border-dashed px-[12px] py-[9px] text-[12px] leading-[1.7]">
        デモ用の招待コード{"　"}
        <code className="text-brand-deep border-border rounded-[5px] border bg-white px-[6px] py-[1px] font-mono text-[12px]">
          POSSE-2026
        </code>
      </div>
    </>
  );
}

// ---- ステップ2: アカウント情報の入力フォーム（S3） ----

type AccountInfoFormProps = {
  options: SignupOptions;
  inviteCode: string;
  // 前回入力値（戻る→再入時に復元）。
  initial: AccountInfo;
  // 「招待コードの入力に戻る」。
  onBack: () => void;
  // 登録成功時。確定した情報を渡す（親が完了画面＝ステップ3へ進める）。
  onSuccess: (info: AccountInfo) => void;
};

function AccountInfoForm({
  options,
  inviteCode,
  initial,
  onBack,
  onSuccess,
}: AccountInfoFormProps) {
  const lnId = useId();
  const fnId = useId();
  const emId = useId();
  const posseLabelId = useId();
  const termId = useId();
  const pw1Id = useId();
  const pw2Id = useId();

  const [lastName, setLastName] = useState(initial.lastName);
  const [firstName, setFirstName] = useState(initial.firstName);
  const [email, setEmail] = useState(initial.email);
  const [classRoomId, setClassRoomId] = useState(initial.classRoomId);
  const [periodId, setPeriodId] = useState(initial.periodId);
  const [password, setPassword] = useState(initial.password);
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [agree, setAgree] = useState(false);
  const [showPw1, setShowPw1] = useState(false);
  const [showPw2, setShowPw2] = useState(false);
  // 登録失敗（メール重複など）のフォーム全体バナー。
  const [banner, setBanner] = useState("");
  // 登録処理中フラグ（二重送信防止・ボタン無効化）。
  const [submitting, setSubmitting] = useState(false);

  // 各フィールドのエラー。
  const [errors, setErrors] = useState<Record<string, string>>({});
  const err = (key: string) => errors[key] ?? "";
  const clearErr = (key: string) =>
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return; // 二重送信防止。
    setBanner("");

    const normalizedEmail = email.trim().toLowerCase();
    const next: Record<string, string> = {};

    if (!lastName.trim()) next.lastName = "姓を入力してください";
    if (!firstName.trim()) next.firstName = "名を入力してください";
    if (!normalizedEmail) next.email = "メールアドレスを入力してください";
    else if (!isEmail(normalizedEmail))
      next.email = "メールアドレスの形式が正しくありません";
    if (classRoomId === null) next.posse = "所属POSSEを選んでください";
    if (periodId === null) next.term = "期生を選んでください";
    if (!password) next.password = "パスワードを入力してください";
    else if (!isStrongPassword(password))
      next.password = "パスワードは、8文字以上で英字と数字を含めてください";
    if (!passwordConfirm)
      next.passwordConfirm = "もう一度パスワードを入力してください";
    else if (passwordConfirm !== password)
      next.passwordConfirm = "パスワードが一致しません";
    if (!agree) next.agree = "同意にチェックを入れてください";

    setErrors(next);
    if (
      Object.keys(next).length > 0 ||
      classRoomId === null ||
      periodId === null
    )
      return;

    const info: AccountInfo = {
      lastName: lastName.trim(),
      firstName: firstName.trim(),
      email: normalizedEmail,
      classRoomId,
      periodId,
      password,
    };

    setSubmitting(true);
    try {
      const result = await signupAction({
        inviteCode,
        lastName: info.lastName,
        firstName: info.firstName,
        email: info.email,
        password: info.password,
        periodId,
        classRoomId,
      });
      if (result?.error) {
        setBanner(result.error);
        setSubmitting(false);
        return;
      }
      // 成功: 親に通知して完了画面（ステップ3）へ。
      onSuccess(info);
    } catch {
      setBanner(
        "登録処理でエラーが発生しました。時間をおいて再度お試しください。",
      );
      setSubmitting(false);
    }
  }

  return (
    <>
      <div>
        <h1 className="text-brand-deep text-[20px] leading-[1.4] font-extrabold sm:text-[22px]">
          アカウント情報の入力
        </h1>
      </div>

      <form
        className="flex flex-col gap-[13px]"
        onSubmit={handleSubmit}
        noValidate
      >
        {/* 姓 */}
        <div className="flex flex-col gap-[5px]">
          <label
            htmlFor={lnId}
            className="text-text flex items-center gap-[8px] text-[13.5px] font-extrabold"
          >
            姓 <RequiredChip />
          </label>
          <div className="relative flex items-center">
            <UserIcon />
            <input
              id={lnId}
              type="text"
              autoComplete="family-name"
              placeholder="佐藤"
              value={lastName}
              onChange={(e) => {
                setLastName(e.target.value);
                clearErr("lastName");
              }}
              aria-invalid={!!err("lastName")}
              className={fieldInputClass(
                !!err("lastName"),
                "pr-[12px] pl-[40px] sm:pr-[14px] sm:pl-[44px]",
              )}
            />
          </div>
          <FieldError message={err("lastName")} />
        </div>

        {/* 名 */}
        <div className="flex flex-col gap-[5px]">
          <label
            htmlFor={fnId}
            className="text-text flex items-center gap-[8px] text-[13.5px] font-extrabold"
          >
            名 <RequiredChip />
          </label>
          <div className="relative flex items-center">
            <UserIcon />
            <input
              id={fnId}
              type="text"
              autoComplete="given-name"
              placeholder="大介"
              value={firstName}
              onChange={(e) => {
                setFirstName(e.target.value);
                clearErr("firstName");
              }}
              aria-invalid={!!err("firstName")}
              className={fieldInputClass(
                !!err("firstName"),
                "pr-[12px] pl-[40px] sm:pr-[14px] sm:pl-[44px]",
              )}
            />
          </div>
          <FieldError message={err("firstName")} />
        </div>

        {/* メールアドレス */}
        <div className="flex flex-col gap-[5px]">
          <label
            htmlFor={emId}
            className="text-text flex items-center gap-[8px] text-[13.5px] font-extrabold"
          >
            メールアドレス <RequiredChip />
          </label>
          <div className="relative flex items-center">
            <MailIcon />
            <input
              id={emId}
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="example@gmail.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearErr("email");
              }}
              aria-invalid={!!err("email")}
              className={fieldInputClass(
                !!err("email"),
                "pr-[12px] pl-[40px] sm:pr-[14px] sm:pl-[44px]",
              )}
            />
          </div>
          <FieldError message={err("email")} />
        </div>

        {/* 所属POSSE */}
        <div className="flex flex-col gap-[5px]">
          <div
            id={posseLabelId}
            className="text-text flex items-center gap-[8px] text-[13.5px] font-extrabold"
          >
            所属POSSE <RequiredChip />
          </div>
          <div
            role="radiogroup"
            aria-labelledby={posseLabelId}
            className="grid grid-cols-3 gap-[10px]"
          >
            {options.classRooms.map((classRoom) => {
              const selected = classRoomId === classRoom.id;
              return (
                <label key={classRoom.id} className="relative cursor-pointer">
                  <input
                    type="radio"
                    name="posse"
                    value={classRoom.id}
                    checked={selected}
                    onChange={() => {
                      setClassRoomId(classRoom.id);
                      clearErr("posse");
                    }}
                    className="absolute inset-0 cursor-pointer opacity-0"
                  />
                  <span
                    className={`flex h-[48px] items-center justify-center gap-[6px] rounded-[12px] border text-[15px] font-extrabold transition-all ${
                      selected
                        ? "border-brand bg-sky text-brand shadow-[0_0_0_3px_rgba(22,131,216,.12)]"
                        : "border-border text-body-text hover:border-sky-blue hover:bg-page bg-white"
                    }`}
                  >
                    {classRoom.name}
                  </span>
                </label>
              );
            })}
          </div>
          <FieldError message={err("posse")} />
        </div>

        {/* 期生 */}
        <div className="flex flex-col gap-[5px]">
          <label
            htmlFor={termId}
            className="text-text flex items-center gap-[8px] text-[13.5px] font-extrabold"
          >
            期生 <RequiredChip />
          </label>
          <div className="relative flex items-center">
            <TermIcon />
            <select
              id={termId}
              value={periodId ?? ""}
              onChange={(e) => {
                setPeriodId(e.target.value ? Number(e.target.value) : null);
                clearErr("term");
              }}
              aria-invalid={!!err("term")}
              className={fieldInputClass(
                !!err("term"),
                "appearance-none pr-[36px] pl-[40px] sm:pr-[40px] sm:pl-[44px]",
              )}
            >
              <option value="">選択してください</option>
              {options.periods.map((period) => (
                <option key={period.periodNumber} value={period.periodNumber}>
                  {periodLabel(period.periodNumber)}
                </option>
              ))}
            </select>
            <ChevronIcon />
          </div>
          <FieldError message={err("term")} />
        </div>

        {/* パスワード */}
        <div className="flex flex-col gap-[5px]">
          <label
            htmlFor={pw1Id}
            className="text-text flex items-center gap-[8px] text-[13.5px] font-extrabold"
          >
            パスワード <RequiredChip />
          </label>
          <div className="relative flex items-center">
            <LockIcon />
            <input
              id={pw1Id}
              type={showPw1 ? "text" : "password"}
              autoComplete="new-password"
              placeholder="8文字以上"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                clearErr("password");
              }}
              aria-invalid={!!err("password")}
              className={fieldInputClass(
                !!err("password"),
                "pr-[46px] pl-[40px] sm:pr-[50px] sm:pl-[44px]",
              )}
            />
            <button
              type="button"
              onClick={() => setShowPw1((v) => !v)}
              aria-label={showPw1 ? "パスワードを隠す" : "パスワードを表示"}
              className="text-muted active:bg-mist active:text-brand hover:bg-mist hover:text-brand absolute right-0 flex h-[44px] w-[44px] items-center justify-center rounded-[12px] sm:right-[6px] sm:h-[38px] sm:w-[38px] sm:rounded-[10px]"
            >
              {showPw1 ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>
          <div className="text-muted text-[12.5px] leading-[1.6]">
            8文字以上で、英字と数字を両方含めてください
          </div>
          <FieldError message={err("password")} />
        </div>

        {/* パスワード（確認） */}
        <div className="flex flex-col gap-[5px]">
          <label
            htmlFor={pw2Id}
            className="text-text flex items-center gap-[8px] text-[13.5px] font-extrabold"
          >
            パスワード（確認） <RequiredChip />
          </label>
          <div className="relative flex items-center">
            <LockIcon />
            <input
              id={pw2Id}
              type={showPw2 ? "text" : "password"}
              autoComplete="new-password"
              placeholder="もう一度入力"
              value={passwordConfirm}
              onChange={(e) => {
                setPasswordConfirm(e.target.value);
                clearErr("passwordConfirm");
              }}
              aria-invalid={!!err("passwordConfirm")}
              className={fieldInputClass(
                !!err("passwordConfirm"),
                "pr-[46px] pl-[40px] sm:pr-[50px] sm:pl-[44px]",
              )}
            />
            <button
              type="button"
              onClick={() => setShowPw2((v) => !v)}
              aria-label={showPw2 ? "パスワードを隠す" : "パスワードを表示"}
              className="text-muted active:bg-mist active:text-brand hover:bg-mist hover:text-brand absolute right-0 flex h-[44px] w-[44px] items-center justify-center rounded-[12px] sm:right-[6px] sm:h-[38px] sm:w-[38px] sm:rounded-[10px]"
            >
              {showPw2 ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>
          <FieldError message={err("passwordConfirm")} />
        </div>

        {/* 同意 */}
        <div className="flex flex-col gap-[5px]">
          <label className="text-body-text flex cursor-pointer items-start gap-[9px] text-[13.5px] leading-[1.55]">
            <input
              type="checkbox"
              checked={agree}
              onChange={(e) => {
                setAgree(e.target.checked);
                clearErr("agree");
              }}
              className="accent-brand mt-[1px] h-[19px] w-[19px] shrink-0 cursor-pointer"
            />
            <span>POSSE PORTの利用上の注意に同意します</span>
          </label>
          <FieldError message={err("agree")} />
        </div>

        {/* 登録失敗（メール重複など）のバナー */}
        {banner && (
          <div
            role="alert"
            className="rounded-[12px] border border-[#F8CACD] bg-[#FDEBEC] px-[14px] py-[11px] text-[13.5px] leading-[1.6] font-bold text-[#B42318]"
          >
            {banner}
          </div>
        )}

        {/* 操作ボタン（元デザイン: column-reverse で「登録する」を上に） */}
        <div className="mt-[5px] flex flex-col-reverse gap-[10px]">
          <button
            type="button"
            onClick={onBack}
            disabled={submitting}
            className="border-sky-blue text-brand active:bg-mist hover:bg-mist flex h-[48px] min-w-[240px] items-center justify-center self-center rounded-[10px] border bg-white px-8 text-[16px] font-bold disabled:cursor-not-allowed disabled:opacity-60 sm:h-[50px] sm:w-full sm:min-w-0 sm:self-stretch sm:rounded-[13px] sm:px-0 sm:text-[15.5px] sm:font-extrabold"
          >
            招待コードの入力に戻る
          </button>
          <button
            type="submit"
            disabled={submitting}
            aria-busy={submitting}
            className="bg-brand hover:bg-ocean active:bg-ocean flex h-[48px] min-w-[240px] items-center justify-center gap-[8px] self-center rounded-[10px] px-8 text-[16px] font-bold text-white shadow-[0_4px_10px_rgba(22,131,216,.22)] transition-[background,transform] active:translate-y-[1px] disabled:cursor-not-allowed disabled:bg-[#B9D9F2] disabled:shadow-none sm:h-[50px] sm:w-full sm:min-w-0 sm:self-stretch sm:rounded-[13px] sm:px-0 sm:text-[15.5px] sm:font-extrabold sm:shadow-[0_8px_20px_rgba(22,131,216,.28)]"
          >
            {submitting ? "登録中…" : "登録する"}
          </button>
        </div>
      </form>
    </>
  );
}

// ---- ステップ3: 登録完了画面（S4） ----

// チェックの円アイコン（元デザインの .done-icon）。
function DoneIcon() {
  return (
    <div
      className="bg-sky text-brand mx-auto flex h-[48px] w-[48px] items-center justify-center rounded-full shadow-[0_8px_24px_rgba(191,231,250,.95)] sm:h-[64px] sm:w-[64px]"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-[28px] w-[28px] sm:h-[32px] sm:w-[32px]"
      >
        <path d="M20 6 9 17l-5-5" />
      </svg>
    </div>
  );
}

type CompletionScreenProps = {
  account: AccountInfo;
  options: SignupOptions;
};

function CompletionScreen({ account, options }: CompletionScreenProps) {
  const className =
    options.classRooms.find((classRoom) => classRoom.id === account.classRoomId)
      ?.name ?? "";
  // 完了サマリの行（氏名・メール・所属POSSE・期生）。
  const rows: Array<[string, string]> = [
    ["お名前", `${account.lastName} ${account.firstName}`],
    ["メールアドレス", account.email],
    ["所属POSSE", className],
    ["期生", account.periodId === null ? "" : periodLabel(account.periodId)],
  ];

  return (
    <>
      <DoneIcon />
      <div className="text-center">
        <h1 className="text-brand-deep text-[20px] leading-[1.4] font-extrabold sm:text-[22px]">
          登録が完了しました
        </h1>
        <p className="text-body-text mt-[6px] text-[14px] leading-[1.7]">
          POSSE PORTへようこそ。次の内容で登録しました。
        </p>
      </div>

      {/* サマリ（元デザインの .sum: 2カラムの定義リスト風） */}
      <div className="border-border bg-page overflow-hidden rounded-[14px] border text-[15px]">
        {rows.map(([label, value], index) => (
          <div
            key={label}
            className={`border-border grid grid-cols-[7.5em_1fr] items-baseline gap-x-[16px] px-[20px] py-[13px] ${
              index === 0 ? "" : "border-t"
            }`}
          >
            <span className="text-muted text-[13.5px] font-bold">{label}</span>
            <b className="text-text font-extrabold break-all">{value}</b>
          </div>
        ))}
      </div>

      {/* ホームへの導線 */}
      <Link
        href="/"
        className="bg-brand hover:bg-ocean active:bg-ocean mt-[16px] flex h-[48px] min-w-[240px] items-center justify-center gap-[8px] self-center rounded-[10px] px-8 text-[16px] font-bold text-white no-underline shadow-[0_4px_10px_rgba(22,131,216,.22)] transition-[background,transform] active:translate-y-[1px] sm:mt-0 sm:h-[50px] sm:w-full sm:min-w-0 sm:self-stretch sm:rounded-[13px] sm:px-0 sm:text-[15.5px] sm:font-extrabold sm:shadow-[0_8px_20px_rgba(22,131,216,.28)]"
      >
        POSSE PORTをはじめる
      </Link>
    </>
  );
}

const EMPTY_ACCOUNT: AccountInfo = {
  lastName: "",
  firstName: "",
  email: "",
  classRoomId: null,
  periodId: null,
  password: "",
};

type SignupViewProps = {
  options: SignupOptions;
};

function SignupView({ options }: SignupViewProps) {
  // 現在のステップ（1: 招待コード / 2: 情報入力 / 3: 完了）。
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const [inviteCode, setInviteCode] = useState("");
  // 入力済みのアカウント情報（戻る→再入時の復元、S4 の完了サマリ用）。
  const [account, setAccount] = useState<AccountInfo>(EMPTY_ACCOUNT);

  return (
    <div className="text-text relative flex min-h-[100dvh] flex-col items-stretch justify-start overflow-x-hidden bg-white px-4 pt-[calc(12px+env(safe-area-inset-top))] pb-[calc(12px+env(safe-area-inset-bottom))] sm:min-h-screen sm:items-center sm:justify-center sm:px-4 sm:py-8">
      <AuthBackground />

      <main className="relative z-10 flex w-full max-w-[520px] flex-1 flex-col items-stretch gap-[14px] sm:max-w-[480px] sm:flex-none sm:items-center sm:gap-[18px]">
        <AuthLogo />

        <section
          aria-label="新規登録"
          className="sm:border-border flex w-full flex-1 flex-col gap-[14px] sm:flex-none sm:gap-[22px] sm:rounded-[22px] sm:border sm:bg-white/95 sm:px-9 sm:py-8 sm:shadow-[0_10px_36px_rgba(191,231,250,.95)] sm:backdrop-blur-[8px]"
        >
          <SignupSteps current={step} />

          {step === 1 && (
            <InviteCodeForm
              onVerified={(code) => {
                setInviteCode(code);
                setStep(2);
              }}
            />
          )}

          {step === 2 && (
            <AccountInfoForm
              options={options}
              inviteCode={inviteCode}
              initial={account}
              onBack={() => setStep(1)}
              onSuccess={(info) => {
                // 登録成功。情報を保持して完了画面（ステップ3）へ。
                setAccount(info);
                setStep(3);
              }}
            />
          )}

          {step === 3 && (
            <CompletionScreen account={account} options={options} />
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
