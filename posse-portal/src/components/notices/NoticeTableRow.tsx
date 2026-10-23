"use client";

// お知らせ一覧テーブルの1行（元HTML .notice-row）。
// 列: お気に入り / グループ(hashtag) / 題名 / ロール(role-badge) / 発信者 / 受信日時。
//
// 未読/既読の見た目（元HTML）:
//   未読: 行背景 #F4FAFF、左端に赤ドット（8px, リング影付き）、題名は太字 700。
//   既読: 題名 500 / body-text、発信者 500 / muted、hashtag と role-badge は opacity .7。
//   hover: 背景 #EAF5FD。
//
// お気に入りトグルと行クリック（モーダル）は issue4 で接続する。
// 本 issue では onToggleFavorite / onOpen は任意で受け取り、未指定なら操作は無効のまま表示する。

import { GROUP_CATEGORY_COLOR } from "@/lib/constants";
import RoleBadge from "@/components/common/RoleBadge";
import { formatNoticeSent } from "@/lib/noticeFilter";
import type { NoticeTableItem } from "@/types/notice";

type NoticeTableRowProps = {
  notice: NoticeTableItem;
  // お気に入り登録済みか（issue4 で state 管理。issue3 では既定 false）。
  isFavorite?: boolean;
  // お気に入りの切替（issue4）。
  onToggleFavorite?: (noticeId: number) => void;
  // 行クリックで詳細を開く（issue4）。
  onOpen?: (noticeId: number) => void;
};

// 星アイコン（元HTML STAR）。塗り/線は親クラスの fill/stroke で切り替える。
function StarIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-[18px] w-[18px]"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3 6.2 20.4l1.1-6.5L2.6 9.3l6.5-.9z" />
    </svg>
  );
}

