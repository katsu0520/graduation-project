"use client";

// お知らせ作成タブの本体（元HTML buildNotice の #notice-root）。
// 構成（元HTML）: 届け先カード → お知らせの内容カード → やることカード → 今週のおすすめカード。
//   N2: 届け先（発信者の役割 / 種類 / グループ選択）
//   N3: 個人宛（DM）の相手選び
//   N4: お知らせの内容（タイトル・本文・添付）/ やること / 今週のおすすめ ← いまここ
//   N5: 確認・発信・クリア操作（後続）
//
// 役割を切り替えると選べるグループが変わるため、権限外になった選択を落とす（元HTML setRole）。
// 個人宛（DM）に切り替えると「今週のおすすめ」は使えないため、ON を強制 OFF にする（元HTML setMode）。

import { useMemo, useState } from "react";
import OutboxGroupPicker from "@/components/outbox/OutboxGroupPicker";
import OutboxDmPicker from "@/components/outbox/OutboxDmPicker";
import OutboxContentCard from "@/components/outbox/OutboxContentCard";
import OutboxTaskCard, {
  EMPTY_TASK,
  type TaskDraft,
} from "@/components/outbox/OutboxTaskCard";
import OutboxRecommendCard from "@/components/outbox/OutboxRecommendCard";
import {
  ROLE_NAME,
  defaultSenderRole,
  groupsForRole,
  senderRoles,
} from "@/lib/dummy/outbox.data";
import type { RecWeeks } from "@/lib/outboxDate";
import type { BadgeRole } from "@/types/user";

// お知らせの種類（元HTML st.mode）。
type NoticeMode = "group" | "dm";

// 必須ラベル（元HTML .req）。
function RequiredChip() {
  return (
    <span className="bg-[#FFF0F1] text-red inline-flex h-[20px] items-center rounded-[6px] px-[8px] text-[11.5px] font-bold">
      必須
    </span>
  );
}

