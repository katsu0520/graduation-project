"use client";

// 退会確認モーダル（元HTML の #withdraw-modal）。
// 対象者の名前・メールと確認文、取り消せない旨の注意文を表示する。
// 「退会させる」で対象ユーザー ID を親へ渡す（実際の削除・履歴追加は親＝U10 で行う）。

import UserModal, { userModalButtonClass } from "@/components/users/UserModal";
import type { ManagedUser } from "@/types/userManagement";

type UserWithdrawModalProps = {
  user: ManagedUser;
  onClose: () => void;
  onConfirm: (userId: string) => void;
};

function UserWithdrawModal({
  user,
  onClose,
  onConfirm,
}: UserWithdrawModalProps) {
  return (
    <UserModal
      title="退会処理の確認"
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
            onClick={() => onConfirm(user.id)}
            className={userModalButtonClass.danger}
          >
            退会させる
          </button>
        </>
      }
    >
      {/* 元: .m-body p（14.5px / line-height:1.8 / body-text） */}
      <p className="text-body-text text-[14.5px] leading-[1.8]">
        {user.name}（{user.email}）を退会させます。よろしいですか？
      </p>
      {/* 元: .warn（bg #FFF8E8 / border #F3D99B / radius:10 / 13.5px / #8A6500 / line-height:1.7） */}
      <div className="rounded-[10px] border border-[#F3D99B] bg-[#FFF8E8] px-[14px] py-[12px] text-[13.5px] leading-[1.7] text-[#8A6500]">
        この操作は取り消せません。退会処理を行うと、このユーザーはすべてのグループから削除され、ログインできなくなります。
      </div>
    </UserModal>
  );
}

export default UserWithdrawModal;
