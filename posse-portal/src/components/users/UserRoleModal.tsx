"use client";

// ロール変更モーダル（元HTML の #role-modal）。
// 対象者の名前・メール・現在のロールを表示し、本部／サバリをチェックで選ぶ。
// どちらも外すと「メンバー」。本部とサバリは同時に付与できる。
// 親は対象ユーザーごとに key を変えて描画し、チェック状態を開くたびに初期化する。

import { useState } from "react";
import UserModal, { userModalButtonClass } from "@/components/users/UserModal";
import type { ManagedUser, UserRole } from "@/types/userManagement";

type UserRoleModalProps = {
  user: ManagedUser;
  onClose: () => void;
  // 「変更する」で確定したロール（空配列はメンバー）を、対象ユーザー ID とともに渡す。
  onConfirm: (userId: string, roles: UserRole[]) => void;
};

const ROLE_LABEL: Record<UserRole, string> = { hq: "本部", sabari: "サバリ" };

const ROLE_OPTIONS: { role: UserRole; label: string; description: string }[] = [
  {
    role: "hq",
    label: "本部",
    description: "全POSSE・全グループの管理権限を持ちます",
  },
  {
    role: "sabari",
    label: "サバリ",
    description: "自分のPOSSE内での発信・グループ作成権限を持ちます",
  },
];

export const rolesText = (roles: UserRole[]) =>
  roles.length > 0 ? roles.map((r) => ROLE_LABEL[r]).join("・") : "メンバー";

function UserRoleModal({ user, onClose, onConfirm }: UserRoleModalProps) {
  const [roles, setRoles] = useState<UserRole[]>(user.roles);

  const toggle = (role: UserRole) =>
    setRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role],
    );

  // 保存順は一覧の表示順（本部 → サバリ）に揃える。
  const handleConfirm = () =>
    onConfirm(
      user.id,
      ROLE_OPTIONS.map((o) => o.role).filter((r) => roles.includes(r)),
    );

  return (
    <UserModal
      title="ロール変更"
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className={userModalButtonClass.ghost}
          >
            キャンセル
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className={userModalButtonClass.primary}
          >
            変更する
          </button>
        </>
      }
    >
      {/* 元: .m-user（13.5px muted / b は text 色の太字） */}
      <div className="text-muted text-[13.5px]">
        <b className="text-text font-bold">{user.name}</b>（{user.email}）
        <span className="mt-[2px] block">
          現在のロール：{rolesText(user.roles)}
        </span>
      </div>
      {/* 元: .opts（flex-col / gap:8）/ .opt */}
      <div className="flex flex-col gap-[8px]">
        {ROLE_OPTIONS.map((option) => (
          <label
            key={option.role}
            className="border-border hover:bg-page flex cursor-pointer items-start gap-[10px] rounded-[10px] border px-[14px] py-[12px]"
          >
            <input
              type="checkbox"
              checked={roles.includes(option.role)}
              onChange={() => toggle(option.role)}
              className="accent-brand mt-[2px] size-[17px] cursor-pointer"
            />
            <span>
              <span className="text-[14.5px] font-bold">{option.label}</span>
              <span className="text-muted mt-[2px] block text-[12.5px]">
                {option.description}
              </span>
            </span>
          </label>
        ))}
      </div>
      <p className="text-muted text-[12.5px]">
        どちらもチェックしない場合は「メンバー」として扱われます。本部とサバリは同時に付与できます。
      </p>
    </UserModal>
  );
}

export default UserRoleModal;
