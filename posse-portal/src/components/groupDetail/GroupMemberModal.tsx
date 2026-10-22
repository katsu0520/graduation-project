"use client";

// グループ詳細「メンバー一覧」モーダル（元HTML #member-modal / openMemberModal()）。
// 「グループについて」の「メンバー一覧を見る」ボタンから開く。
//
// 共通 Modal（title="" で X のみのヘッダー）を使い、本文に元HTML の順序で並べる:
//   kind-badge「メンバー」（人アイコン + ラベル）
//   タイトル行（Hashtag=#グループ名 + 「{グループ名} のメンバー」）
//   人数（全 N 人）
//   区切り線
//   メンバー行リスト（POSSE・期生 + 名前、編集権限ありは meta-chip）
// 開閉は isOpen / onClose（Props）で制御する。

import Modal from "@/components/common/Modal";
import Hashtag from "@/components/common/Hashtag";
import type { GroupDetail } from "@/types/group";

// 人アイコン（元HTML メンバーモーダルの kind-badge 用。18px）。
function UsersIcon() {
  return (
    <svg
      className="text-brand h-[18px] w-[18px] shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

type GroupMemberModalProps = {
  // 表示対象グループ。null のときは何も出さない。
  group: GroupDetail | null;
  isOpen: boolean;
  onClose: () => void;
};

function GroupMemberModal({ group, isOpen, onClose }: GroupMemberModalProps) {
  if (!group) {
    return null;
  }

  // 本文（SP/PC 共通）。
  const body = (
    <>
      {/* kind-badge「メンバー」（元HTML .modal-kind-badge。PC のみ。SP はシートヘッダーに表示） */}
      <div className="text-brand hidden items-center gap-[7px] text-[15px] font-extrabold lg:flex">
        <UsersIcon />
        <span>メンバー</span>
      </div>

      {/* タイトル行: ハッシュタグ + 「{グループ名} のメンバー」（元HTML .member-title-row） */}
      <div className="flex flex-wrap items-center gap-[8px] lg:gap-[12px]">
        <Hashtag label={group.hashtag} category={group.category} />
        <h2 className="text-brand-deep text-[15px] leading-[1.5] font-bold lg:text-[27px] lg:leading-[1.35] lg:font-extrabold">
          {group.name} のメンバー
        </h2>
      </div>

      {/* 人数（元HTML .member-count） */}
      <div className="text-muted text-[12px] lg:text-[13.5px]">
        全 {group.groupMembers.length} 人
      </div>

      {/* 区切り線（元HTML .modal-divider） */}
      <hr className="border-border border-t" />

      {/* メンバー行リスト（元HTML .member-list / .member-row）。 */}
      <div className="flex flex-col lg:max-h-[52vh] lg:overflow-y-auto">
        {group.groupMembers.map((member) => (
          <div
            key={member.userId}
            className="border-border flex items-center gap-[12px] border-b py-[8px] last:border-b-0 lg:py-[9px]"
          >
            {/* 名前・所属（元HTML .member-info：POSSE・期生 + 名前） */}
            <div className="flex min-w-0 flex-1 items-baseline gap-[10px] lg:gap-[14px]">
              <span className="text-muted min-w-0 text-[11px] whitespace-nowrap lg:min-w-[92px] lg:text-[13px]">
                {member.className} {member.periodLabel}
              </span>
              <span className="text-text min-w-0 truncate text-[13px] font-bold lg:text-[15px]">
                {member.name}
              </span>
            </div>
            {/* 編集権限あり（元HTML .meta-chip） */}
            {member.canPost && (
              <span className="bg-sky text-brand inline-flex shrink-0 items-center rounded-[5px] px-[6px] py-[1px] text-[10.5px] font-bold lg:rounded-[6px] lg:px-[9px] lg:py-[2px] lg:text-[12px]">
                編集権限あり
              </span>
            )}
          </div>
        ))}
      </div>
    </>
  );

  return (
    <>
      {/* ===== SP（lg 未満）: ボトムシート ===== */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[200] flex items-end lg:hidden"
          style={{ background: "rgba(15,25,45,0.55)" }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <div className="relative mx-auto flex max-h-[92dvh] w-full max-w-[560px] flex-col rounded-t-[16px] bg-white">
            <span className="absolute top-[6px] left-1/2 -ml-[18px] h-[4px] w-[36px] rounded-[2px] bg-[#D5E2EC]" />
            <div className="border-border flex shrink-0 items-center justify-between border-b py-[12px] pr-[6px] pl-[16px]">
              <span className="text-text inline-flex items-center gap-[7px] text-[15px] font-bold">
                <UsersIcon />
                メンバー
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="閉じる"
                className="text-brand-deep flex h-[44px] w-[44px] items-center justify-center rounded-[12px]"
              >
                <svg
                  viewBox="0 0 24 24"
                  width={22}
                  height={22}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </div>
            <div className="flex min-h-0 flex-col gap-[10px] overflow-y-auto px-[16px] pt-[12px] pb-[18px]">
              {body}
            </div>
          </div>
        </div>
      )}

      {/* ===== PC（lg 以上）: 中央ダイアログ（共通 Modal） ===== */}
      <div className="hidden lg:block">
        <Modal isOpen={isOpen} title="" onClose={onClose}>
          {body}
        </Modal>
      </div>
    </>
  );
}

export default GroupMemberModal;