// 届け先アイコン（元HTML I.users）。
function UsersIcon() {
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
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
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

function OutboxNoticeForm() {
  // 発信ロール（元HTML st.role）。本部優先の初期値。
  const [role, setRole] = useState<BadgeRole>(defaultSenderRole ?? "sabari");
  // お知らせの種類（元HTML st.mode）。
  const [mode, setMode] = useState<NoticeMode>("group");
  // 選択中のグループ id（元HTML st.groupIds）。
  const [groupIds, setGroupIds] = useState<string[]>([]);
  // 選択中の DM 相手 id（元HTML rcpt のキー集合）。
  const [rcptIds, setRcptIds] = useState<string[]>([]);

  // お知らせの内容（元HTML n-title / n-body / st.files）。
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [files, setFiles] = useState<string[]>([]);

  // やること（元HTML st.taskOn / st.task）。
  const [taskOn, setTaskOn] = useState(false);
  const [task, setTask] = useState<TaskDraft>(EMPTY_TASK);

  // 今週のおすすめ（元HTML st.recOn / st.recWeeks / st.recDate）。
  const [recOn, setRecOn] = useState(false);
  const [recWeeks, setRecWeeks] = useState<RecWeeks>(1);
  const [recDate, setRecDate] = useState("");

  // 現在の役割で選べるグループ（元HTML groupsFor(st.role)）。
  const groups = useMemo(() => groupsForRole(role), [role]);

  // 役割切替（元HTML setRole）。権限外になった選択を落とす。
  const handleRoleChange = (next: BadgeRole) => {
    setRole(next);
    const allowed = new Set(groupsForRole(next).map((g) => g.id));
    setGroupIds((prev) => prev.filter((id) => allowed.has(id)));
  };

  // お知らせの種類切替（元HTML setMode）。
  // DM にすると「今週のおすすめ」は使えないため、ON を強制 OFF にする。
  const handleModeChange = (next: NoticeMode) => {
    setMode(next);
    if (next === "dm" && recOn) setRecOn(false);
  };

  // 添付ファイルの追加・削除（元HTML onFiles / removeFile）。
  const handleAddFiles = (names: string[]) =>
    setFiles((prev) => prev.concat(names));
  const handleRemoveFile = (index: number) =>
    setFiles((prev) => prev.filter((_, i) => i !== index));

  // おすすめの期間切替（元HTML setWeeks。date 以外に戻したら日付入力は温存のまま）。
  const handleWeeksChange = (weeks: RecWeeks) => setRecWeeks(weeks);

  // 発信者の役割ブロック（元HTML roleBlock）。
  const renderRoleBlock = () => {
    if (senderRoles.length < 2) {
      // 1 つ（または 0）のときは選ばせず文言のみ。
      if (!senderRoles.length) return null;
      return (
        <div className="flex flex-col gap-[7px]">
          <div className="text-text flex items-center gap-[8px] text-[14.5px] font-bold">
            発信者の役割
          </div>
          <div className="text-muted text-[13px]">
            {ROLE_NAME[senderRoles[0]]}として発信します
          </div>
        </div>
      );
    }
    // 本部・サバリ両方を持つ人は seg で選べる。
    return (
      <div className="flex flex-col gap-[7px]">
        <div className="text-text flex flex-wrap items-center gap-[8px] text-[14.5px] font-bold">
          どの役割で発信しますか
          <RequiredChip />
          <span className="text-muted text-[12.5px] font-medium">
            本部とサバリの両方の権限があるので、選べます
          </span>
        </div>
        <div className="bg-mist inline-flex flex-wrap gap-[4px] self-start rounded-[12px] p-[4px]">
          {senderRoles.map((r) => {
            const active = role === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => handleRoleChange(r)}
                className={`cursor-pointer rounded-[9px] px-[18px] py-[9px] text-[14px] font-bold ${
                  active
                    ? "text-brand bg-white shadow-[0_2px_8px_rgba(191,231,250,0.9)]"
                    : "text-muted hover:text-brand bg-transparent"
                }`}
              >
                {ROLE_NAME[r]}として
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* 元: .card-section.over-hero（届け先カード） */}
      <section className="border-border relative z-[1] flex min-w-0 flex-col gap-[20px] overflow-hidden rounded-[16px] border bg-white/90 p-[22px] shadow-[0_6px_22px_rgba(191,231,250,0.9)] backdrop-blur-[8px]">
      {/* カード見出し（元: .section-title） */}
      <div className="text-text flex items-center gap-[8px] text-[17px] font-extrabold">
        <UsersIcon />
        届け先
      </div>

      {/* お知らせの種類（元: mode-seg） */}
      <div className="flex flex-col gap-[7px]">
        <div className="text-text flex items-center gap-[8px] text-[14.5px] font-bold">
          お知らせの種類
          <RequiredChip />
        </div>
        <div className="bg-mist inline-flex flex-wrap gap-[4px] self-start rounded-[12px] p-[4px]">
          {(
            [
              { v: "group", label: "グループに配信" },
              { v: "dm", label: "個人宛（DM）" },
            ] as { v: NoticeMode; label: string }[]
          ).map((m) => {
            const active = mode === m.v;
            return (
              <button
                key={m.v}
                type="button"
                onClick={() => handleModeChange(m.v)}
                className={`cursor-pointer rounded-[9px] px-[18px] py-[9px] text-[14px] font-bold ${
                  active
                    ? "text-brand bg-white shadow-[0_2px_8px_rgba(191,231,250,0.9)]"
                    : "text-muted hover:text-brand bg-transparent"
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 発信者の役割（元: roleBlock） */}
      {renderRoleBlock()}

      {/* グループに配信（元: #mode-group） */}
      {mode === "group" && (
        <div className="flex flex-col gap-[7px]">
          <div className="text-text flex flex-wrap items-center gap-[8px] text-[14.5px] font-bold">
            配信するグループ
            <RequiredChip />
            <span className="text-muted text-[12.5px] font-medium">
              複数選べます。選んだグループのメンバー全員に届きます
            </span>
          </div>
          <OutboxGroupPicker
            role={role}
            groups={groups}
            selected={groupIds}
            onChange={setGroupIds}
          />
        </div>
      )}

      {/* 個人宛（DM）: 相手選び（N3）。 */}
      {mode === "dm" && (
        <div className="flex flex-col gap-[16px]">
          {/* 元: .dm-note */}
          <div className="flex items-start gap-[10px] rounded-[12px] border border-[#F5E2B0] bg-[#FFF8E6] px-[14px] py-[12px] text-[13.5px] leading-[1.7] text-[#6B4E0E]">
            <InfoIcon />
            <span>
              選んだ人だけに届きます。同じお知らせを複数人に送れますが、受け取った人には「ほかに誰へ送ったか」は表示されません。
            </span>
          </div>
          {/* 送る相手（元: #f-rcpt） */}
          <div className="flex flex-col gap-[7px]">
            <div className="text-text flex items-center gap-[8px] text-[14.5px] font-bold">
              送る相手
              <RequiredChip />
            </div>
            <OutboxDmPicker selectedIds={rcptIds} onChange={setRcptIds} />
          </div>
        </div>
      )}
      </section>

      {/* お知らせの内容（元: 2枚目の .card-section） */}
      <OutboxContentCard
        title={title}
        body={body}
        files={files}
        onTitleChange={setTitle}
        onBodyChange={setBody}
        onAddFiles={handleAddFiles}
        onRemoveFile={handleRemoveFile}
      />

      {/* やること（元: 3枚目の .card-section） */}
      <OutboxTaskCard
        enabled={taskOn}
        task={task}
        onToggle={setTaskOn}
        onChange={setTask}
      />

      {/* 今週のおすすめ（元: #rec-section）。DM では無効化。 */}
      <OutboxRecommendCard
        isDm={mode === "dm"}
        enabled={recOn}
        weeks={recWeeks}
        date={recDate}
        onToggle={setRecOn}
        onWeeksChange={handleWeeksChange}
        onDateChange={setRecDate}
      />
    </>
  );
}

export default OutboxNoticeForm;
