"use client";

// 広告バナーの作成フォーム（元HTML buildBanner の「新しいバナーを作る」カード + onBnImage / addBanner）。
//   ・案内（ホームのバナーは1つ。掲載中が複数ならランダム表示）
//   ・バナー画像（必須）: 画像選択 → 最大1200px に縮小してプレビュー・外す
//   ・グループ（必須・単一選択）: N2 のグループ選びを multi=false で再利用
//   ・掲載期間（必須）: 開始日（既定 今日）〜 終了日。どちらも今日以降
//   ・入力チェック → 追加（localStorage へ保存）→ 初期化 + トースト
//
// 発信ロールは元HTML では お知らせタブと共有（st.role）。バナータブに役割選択は無いため、
// ここでは既定ロール（本部優先）で選べるグループを出す。
//
// N7（作成済み一覧・削除）は後続。追加後に一覧を更新するため、onAdded で親へ通知する。

import { useId, useState } from "react";
import OutboxGroupPicker from "@/components/outbox/OutboxGroupPicker";
import { defaultSenderRole, groupsForRole } from "@/lib/dummy/outbox.data";
import { resizeImageToDataUrl } from "@/lib/outboxImage";
import { saveBannerRecord } from "@/lib/outboxStorage";
import { NOW, ymd } from "@/lib/outboxDate";
import { HONBU_ROLE_NAME } from "@/lib/constants";
import type { OutboxGroups, SenderRole } from "@/types/outbox";

// エラー項目キー（元HTML f-bimg / f-bgroup / f-bto）。
type BannerFieldKey = "bimg" | "bgroup" | "bto";

type OutboxBannerFormProps = {
  senderRoles: SenderRole[];
  outboxGroups: OutboxGroups;
  // 追加成功時に呼ぶ（親で一覧を再読込・トースト表示する）。
  onAdded: () => void;
  // トースト表示を親へ依頼する。
  onToast: (message: string) => void;
};

// 画像アイコン（元HTML I.image）。
function ImageIcon() {
  return (
    <svg
      className="text-brand h-[20px] w-[20px] shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
      <circle cx="9" cy="9" r="2" />
      <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
    </svg>
  );
}

