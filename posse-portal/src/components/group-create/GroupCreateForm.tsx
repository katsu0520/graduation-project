"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Field from "./Field";
import SectionCard from "./SectionCard";
import MemberInvite from "./MemberInvite";
import NoticeComposer from "./NoticeComposer";
import type { InvitedMember, RosterMember } from "@/types/roster";

type GroupCreateFormProps = {
  roster: RosterMember[];
};

function GroupCreateForm({ roster }: GroupCreateFormProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [invited, setInvited] = useState<Record<string, InvitedMember>>({});
  const [noticeEnabled, setNoticeEnabled] = useState(false);
  const [toast, setToast] = useState("");
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const findMember = (id: string) => roster.find((m) => m.id === id) ?? null;

  const notify = (message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2800);
  };

  const toggleMember = (id: string, checked: boolean) => {
    setInvited((prev) => {
      const next = { ...prev };
      if (checked) {
        const member = findMember(id);
        if (member) next[id] = { member, canEdit: false };
      } else {
        delete next[id];
      }
      return next;
    });
  };

  const setCanEdit = (id: string, canEdit: boolean) => {
    setInvited((prev) =>
      prev[id] ? { ...prev, [id]: { ...prev[id], canEdit } } : prev,
    );
  };

  const toggleSelectAll = (ids: string[], checked: boolean) => {
    setInvited((prev) => {
      const next = { ...prev };
      ids.forEach((id) => {
        if (checked) {
          if (!next[id]) {
            const member = findMember(id);
            if (member) next[id] = { member, canEdit: false };
          }
        } else {
          delete next[id];
        }
      });
      return next;
    });
  };

  const bulkSetCanEdit = (ids: string[], canEdit: boolean) => {
    setInvited((prev) => {
      const next = { ...prev };
      ids.forEach((id) => {
        if (next[id]) next[id] = { ...next[id], canEdit };
      });
      return next;
    });
  };

  const bulkRemove = (ids: string[]) => {
    setInvited((prev) => {
      const next = { ...prev };
      ids.forEach((id) => delete next[id]);
      return next;
    });
  };

  const clearAll = () => {
    if (Object.keys(invited).length === 0) return;
    setInvited({});
    notify("招待をすべて解除しました");
  };

  const createGroup = () => {
    const trimmedName = name.trim();
    const trimmedDesc = description.trim();
    const memberCount = Object.keys(invited).length;

    if (!trimmedName) {
      notify("グループの名前を入力してください");
      return;
    }
    if (!trimmedDesc) {
      notify("グループの説明を入力してください");
      return;
    }
    if (memberCount === 0) {
      notify("メンバーを1人以上招待してください");
      return;
    }

    let message = `「${trimmedName}」を作成しました（メンバー${memberCount}人）`;
    if (noticeEnabled) message += "。お知らせも発信されました。";
    notify(message);
  };

  return (
    <>
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-[#2b2b2b]">グループ作成</h1>
          <p className="text-sm text-[#8a8a8a]">
            新しいグループを作成します。名前・説明・メンバーは必須です。
          </p>
        </div>
        <Link
          href="/groups"
          className="text-sm font-semibold text-[#6b7280] hover:underline"
        >
          ← グループ一覧に戻る
        </Link>
      </div>

      <SectionCard title="基本情報">
        <Field
          label="グループの名前"
          required
          placeholder="例：熱中_④MU、卒業制作プロジェクトA"
          value={name}
          onChange={setName}
        />
        <Field
          label="グループの説明"
          required
          placeholder="このグループが何のためのものか、簡単に説明してください"
          value={description}
          onChange={setDescription}
          textarea
        />
      </SectionCard>

      <SectionCard
        title="メンバーを招待"
        description="チェックを入れた人だけが、このグループを見られるようになります。さらに編集権限を付けると、その人はお知らせの発信やグループ設定の変更もできます。"
      >
        <MemberInvite
          roster={roster}
          invited={invited}
          onToggleMember={toggleMember}
          onSetCanEdit={setCanEdit}
          onToggleSelectAll={toggleSelectAll}
          onBulkSetCanEdit={bulkSetCanEdit}
          onBulkRemove={bulkRemove}
          onClearAll={clearAll}
          onNotify={notify}
        />
      </SectionCard>

      <SectionCard
        title="お知らせを一緒に送る（任意）"
        description="今すぐお知らせを発信することもできますし、グループの作成だけ行い、お知らせは後から発信することもできます。"
      >
        <NoticeComposer
          enabled={noticeEnabled}
          onToggleEnabled={setNoticeEnabled}
        />
      </SectionCard>

      <div className="flex justify-end gap-3 pt-5 pb-1">
        <Link
          href="/groups"
          className="rounded-md border border-[#e5e8ea] bg-white px-6 py-2.5 text-[15px] font-semibold text-[#2b2b2b] hover:bg-[#f0f3f5]"
        >
          キャンセル
        </Link>
        <button
          type="button"
          onClick={createGroup}
          className="rounded-md bg-[#0071bc] px-7 py-2.5 text-[15px] font-bold text-white hover:bg-[#005c99]"
        >
          グループを作成する
        </button>
      </div>

      {toast && (
        <div className="fixed bottom-7 left-1/2 z-[300] -translate-x-1/2 rounded-lg bg-[#2b2b2b] px-6 py-3 text-center text-[15px] font-semibold text-white shadow-lg">
          {toast}
        </div>
      )}
    </>
  );
}

export default GroupCreateForm;
