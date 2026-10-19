"use client";

// 作成したバナーの一覧・削除（元HTML buildBanner の「作成したバナー」カード + renderBanners / delBanner）。
//   ・件数バッジ
//   ・各バナー: サムネイル / 掲載状態（掲載中・掲載予定・掲載終了）/ ハッシュタグ / グループ名 / 掲載期間 / 削除
//   ・削除は確認モーダル（danger）→ 削除 → 一覧更新 + トースト
//   ・0件のときは空状態メッセージ
//
// 一覧（banners）は親（OutboxBannerTab）が localStorage を真実のソースとして保持する。
// 削除は deleteBanner（削除後の一覧を返す）をイベント内で呼び、onChange で親へ渡す。

import { useState } from "react";
import OutboxConfirmModal, {
  type ConfirmOptions,
} from "@/components/outbox/OutboxConfirmModal";
import { deleteBanner, type BannerRecord } from "@/lib/outboxStorage";
import { bannerStatus, type BannerStatus } from "@/lib/outboxDate";
import { GROUP_CATEGORY_COLOR } from "@/lib/constants";
import type { OutboxGroup } from "@/types/outbox";

type OutboxBannerListProps = {
  // 表示するバナー一覧（親が保持）。
  banners: BannerRecord[];
  groups: OutboxGroup[];
  // 削除後の一覧を親へ返す。
  onChange: (next: BannerRecord[]) => void;
  // 削除完了時のトーストを親へ依頼する。
  onToast: (message: string) => void;
};

// 掲載状態ラベル（元HTML ST_LABEL）。
const ST_LABEL: Record<BannerStatus, string> = {
  live: "掲載中",
  plan: "掲載予定",
  end: "掲載終了",
};

// 掲載状態バッジの色（元HTML .st.live / .plan / .end）。
const ST_CLASS: Record<BannerStatus, string> = {
  live: "bg-[#CDEFDD] text-[#1F7A56]",
  plan: "bg-sky text-brand",
  end: "bg-[#DEE4EB] text-[#5B6B7C]",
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

// グループ色からタグのスタイル変数（元HTML gstyle）。
function groupStyleVars(group: OutboxGroup): React.CSSProperties {
  const color = GROUP_CATEGORY_COLOR[group.category];
  return {
    ["--t" as string]: color.background,
    ["--f" as string]: color.foreground,
  };
}

function OutboxBannerList({
  banners,
  groups,
  onChange,
  onToast,
}: OutboxBannerListProps) {
  // 削除確認モーダル（対象 id を保持）。
  const [confirm, setConfirm] = useState<ConfirmOptions | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);

  // 削除ボタン → 確認モーダル（元HTML delBanner）。
  const askDelete = (id: string) => {
    setPendingId(id);
    setConfirm({
      title: "このバナーを削除しますか？",
      message: "ホーム画面にも表示されなくなります。",
      ok: "削除する",
      danger: true,
    });
  };

  // 削除確定（元HTML delBanner のコールバック）。
  const confirmDelete = () => {
    if (pendingId) {
      onChange(deleteBanner(pendingId));
      onToast("バナーを削除しました");
    }
    setConfirm(null);
    setPendingId(null);
  };

  const closeConfirm = () => {
    setConfirm(null);
    setPendingId(null);
  };

  return (
    // 元: .card-section（作成したバナー）
    <section className="border-border bg-card flex min-w-0 flex-col gap-[16px] overflow-hidden rounded-[16px] border p-[22px] shadow-[0_6px_22px_rgba(191,231,250,0.9)]">
      <div className="text-text flex items-center gap-[8px] text-[17px] font-extrabold">
        <ImageIcon />
        作成したバナー
        {/* 件数バッジ（元: #bn-count） */}
        <span className="text-muted text-[14px] font-bold">
          {banners.length}件
        </span>
      </div>

      {/* 一覧（元: .bn-list） */}
      {banners.length ? (
        <div className="flex flex-col gap-[12px]">
          {banners.map((b) => {
            const g =
              groups.find((group) => group.id === b.groupId) ??
              ({
                id: b.groupId,
                name: "?",
                hashtag: "?",
                category: "harbors",
              } satisfies OutboxGroup);
            const status = bannerStatus(b.from, b.to);
            return (
              // 元: .bn-item
              <div
                key={b.id}
                className="border-border flex items-center gap-[16px] rounded-[12px] border bg-white p-[12px] max-[820px]:flex-col max-[820px]:items-start"
              >
                {/* サムネイル（元: .bn-item .th。16:6） */}
                <div className="bg-mist aspect-[16/6] w-[168px] shrink-0 overflow-hidden rounded-[8px] max-[820px]:w-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={b.image}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </div>
                {/* 情報（元: .bn-item .info） */}
                <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
                  <div className="flex flex-wrap items-center gap-[8px]">
                    {/* 掲載状態（元: .st） */}
                    <span
                      className={`inline-flex h-[24px] items-center rounded-[6px] px-[10px] text-[12px] font-bold ${ST_CLASS[status]}`}
                    >
                      {ST_LABEL[status]}
                    </span>
                    {/* ハッシュタグ（元: .gtag） */}
                    <span
                      style={groupStyleVars(g)}
                      className="inline-flex h-[24px] items-center rounded-[6px] bg-[var(--t)] px-[10px] text-[12px] font-bold text-[var(--f)]"
                    >
                      #{g.hashtag}
                    </span>
                    {/* グループ名 */}
                    <b className="text-text text-[14px]">{g.name}</b>
                  </div>
                  {/* 掲載期間（元: .per。- を / に） */}
                  <div className="text-muted text-[13px] font-semibold">
                    {b.from.replace(/-/g, "/")} 〜 {b.to.replace(/-/g, "/")}
                  </div>
                </div>
                {/* 削除（元: .btn-small.danger） */}
                <button
                  type="button"
                  onClick={() => askDelete(b.id)}
                  className="border-border text-red hover:bg-mist h-[34px] shrink-0 rounded-[9px] border bg-white px-[13px] text-[13px] font-bold"
                >
                  削除
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        // 空状態（元: .empty）
        <div className="text-muted px-[20px] py-[30px] text-center text-[14px]">
          まだバナーがありません。上のフォームから作成できます。
        </div>
      )}

      {/* 削除確認モーダル（元: askConfirm） */}
      <OutboxConfirmModal
        open={confirm !== null}
        options={confirm}
        onConfirm={confirmDelete}
        onClose={closeConfirm}
      />
    </section>
  );
}

export default OutboxBannerList;