// 情報アイコン（元HTML I.info）。
function InfoIcon() {
  return (
    <svg
      className="text-brand mt-[3px] h-[16px] w-[16px] shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  );
}

// クリップアイコン（元HTML I.clip）。
function ClipIcon() {
  return (
    <svg
      className="h-[15px] w-[15px]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" />
    </svg>
  );
}

// プラスアイコン（元HTML I.plus）。
function PlusIcon() {
  return (
    <svg
      className="h-[18px] w-[18px]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </svg>
  );
}

// 必須ラベル（元HTML .req）。
function RequiredChip() {
  return (
    <span className="text-red inline-flex h-[20px] items-center rounded-[6px] bg-[#FFF0F1] px-[8px] text-[11.5px] font-bold">
      必須
    </span>
  );
}

function OutboxBannerForm({
  senderRoles,
  outboxGroups,
  onAdded,
  onToast,
}: OutboxBannerFormProps) {
  // バナータブの発信ロール（元HTML では st.role 共有。ここは既定ロール）。
  const isHonbu = senderRoles.some((role) => role.name === HONBU_ROLE_NAME);
  const groups = isHonbu ? outboxGroups.honbu : outboxGroups.savariOrNoRole;
  const roleName = isHonbu ? HONBU_ROLE_NAME : (senderRoles[0]?.name ?? null);

  // 入力値（元HTML bn.image / bn.groupId / b-from / b-to）。
  const [image, setImage] = useState<string | null>(null);
  const [groupId, setGroupId] = useState<number | null>(null);
  const [from, setFrom] = useState<string>(ymd(NOW));
  const [to, setTo] = useState<string>("");

  // エラーと、掲載期間のエラーメッセージ（元HTML bto-msg は状況で文言が変わる）。
  const [errors, setErrors] = useState<Set<BannerFieldKey>>(new Set());
  const [periodMsg, setPeriodMsg] = useState("掲載期限を入力してください");

  const fromId = useId();
  const toId = useId();

  const has = (key: BannerFieldKey) => errors.has(key);
  const clearErr = (key: BannerFieldKey) =>
    setErrors((prev) => {
      if (!prev.has(key)) return prev;
      const next = new Set(prev);
      next.delete(key);
      return next;
    });

  // 画像選択（元HTML onBnImage）。縮小してプレビュー。null で外す。
  const handleImage = async (file: File | null) => {
    if (!file) {
      setImage(null);
      return;
    }
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      setImage(dataUrl);
      clearErr("bimg");
    } catch {
      onToast("画像を読み込めませんでした");
    }
  };

  // グループ単一選択（元HTML gPick('b')）。
  const handleGroupChange = (next: number[]) => {
    setGroupId(next[0] ?? null);
    clearErr("bgroup");
  };

  // 追加（元HTML addBanner）。検証 → 保存 → 初期化。
  const handleAdd = () => {
    const next = new Set<BannerFieldKey>();
    if (!image) next.add("bimg");
    if (!groupId) next.add("bgroup");
    // 掲載期間: to 必須 / from 必須 / to>=from / to>=今日（元HTML chk('bto', ...)）。
    const today = ymd(NOW);
    const periodBad = !to || !from || to < from || to < today;
    if (periodBad) {
      next.add("bto");
      setPeriodMsg(
        !to
          ? "掲載期限を入力してください"
          : !from
            ? "掲載開始日を入力してください"
            : "掲載期限は、開始日と今日以降にしてください",
      );
    }
    setErrors(next);
    if (next.size > 0) {
      onToast("入力が足りない項目があります");
      return;
    }
    const saved = saveBannerRecord({
      groupId: groupId!,
      image: image!,
      from,
      to,
    });
    if (!saved) {
      onToast("画像が大きすぎて保存できませんでした");
      return;
    }
    // 初期化（元HTML addBanner 末尾）。
    setImage(null);
    setGroupId(null);
    setFrom(ymd(NOW));
    setTo("");
    setErrors(new Set());
    onAdded();
    onToast("バナーを追加しました");
  };

  return (
    // 元: .card-section.over-hero（新しいバナーを作る）
    <section className="border-border relative z-[1] flex min-w-0 flex-col gap-[20px] overflow-hidden rounded-[16px] border bg-white/90 p-[22px] shadow-[0_6px_22px_rgba(191,231,250,0.9)] backdrop-blur-[8px]">
      <div className="text-text flex items-center gap-[8px] text-[17px] font-extrabold">
        <ImageIcon />
        新しいバナーを作る
      </div>

      {/* 案内（元: .info-box） */}
      <div className="bg-page border-border text-body-text flex items-start gap-[10px] rounded-[12px] border px-[14px] py-[12px] text-[13.5px] leading-[1.7]">
        <InfoIcon />
        <span>
          ホーム画面に出るバナーは1つだけです。掲載中のバナーが複数あるときは、ホームを開くたびにランダムで1つ表示されます。
        </span>
      </div>

      {/* バナー画像（元: #f-bimg） */}
      <div className="flex flex-col gap-[7px]">
        <div className="text-text flex flex-wrap items-center gap-[8px] text-[14.5px] font-bold">
          バナー画像
          <RequiredChip />
          <span className="text-muted text-[12.5px] font-medium">
            横長の画像がきれいに表示されます
          </span>
        </div>
        {/* 元: .img-up（プレビュー + 操作） */}
        <div className="flex flex-wrap items-center gap-[16px]">
          {/* プレビュー（元: .bn-prev。16:6） */}
          <div className="border-sky-blue bg-mist text-muted flex aspect-[16/6] w-full max-w-[520px] items-center justify-center overflow-hidden rounded-[12px] border border-dashed text-[13px]">
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image} alt="" className="h-full w-full object-cover" />
            ) : (
              <span>画像なし</span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-[8px]">
            {/* 画像を選ぶ（元: .btn-small.img-pick） */}
            <label className="border-border text-brand hover:bg-sky inline-flex h-[34px] cursor-pointer items-center gap-[6px] rounded-[9px] border bg-white px-[13px] text-[13px] font-bold">
              <ClipIcon />
              画像を選ぶ
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  void handleImage(e.target.files?.[0] ?? null);
                  e.target.value = "";
                }}
              />
            </label>
            {/* 画像を外す（元: #bn-del。画像があるときだけ） */}
            {image && (
              <button
                type="button"
                onClick={() => handleImage(null)}
                className="border-border text-muted hover:bg-mist h-[34px] rounded-[9px] border bg-white px-[13px] text-[13px] font-bold"
              >
                画像を外す
              </button>
            )}
          </div>
        </div>
        {has("bimg") && (
          <div className="text-red text-[12.5px] font-bold">
            バナー画像を選んでください
          </div>
        )}
      </div>

      {/* グループ（元: #f-bgroup。単一選択） */}
      <div className="flex flex-col gap-[7px]">
        <div className="text-text flex flex-wrap items-center gap-[8px] text-[14.5px] font-bold">
          どのグループのバナーですか
          <RequiredChip />
          <span className="text-muted text-[12.5px] font-medium">
            バナーを押すと、このグループのページが開きます
          </span>
        </div>
        <OutboxGroupPicker
          roleName={roleName}
          groups={groups}
          selected={groupId ? [groupId] : []}
          onChange={handleGroupChange}
          multi={false}
          hasError={has("bgroup")}
        />
        {has("bgroup") && (
          <div className="text-red text-[12.5px] font-bold">
            グループを選んでください
          </div>
        )}
      </div>

      {/* 掲載期間（元: #f-bto） */}
      <div className="flex flex-col gap-[7px]">
        <div className="text-text flex items-center gap-[8px] text-[14.5px] font-bold">
          掲載期間
          <RequiredChip />
        </div>
        {/* 元: .period-row */}
        <div className="text-text flex flex-wrap items-center gap-[10px] text-[14.5px] font-bold">
          <input
            id={fromId}
            type="date"
            aria-label="掲載開始日"
            min={ymd(NOW)}
            value={from}
            onChange={(e) => {
              setFrom(e.target.value);
              clearErr("bto");
            }}
            className="border-border text-text focus:border-brand h-[44px] max-w-[200px] rounded-[12px] border bg-white px-[14px] text-[15px] focus:shadow-[0_0_0_3px_rgba(22,131,216,0.12)] focus:outline-none"
          />
          <span className="text-disabled">〜</span>
          <input
            id={toId}
            type="date"
            aria-label="掲載期限"
            min={ymd(NOW)}
            value={to}
            onChange={(e) => {
              setTo(e.target.value);
              clearErr("bto");
            }}
            className="border-border text-text focus:border-brand h-[44px] max-w-[200px] rounded-[12px] border bg-white px-[14px] text-[15px] focus:shadow-[0_0_0_3px_rgba(22,131,216,0.12)] focus:outline-none"
          />
          <span className="text-body-text font-semibold">まで掲載</span>
        </div>
        {has("bto") && (
          <div className="text-red text-[12.5px] font-bold">{periodMsg}</div>
        )}
      </div>

      {/* 追加ボタン（元: .form-actions.bottom-bar） */}
      <div className="flex flex-wrap items-center justify-end gap-[12px]">
        <button
          type="button"
          onClick={handleAdd}
          className="bg-brand hover:bg-ocean inline-flex h-[46px] items-center gap-[8px] rounded-[12px] px-[28px] text-[15px] font-bold text-white shadow-[0_4px_14px_rgba(22,131,216,0.25)]"
        >
          <PlusIcon />
          バナーを追加する
        </button>
      </div>
    </section>
  );
}

export default OutboxBannerForm;