function NoticeTableRow({
  notice,
  isFavorite = false,
  onToggleFavorite,
  onOpen,
}: NoticeTableRowProps) {
  const isUnread = !notice.isRead;

  // 既読時のトーン（元HTML .notice-row.read ...）。
  const titleClass = isUnread
    ? "text-text font-bold"
    : "text-body-text font-medium";
  const senderClass = isUnread
    ? "text-body-text font-semibold"
    : "text-muted font-medium";
  // 既読は role-badge を少し薄く（元: opacity .7）。
  const fadedWhenRead = isUnread ? "" : "opacity-70";
  // ハッシュタグ背景を白と混ぜて薄く表示。既読はさらに薄く。
  const tagBackground = `color-mix(in srgb, ${
    GROUP_CATEGORY_COLOR[notice.groupCategory].background
  } ${isUnread ? "55%" : "30%"}, white)`;

  return (
    <>
      {/* ===== SP（lg 未満）: カード行（元SP HTML .nrow） ===== */}
      <div
        className={`border-border flex cursor-pointer items-center gap-[8px] border-t py-[10px] first:border-t-0 active:bg-[#F8FBFE] lg:hidden ${
          isUnread ? "" : ""
        }`}
        onClick={() => onOpen?.(notice.id)}
      >
        {/* 未開封ドット枠（元SP .nslot 8px） */}
        <span className="flex w-[8px] shrink-0 justify-center">
          {isUnread && (
            <span
              aria-hidden="true"
              className="bg-red h-[8px] w-[8px] rounded-full"
            />
          )}
        </span>

        {/* 本文（元SP .nbody） */}
        <div className="flex min-w-0 flex-1 flex-col gap-[4px]">
          {/* 1段目: ハッシュタグ + 題名（元SP .nl1） */}
          <div className="flex min-w-0 items-center gap-[6px]">
            <span
              className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[5px] px-[6px] py-[1px] text-[11px] font-bold text-ellipsis whitespace-nowrap`}
              style={{
                background: tagBackground,
                color: GROUP_CATEGORY_COLOR[notice.groupCategory].foreground,
              }}
              title={notice.groupHashtag}
            >
              #{notice.groupHashtag}
            </span>
            <span
              className={`min-w-0 flex-1 overflow-hidden text-[14px] text-ellipsis whitespace-nowrap ${
                isUnread ? "text-text font-bold" : "text-body-text font-medium"
              }`}
              title={notice.title}
            >
              {isUnread && <span className="sr-only">未読：</span>}
              {notice.title}
            </span>
          </div>

          {/* 2段目: ロール + 発信者 + 受信日時（元SP .nl2） */}
          <div className="text-muted flex min-w-0 items-center gap-[6px] overflow-hidden text-[10.5px] font-medium whitespace-nowrap">
            {notice.senderRoleName && (
              <span className={`shrink-0 ${fadedWhenRead}`}>
                <RoleBadge role={notice.senderRoleName} />
              </span>
            )}
            <span className="min-w-0 overflow-hidden text-ellipsis">
              {notice.authorName}
            </span>
            <span className="ml-auto shrink-0">
              {formatNoticeSent(notice.publishedAt)}
            </span>
          </div>
        </div>

        {/* お気に入り（元SP .star-btn） */}
        <button
          type="button"
          aria-label={isFavorite ? "お気に入りを解除" : "お気に入りに登録"}
          aria-pressed={isFavorite}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite?.(notice.id);
          }}
          className={`-mr-[6px] inline-flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-[10px] ${
            isFavorite
              ? "text-amber [&_svg]:fill-current"
              : "text-[#B7C4D1] [&_svg]:fill-none"
          } [&_svg]:stroke-current [&_svg]:stroke-2`}
        >
          <StarIcon />
        </button>
      </div>

      {/* ===== PC（lg 以上）: 表の 1 行（従来） ===== */}
      {/* 元: .notice-row（relative / flex / padding:14px 24px 14px 46px / gap:24px / border-bottom） */}
      <div
        className={`border-border relative hidden cursor-pointer items-center gap-[24px] border-b py-[14px] pr-[24px] pl-[46px] transition-colors last:border-b-0 hover:bg-[#EAF5FD] lg:flex ${
          isUnread ? "bg-[#F4FAFF]" : ""
        }`}
        onClick={() => onOpen?.(notice.id)}
      >
        {/* 未読の赤ドット（元: .notice-row.unread::before / left:24px / 8px / リング影） */}
        {isUnread && (
          <span
            aria-hidden="true"
            className="bg-red absolute top-1/2 left-[24px] h-[8px] w-[8px] -translate-y-1/2 rounded-full shadow-[0_0_0_3px_rgba(240,91,104,0.15)]"
          />
        )}

        {/* 列: お気に入り（元: .col-fav 28px） */}
        <span className="flex w-[28px] shrink-0 items-center">
          <button
            type="button"
            aria-label={isFavorite ? "お気に入りを解除" : "お気に入りに登録"}
            aria-pressed={isFavorite}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite?.(notice.id);
            }}
            className={`hover:bg-sky hover:text-brand inline-flex h-[28px] w-[28px] items-center justify-center rounded-[8px] ${
              isFavorite
                ? "text-brand [&_svg]:fill-current"
                : "text-[#B9CBDD] [&_svg]:fill-none"
            } [&_svg]:stroke-current [&_svg]:stroke-2`}
          >
            <StarIcon />
          </button>
        </span>

        {/* 列: グループ（元: .col-group 96px / hashtag） */}
        <span className="w-[96px] shrink-0">
          <span
            className={`inline-flex w-[96px] items-center justify-center overflow-hidden rounded-[6px] px-[6px] py-[2px] text-[12px] font-semibold text-ellipsis whitespace-nowrap`}
            style={{
              background: tagBackground,
              color: GROUP_CATEGORY_COLOR[notice.groupCategory].foreground,
            }}
            title={notice.groupHashtag}
          >
            #{notice.groupHashtag}
          </span>
        </span>

        {/* 列: 題名（元: .col-title flex / 1行省略） */}
        <span
          className={`min-w-0 flex-1 overflow-hidden text-[15px] text-ellipsis whitespace-nowrap ${titleClass}`}
          title={notice.title}
        >
          {isUnread && <span className="sr-only">未読：</span>}
          {notice.title}
        </span>

        {/* 列: ロール */}
        <span
          className={`flex w-[132px] shrink-0 overflow-hidden [&>span]:max-w-full [&>span]:truncate ${fadedWhenRead}`}
        >
          {notice.senderRoleName && <RoleBadge role={notice.senderRoleName} />}
        </span>

        {/* 列: 発信者（短めに。1行省略で列内に収める） */}
        <span
          className={`w-[132px] shrink-0 overflow-hidden text-[14px] text-ellipsis whitespace-nowrap ${senderClass}`}
          title={notice.authorName}
        >
          {notice.authorName}
        </span>

        {/* 列: 受信日時 */}
        <span className="text-muted w-[96px] shrink-0 text-[13px] whitespace-nowrap">
          {formatNoticeSent(notice.publishedAt)}
        </span>
      </div>
    </>
  );
}

export default NoticeTableRow;
