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
//
// メンバーは fullMembers() で memberCount 人分に展開する（元HTML と同じダミー補完）。
// 開閉は isOpen / onClose（Props）で制御する。

import Modal from "@/components/common/Modal";
import Hashtag from "@/components/common/Hashtag";
import { fullMembers, type GroupDetail } from "@/lib/dummy/groupDetail.data";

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

  // memberCount 人分に展開（元HTML fullMembers）。
  const members = fullMembers(group);

  return (
    <Modal isOpen={isOpen} title="" onClose={onClose}>
      {/* kind-badge「メンバー」（元HTML .modal-kind-badge） */}
      <div className="text-brand flex items-center gap-[7px] text-[15px] font-extrabold">
        <UsersIcon />
        <span>メンバー</span>
      </div>

      {/* タイトル行: ハッシュタグ + 「{グループ名} のメンバー」（元HTML .member-title-row） */}
      <div className="flex flex-wrap items-center gap-[12px]">
        <Hashtag label={group.tag} />
        <h2 className="text-brand-deep text-[27px] leading-[1.35] font-extrabold">
          {group.name} のメンバー
        </h2>
      </div>

      {/* 人数（元HTML .member-count） */}
      <div className="text-muted text-[13.5px]">全 {group.memberCount} 人</div>

      {/* 区切り線（元HTML .modal-divider） */}
      <hr className="border-border border-t" />

      {/* メンバー行リスト（元HTML .member-list / .member-row）。
          リスト自体を縦スクロールさせる（元 max-height:52vh / overflow-y:auto）。 */}
      <div className="flex max-h-[52vh] flex-col overflow-y-auto">
        {members.map((m, i) => (
          <div
            key={`${m.name}-${i}`}
            className="border-border flex items-center gap-[12px] border-b py-[9px] last:border-b-0"
          >
            {/* 名前・所属（元HTML .member-info：POSSE・期生 + 名前） */}
            <div className="flex min-w-0 flex-1 items-baseline gap-[14px]">
              <span className="text-muted min-w-[92px] text-[13px]">
                {m.posse} {m.term}
              </span>
              <span className="text-text text-[15px] font-bold">{m.name}</span>
            </div>
            {/* 編集権限あり（元HTML .meta-chip） */}
            {m.canEdit && (
              <span className="bg-sky text-brand inline-flex shrink-0 items-center rounded-[6px] px-[9px] py-[2px] text-[12px] font-bold">
                編集権限あり
              </span>
            )}
          </div>
        ))}
      </div>
    </Modal>
  );
}

export default GroupMemberModal;
