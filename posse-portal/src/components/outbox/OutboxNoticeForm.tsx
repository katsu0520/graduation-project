"use client";

// お知らせ作成タブの本体（元HTML buildNotice の #notice-root）。
// 構成（元HTML）: 届け先カード → お知らせの内容カード → やることカード → 今週のおすすめカード → 操作バー。
//   N2: 届け先（発信者の役割 / 種類 / グループ選択）
//   N3: 個人宛（DM）の相手選び
//   N4: お知らせの内容（タイトル・本文・添付）/ やること / 今週のおすすめ
//   N5: 必須入力チェック・エラー表示・確認モーダル・発信/完了/初期化・クリア確認 ← いまここ
//
// 役割を切り替えると選べるグループが変わるため、権限外になった選択を落とす（元HTML setRole）。
// 個人宛（DM）に切り替えると「今週のおすすめ」は使えないため、ON を強制 OFF にする（元HTML setMode）。

import { useCallback, useRef, useState } from "react";
import OutboxGroupPicker from "@/components/outbox/OutboxGroupPicker";
import OutboxDmPicker from "@/components/outbox/OutboxDmPicker";
import OutboxContentCard from "@/components/outbox/OutboxContentCard";
import OutboxTaskCard, {
  EMPTY_TASK,
  type TaskDraft,
} from "@/components/outbox/OutboxTaskCard";
import OutboxRecommendCard from "@/components/outbox/OutboxRecommendCard";
import OutboxConfirmModal, {
  type ConfirmOptions,
} from "@/components/outbox/OutboxConfirmModal";
import Toast from "@/components/common/Toast";
import {
  NOW,
  fmtDateTime,
  fmtMD,
  recLabel,
  recUntil,
  ymd,
  type RecWeeks,
} from "@/lib/outboxDate";
import type { OutboxGroups, SenderRole } from "@/types/outbox";
import type { MemberCandidate } from "@/types/profile";
import { HONBU_ROLE_NAME } from "@/lib/constants";
import { createNoticeAction } from "@/app/createNotice/createNoticeAction";
import type { CreateTaskInput } from "@/types/notice";

type OutboxNoticeFormProps = {
  userName: string;
  senderRoles: SenderRole[];
  outboxGroups: OutboxGroups;
  members: MemberCandidate[];
  currentUserId: string;
};

// お知らせの種類（元HTML st.mode）。
type NoticeMode = "group" | "dm";

// エラーを出す項目キー（元HTML の f-xxx の xxx）。
type FieldKey =
  "group" | "rcpt" | "title" | "body" | "ttitle" | "tbody" | "tdue" | "recdate";

// 必須ラベル（元HTML .req）。
function RequiredChip() {
  return (
    <span className="text-red inline-flex h-[20px] items-center rounded-[6px] bg-[#FFF0F1] px-[8px] text-[11.5px] font-bold">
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

// 発信（紙飛行機）アイコン（元HTML I.send）。
function SendIcon() {
  return (
    <svg
      className="h-[18px] w-[18px]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z" />
      <path d="m21.854 2.147-10.94 10.939" />
    </svg>
  );
}

function OutboxNoticeForm({
  userName,
  senderRoles,
  outboxGroups,
  members,
  currentUserId,
}: OutboxNoticeFormProps) {
  // 発信ロール（元HTML st.role）。本部優先の初期値。
  const [roleId, setRoleId] = useState<number | null>(
    () =>
      (
        senderRoles.find((role) => role.name === HONBU_ROLE_NAME) ??
        senderRoles[0]
      )?.id ?? null,
  );
  // お知らせの種類（元HTML st.mode）。
  const [mode, setMode] = useState<NoticeMode>("group");
  // 選択中のグループ id（元HTML st.groupIds）。
  const [groupIds, setGroupIds] = useState<number[]>([]);
  // 選択中の DM 相手 id（元HTML rcpt のキー集合）。
  const [rcptIds, setRcptIds] = useState<string[]>([]);

  // お知らせの内容（元HTML n-title / n-body / st.files）。
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [files, setFiles] = useState<File[]>([]);

  // やること（元HTML st.taskOn / st.task）。
  const [taskOn, setTaskOn] = useState(false);
  const [task, setTask] = useState<TaskDraft>(EMPTY_TASK);

  // 今週のおすすめ（元HTML st.recOn / st.recWeeks / st.recDate）。
  const [recOn, setRecOn] = useState(false);
  const [recWeeks, setRecWeeks] = useState<RecWeeks>(1);
  const [recDate, setRecDate] = useState("");

  // エラー中の項目（元HTML .field.error）。
  const [errors, setErrors] = useState<Set<FieldKey>>(new Set());
  // 確認・案内モーダル（元HTML askConfirm）。open と内容、確定時コールバックを持つ。
  const [confirm, setConfirm] = useState<ConfirmOptions | null>(null);
  const confirmCb = useRef<(() => void) | null>(null);
  // トースト（元HTML showToast）。
  const [toast, setToast] = useState<string | null>(null);
  // 送信中か（二重送信を防ぐ）。
  const [sending, setSending] = useState(false);

  // スクロール先の参照（最初のエラー項目へスクロールするため。元HTML scrollIntoView）。
  const groupRef = useRef<HTMLDivElement>(null);
  const rcptRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const taskRef = useRef<HTMLDivElement>(null);
  const recRef = useRef<HTMLDivElement>(null);

  // 現在の役割で選べるグループ（元HTML groupsFor(st.role)）。
  const groupsFor = (id: number | null) =>
    senderRoles.find((r) => r.id === id)?.name === HONBU_ROLE_NAME
      ? outboxGroups.honbu
      : outboxGroups.savariOrNoRole;
  const selectedRole = senderRoles.find((r) => r.id === roleId);
  const groups = groupsFor(roleId);
  const dmCandidate = members.filter((m) => m.id !== currentUserId);

  // エラー解除（元HTML clearErr）。入力が変わったらその項目のエラーを消す。
  const clearErr = useCallback((key: FieldKey) => {
    setErrors((prev) => {
      if (!prev.has(key)) return prev;
      const next = new Set(prev);
      next.delete(key);
      return next;
    });
  }, []);

  const has = (key: FieldKey) => errors.has(key);

  // 役割切替（元HTML setRole）。権限外になった選択を落とす。
  const handleRoleChange = (next: number) => {
    setRoleId(next);
    const allowed = new Set(groupsFor(next).map((g) => g.id));
    setGroupIds((prev) => prev.filter((id) => allowed.has(id)));
  };

  // お知らせの種類切替（元HTML setMode）。
  // DM にすると「今週のおすすめ」は使えないため、ON を強制 OFF にする。
  const handleModeChange = (next: NoticeMode) => {
    setMode(next);
    clearErr("group");
    clearErr("rcpt");
    if (next === "dm" && recOn) setRecOn(false);
  };

  // グループ・DM 選択（選択が変わったらエラー解除）。
  const handleGroupsChange = (next: number[]) => {
    setGroupIds(next);
    clearErr("group");
  };
  const handleRcptChange = (next: string[]) => {
    setRcptIds(next);
    clearErr("rcpt");
  };

  // お知らせの内容（入力でエラー解除）。
  const handleTitleChange = (v: string) => {
    setTitle(v);
    clearErr("title");
  };
  const handleBodyChange = (v: string) => {
    setBody(v);
    clearErr("body");
  };

  // 添付ファイルの追加・削除（元HTML onFiles / removeFile）。
  const handleAddFiles = (added: File[]) =>
    setFiles((prev) => prev.concat(added));
  const handleRemoveFile = (index: number) =>
    setFiles((prev) => prev.filter((_, i) => i !== index));

  // やること更新（タイトル・内容・期限が入ったら対応エラーを解除）。
  const handleTaskChange = (next: TaskDraft) => {
    if (next.title.trim()) clearErr("ttitle");
    if (next.body.trim()) clearErr("tbody");
    if (next.due) clearErr("tdue");
    setTask(next);
  };

  // おすすめの期間切替（元HTML setWeeks。date 以外に戻したら日付入力は温存のまま）。
  const handleWeeksChange = (weeks: RecWeeks) => {
    setRecWeeks(weeks);
    clearErr("recdate");
  };
  const handleRecDateChange = (date: string) => {
    setRecDate(date);
    clearErr("recdate");
  };

  // 配信サマリー（元HTML renderSummary）。操作バー左の件数表示。
  const summary = (() => {
    if (mode === "dm") {
      return rcptIds.length ? `個人宛・${rcptIds.length}人` : "";
    }
    return groupIds.length ? `${groupIds.length}グループに配信` : "";
  })();

  // 確認・案内モーダルを開く（元HTML askConfirm）。
  const openConfirm = (options: ConfirmOptions, cb?: () => void) => {
    confirmCb.current = cb ?? null;
    setConfirm(options);
  };
  const closeConfirm = () => {
    confirmCb.current = null;
    setConfirm(null);
  };
  const confirmOk = () => {
    const cb = confirmCb.current;
    closeConfirm();
    if (cb) cb();
  };

  // 必須入力チェック（元HTML validateNotice）。エラー項目キーの配列を返す。
  const validate = (): FieldKey[] => {
    const bad: FieldKey[] = [];
    const nextErrors = new Set<FieldKey>();
    const chk = (key: FieldKey, isBad: boolean) => {
      if (isBad) {
        nextErrors.add(key);
        bad.push(key);
      }
    };
    if (mode === "group") chk("group", groupIds.length === 0);
    else chk("rcpt", rcptIds.length === 0);
    chk("title", !title.trim());
    chk("body", !body.trim());
    if (taskOn) {
      chk("ttitle", !task.title.trim());
      chk("tbody", !task.body.trim());
      chk("tdue", !task.due);
    }
    if (mode === "group" && recOn && recWeeks === "date") {
      chk("recdate", !recDate || recDate < ymd(NOW));
    }
    setErrors(nextErrors);
    return bad;
  };

  // エラー項目をカード単位に対応づけてスクロール（元HTML scrollIntoView）。
  const scrollToError = (key: FieldKey) => {
    const target =
      key === "group"
        ? groupRef.current
        : key === "rcpt"
          ? rcptRef.current
          : key === "title" || key === "body"
            ? contentRef.current
            : key === "ttitle" || key === "tbody" || key === "tdue"
              ? taskRef.current
              : recRef.current;
    target?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  // 発信ボタン（元HTML sendNotice）。検証 → 確認モーダル → doSend。
  const handleSend = () => {
    const bad = validate();
    if (bad.length) {
      scrollToError(bad[0]);
      setToast("入力が足りない項目があります");
      return;
    }
    const dm = mode === "dm";
    const gs = groupIds
      .map((id) => groups.find((g) => g.id === id))
      .filter((g): g is NonNullable<typeof g> => Boolean(g));
    const until = recUntil(recWeeks, recDate);

    // 確認モーダルの定義リスト（元HTML rows）。
    const rows: [string, string][] = [
      [
        "発信者",
        selectedRole ? `${userName} (${selectedRole.name})` : userName,
      ],
      [
        "届け先",
        dm
          ? `個人宛（DM）・${rcptIds.length}人`
          : `${gs.map((g) => g.name).join("、")}（${gs.length}グループ）のメンバー全員`,
      ],
      ["タイトル", title.trim()],
    ];
    if (files.length) rows.push(["添付", `${files.length}件`]);
    if (taskOn) {
      rows.push([
        "やること",
        `${task.title.trim()}（期限${fmtDateTime(task.due)}）`,
      ]);
    }
    if (recOn && !dm && until) {
      rows.push(["おすすめ", `${recLabel(recWeeks)}（${fmtMD(until)} まで）`]);
    }

    openConfirm(
      {
        title: "本当に発信しますか？",
        message: "発信すると、届け先の人に通知されます。",
        rows,
        ok: "発信する",
        cancel: "戻る",
      },
      doSend,
    );
  };

  // 発信（createNoticeAction を呼ぶ）。成功したら初期化、失敗したらエラーをトーストで出す。
  const doSend = async () => {
    const formData = new FormData();
    formData.append("mode", mode);
    if (roleId !== null) formData.append("roleId", String(roleId));
    if (mode === "group") {
      groupIds.forEach((id) => formData.append("groupIds", String(id)));
    } else {
      rcptIds.forEach((id) => formData.append("recipientIds", id));
    }
    formData.append("title", title.trim());
    formData.append("body", body.trim());
    if (mode === "group" && recOn) {
      formData.append("recommendWeeks", String(recWeeks));
      if (recWeeks === "date") formData.append("recommendDate", recDate);
    }
    files.forEach((file) => formData.append("attachments", file));
    if (taskOn) {
      const tasks: CreateTaskInput[] = [
        {
          title: task.title.trim(),
          body: task.body.trim() || null,
          dueAt: new Date(task.due).toISOString(),
          formUrl: task.form.trim() || null,
          isRequired: task.required,
        },
      ];
      formData.append("tasks", JSON.stringify(tasks));
    }

    setSending(true);
    try {
      const result = await createNoticeAction(undefined, formData);
      if (result && "error" in result) {
        setToast(result.error);
        return;
      }
      setToast("発信しました");
      resetAll();
      window.scrollTo({ top: 0 });
    } catch {
      setToast("発信に失敗しました");
    } finally {
      setSending(false);
    }
  };

  // すべて初期化（元HTML resetNotice / cancelNotice の確定処理）。
  const resetAll = () => {
    setMode("group");
    setGroupIds([]);
    setRcptIds([]);
    setTitle("");
    setBody("");
    setFiles([]);
    setTaskOn(false);
    setTask(EMPTY_TASK);
    setRecOn(false);
    setRecWeeks(1);
    setRecDate("");
    setErrors(new Set());
  };

  // 内容をクリア（元HTML cancelNotice）。入力があれば確認、無ければトーストのみ。
  const handleClear = () => {
    const dirty =
      title.trim() ||
      body.trim() ||
      groupIds.length ||
      rcptIds.length ||
      files.length ||
      taskOn;
    if (!dirty) {
      setToast("入力されている内容はありません");
      return;
    }
    openConfirm(
      {
        title: "入力した内容をクリアしますか？",
        message: "入力した内容はすべて消えます。",
        ok: "クリアする",
        danger: true,
      },
      resetAll,
    );
  };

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
            {senderRoles[0].name}として発信します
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
            const active = roleId === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => handleRoleChange(r.id)}
                className={`cursor-pointer rounded-[9px] px-[18px] py-[9px] text-[14px] font-bold ${
                  active
                    ? "text-brand bg-white shadow-[0_2px_8px_rgba(191,231,250,0.9)]"
                    : "text-muted hover:text-brand bg-transparent"
                }`}
              >
                {r.name}として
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
          <div ref={groupRef} className="flex flex-col gap-[7px]">
            <div className="text-text flex flex-wrap items-center gap-[8px] text-[14.5px] font-bold">
              配信するグループ
              <RequiredChip />
              <span className="text-muted text-[12.5px] font-medium">
                複数選べます。選んだグループのメンバー全員に届きます
              </span>
            </div>
            <OutboxGroupPicker
              roleName={selectedRole?.name ?? null}
              groups={groups}
              selected={groupIds}
              onChange={handleGroupsChange}
              hasError={has("group")}
            />
            {has("group") && (
              <div className="text-red text-[12.5px] font-bold">
                配信するグループを選んでください
              </div>
            )}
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
            <div ref={rcptRef} className="flex flex-col gap-[7px]">
              <div className="text-text flex items-center gap-[8px] text-[14.5px] font-bold">
                送る相手
                <RequiredChip />
              </div>
              <OutboxDmPicker
                members={dmCandidate}
                selectedIds={rcptIds}
                onChange={handleRcptChange}
                hasError={has("rcpt")}
              />
              {has("rcpt") && (
                <div className="text-red text-[12.5px] font-bold">
                  送る相手を1人以上選んでください
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* お知らせの内容（元: 2枚目の .card-section） */}
      <div ref={contentRef}>
        <OutboxContentCard
          title={title}
          body={body}
          files={files}
          onTitleChange={handleTitleChange}
          onBodyChange={handleBodyChange}
          onAddFiles={handleAddFiles}
          onRemoveFile={handleRemoveFile}
          titleError={has("title")}
          bodyError={has("body")}
        />
      </div>

      {/* やること（元: 3枚目の .card-section） */}
      <div ref={taskRef}>
        <OutboxTaskCard
          enabled={taskOn}
          task={task}
          onToggle={setTaskOn}
          onChange={handleTaskChange}
          titleError={has("ttitle")}
          bodyError={has("tbody")}
          dueError={has("tdue")}
        />
      </div>

      {/* 今週のおすすめ。グループ宛てで、本部・サバリとして発信するときだけ表示する。
       */}
      <div ref={recRef}>
        <OutboxRecommendCard
          isDm={mode === "dm"}
          hasRole={roleId !== null}
          enabled={recOn}
          weeks={recWeeks}
          date={recDate}
          onToggle={setRecOn}
          onWeeksChange={handleWeeksChange}
          onDateChange={handleRecDateChange}
          dateError={has("recdate")}
        />
      </div>

      {/* 操作バー（元: .form-actions.bottom-bar） */}
      <div className="flex flex-wrap items-center justify-end gap-[12px] px-[4px] pt-[4px] pb-[24px]">
        {/* 配信サマリー（元: #summary-line） */}
        <span className="text-muted mr-auto self-center text-[13.5px] font-semibold">
          {summary}
        </span>
        <button
          type="button"
          onClick={handleClear}
          className="border-border text-body-text hover:bg-page h-[46px] rounded-[12px] border bg-white px-[24px] text-[15px] font-bold"
        >
          内容をクリア
        </button>
        <button
          type="button"
          onClick={handleSend}
          disabled={sending}
          className="bg-brand hover:bg-ocean inline-flex h-[46px] items-center gap-[8px] rounded-[12px] px-[28px] text-[15px] font-bold text-white shadow-[0_4px_14px_rgba(22,131,216,0.25)] disabled:opacity-60"
        >
          <SendIcon />
          {sending ? "発信中..." : "発信する"}
        </button>
      </div>

      {/* 確認・案内モーダル（元: #ask-modal） */}
      <OutboxConfirmModal
        open={confirm !== null}
        options={confirm}
        onConfirm={confirmOk}
        onClose={closeConfirm}
      />

      {/* トースト（元: #toast） */}
      <Toast message={toast} onDismiss={() => setToast(null)} />
    </>
  );
}

export default OutboxNoticeForm;
