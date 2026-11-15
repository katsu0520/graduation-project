"use client";

// グループ作成タブ（元HTML #page-root）。
// 元HTMLと同じ順序で4枚のカードと下部の操作バーを並べ、フォームの入力値をここでまとめて持つ。
//   基本情報／格納先フォルダ／メンバー招待／お知らせ同時送信／操作バー（キャンセル・作成）
// タブを切り替えてもこのコンポーネントはアンマウントされないため、入力値は保たれる。
//
// 作成ボタン（元HTML createGroup）:
//   入力チェック → エラーがあれば赤枠・メッセージを出し、最初の項目へスクロールして通知。
//   エラーが無ければ作成完了モーダルに内容を表示する。
//   ※ サーバーへの保存は未接続（既存の createGroup が色・期間・格納先・画像をまだ受け取らないため）。
// キャンセル（元HTML cancelCreate）: 入力が空なら一覧へ戻る。入力があれば破棄してよいか確認する。
//
// 下書き（元HTML saveDraft / initDraft / restoreDraft / discardDraft）:
//   ・「下書き保存」ボタンで手動保存。ページを離れるとき（タブを閉じる・別ページへ移る・
//     ブラウザを裏に回す）にも自動で保存する。保存先はこのブラウザの localStorage。
//   ・開いたときに下書きがあれば上に案内を出し、「続きから入力する」「破棄する」を選べる。
//   ・案内に答えるまでは、空のまま離れても古い下書きを消さない（元HTML draftResolved）。
//   ・作成完了・破棄して戻るときは下書きを消し、自動保存もしない（元HTML skipSave）。

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import GroupBasicInfoSection, {
  GROUP_COLOR_OPTIONS,
} from "@/components/groupCreate/GroupBasicInfoSection";
import GroupCreateDialog from "@/components/groupCreate/GroupCreateDialog";
import GroupDraftBanner from "@/components/groupCreate/GroupDraftBanner";
import GroupFolderPickerSection from "@/components/groupCreate/GroupFolderPickerSection";
import GroupMemberInviteSection from "@/components/groupCreate/GroupMemberInviteSection";
import GroupNoticeSection from "@/components/groupCreate/GroupNoticeSection";
import {
  btnPrimaryClass,
  btnSecondaryClass,
} from "@/components/groupCreate/formParts";
import { toFolderTree } from "@/lib/folderTree";
import {
  clearGroupDraft,
  draftStamp,
  loadGroupDraft,
  saveGroupDraft,
  type GroupCreateDraft,
} from "@/lib/groupDraftStorage";
import { fmtDateTime } from "@/lib/outboxDate";
import { validateGroupCreateForm } from "@/lib/validation/groupCreateForm";
import type { FolderItem, GroupMemberInput } from "@/types/group";
import type {
  GroupBasicInfo,
  GroupCreateErrors,
  GroupCreateFieldKey,
  GroupNoticeDraft,
  GroupNoticeTask,
} from "@/types/groupCreate";
import type { MemberCandidate } from "@/types/profile";

// 年度末（3/31）。4月以降は翌年の3/31（元HTML fyEnd）。today は YYYY-MM-DD。
function fiscalYearEnd(today: string): string {
  const [year, month] = today.split("-").map(Number);
  return `${month >= 4 ? year + 1 : year}-03-31`;
}

// 入力値の変更 → 消すエラー項目（元HTML の oninput="clearErr(...)"）。
const BASIC_ERROR_KEY: Partial<
  Record<keyof GroupBasicInfo, GroupCreateFieldKey>
> = {
  name: "name",
  hashtag: "tag",
  description: "desc",
  endsOn: "to",
};
const NOTICE_ERROR_KEY: Partial<
  Record<keyof GroupNoticeDraft, GroupCreateFieldKey>
> = {
  title: "ntitle",
  body: "nbody",
};
const TASK_ERROR_KEY: Partial<
  Record<keyof GroupNoticeTask, GroupCreateFieldKey>
> = {
  title: "ttitle",
  body: "tbody",
  dueAt: "tdue",
};

const svgProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

type GroupCreateFormProps = {
  // 今日の日付（YYYY-MM-DD・日本時間）。公開期間の初期値と下限に使う。
  today: string;
  // 格納先に選べるフォルダ（フラットな一覧）。
  folders: FolderItem[];
  // 招待できるメンバーの名簿。
  candidates: MemberCandidate[];
  onToast: (message: string) => void;
  // 「フォルダ管理タブ」へ切り替える。
  onOpenFolderManager: () => void;
  // 作成完了後の「続けて作成する」。フォームを最初の状態に戻す。
  onRestart: () => void;
};

function GroupCreateForm({
  today,
  folders,
  candidates,
  onToast,
  onOpenFolderManager,
  onRestart,
}: GroupCreateFormProps) {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);

  const [basic, setBasic] = useState<GroupBasicInfo>(() => ({
    name: "",
    hashtag: "",
    description: "",
    category: "posse_group",
    imageDataUrl: null,
    endsOn: fiscalYearEnd(today),
  }));

  // 格納先フォルダ（未選択は null）。
  const [folderId, setFolderId] = useState<number | null>(null);
  const folderTree = useMemo(() => toFolderTree(folders), [folders]);
  // フォルダ管理で削除されたフォルダは未選択として扱う。
  const validFolderId =
    folderId !== null && folderTree.byId.has(folderId) ? folderId : null;

  // 招待したメンバー（招待した順。canPost が編集権限）。
  const [members, setMembers] = useState<GroupMemberInput[]>([]);

  // 同時に送るお知らせ（OFF にしても入力値は残す）。
  const [notice, setNotice] = useState<GroupNoticeDraft>({
    enabled: false,
    title: "",
    body: "",
    files: [],
    taskEnabled: false,
    task: { title: "", body: "", dueAt: "", formUrl: "", isRequired: true },
  });

  // 入力チェックのエラー（作成ボタンを押したときに決まり、該当項目を直すと消える）。
  const [errors, setErrors] = useState<GroupCreateErrors>({});
  const clearErrors = (keys: (GroupCreateFieldKey | undefined)[]) =>
    setErrors((prev) => {
      if (!keys.some((k) => k && prev[k])) return prev;
      const next = { ...prev };
      keys.forEach((k) => {
        if (k) delete next[k];
      });
      return next;
    });

  const updateBasic = (patch: Partial<GroupBasicInfo>) => {
    setBasic((prev) => ({ ...prev, ...patch }));
    clearErrors(
      (Object.keys(patch) as (keyof GroupBasicInfo)[]).map(
        (k) => BASIC_ERROR_KEY[k],
      ),
    );
  };
  const updateFolder = (id: number) => {
    setFolderId(id);
    clearErrors(["folder"]);
  };
  const updateMembers = (next: GroupMemberInput[]) => {
    setMembers(next);
    if (next.length > 0) clearErrors(["members"]);
  };
  const updateNotice = (patch: Partial<GroupNoticeDraft>) => {
    setNotice((prev) => ({ ...prev, ...patch }));
    const keys = (Object.keys(patch) as (keyof GroupNoticeDraft)[]).map(
      (k) => NOTICE_ERROR_KEY[k],
    );
    if (patch.task) {
      // やることの欄は、前の値から変わった項目のエラーだけ消す。
      (Object.keys(patch.task) as (keyof GroupNoticeTask)[]).forEach((k) => {
        if (patch.task?.[k] !== notice.task[k]) keys.push(TASK_ERROR_KEY[k]);
      });
    }
    clearErrors(keys);
  };

  // 作成完了モーダルに出す内容（null で非表示）。
  const [doneRows, setDoneRows] = useState<[string, string][] | null>(null);
  // キャンセル時の「破棄しますか？」確認。
  const [confirmCancel, setConfirmCancel] = useState(false);

  // ---------- 下書きの状態 ----------
  // 開いたときに見つかった下書き（案内の表示用。null で非表示）。
  const [savedDraft, setSavedDraft] = useState<GroupCreateDraft | null>(null);
  // 案内に答えた（復元・破棄・手動保存した）か。
  const draftResolvedRef = useRef(false);
  // 作成完了・破棄して戻るときは自動保存しない。
  const skipSaveRef = useRef(false);

  // 何も入力していないか（元HTML draftBlank。色・公開期間・スイッチの状態は数えない）。
  const isBlank = !(
    basic.name.trim() ||
    basic.hashtag.trim() ||
    basic.description.trim() ||
    basic.imageDataUrl ||
    validFolderId !== null ||
    members.length ||
    notice.files.length ||
    notice.title.trim() ||
    notice.body.trim() ||
    notice.task.title.trim() ||
    notice.task.body.trim() ||
    notice.task.formUrl.trim() ||
    notice.task.dueAt
  );

  const handleCreate = () => {
    const result = validateGroupCreateForm(
      { basic, folderId: validFolderId, members, notice },
      today,
    );
    setErrors(result.errors);
    if (result.firstError) {
      rootRef.current
        ?.querySelector(`[data-field="${result.firstError}"]`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      onToast("入力が足りない項目があります");
      return;
    }

    const editCount = members.filter((m) => m.canPost).length;
    const colorLabel =
      GROUP_COLOR_OPTIONS.find((c) => c.category === basic.category)?.label ??
      "";
    const folderPath = validFolderId
      ? (
          folderTree.byId.get(validFolderId)?.trail.map((n) => n.name) ?? []
        ).join(" › ")
      : "";
    const rows: [string, string][] = [
      ["名前", basic.name.trim()],
      ["タグ", `#${basic.hashtag.trim()}（${colorLabel}）`],
      ["画像", basic.imageDataUrl ? "設定あり" : "なし"],
      [
        "公開期間",
        `作成時点〜${basic.endsOn.replaceAll("-", "/")}（この日にアーカイブへ移動）`,
      ],
      ["格納先", folderPath],
      ["メンバー", `${members.length}人（編集権限 ${editCount}人）`],
    ];
    if (notice.enabled) {
      rows.push([
        "お知らせ",
        notice.title.trim() +
          (notice.taskEnabled
            ? `（やること：${notice.task.title.trim()}／期限${fmtDateTime(notice.task.dueAt)}）`
            : ""),
      ]);
    }
    setDoneRows(rows);
    skipSaveRef.current = true;
    clearGroupDraft();
  };

  // ---------- 下書き ----------
  const collectDraft = (): Omit<GroupCreateDraft, "savedAt"> => ({
    name: basic.name,
    hashtag: basic.hashtag,
    description: basic.description,
    category: basic.category,
    imageDataUrl: basic.imageDataUrl,
    endsOn: basic.endsOn,
    folderId: validFolderId,
    members,
    noticeEnabled: notice.enabled,
    noticeTitle: notice.title,
    noticeBody: notice.body,
    fileNames: notice.files.map((f) => f.name),
    taskEnabled: notice.taskEnabled,
    taskTitle: notice.task.title,
    taskBody: notice.task.body,
    taskDueAt: notice.task.dueAt,
    taskFormUrl: notice.task.formUrl,
    taskIsRequired: notice.task.isRequired,
  });

  // 下書きを保存する（元HTML saveDraft）。manual は「下書き保存」ボタンから呼んだとき。
  const saveDraft = (manual: boolean) => {
    if (isBlank) {
      if (manual) onToast("保存する内容がまだありません");
      else if (draftResolvedRef.current) clearGroupDraft();
      return;
    }
    const draft: GroupCreateDraft = {
      ...collectDraft(),
      savedAt: new Date().toISOString(),
    };
    let ok = saveGroupDraft(draft);
    let imageDropped = false;
    if (!ok && draft.imageDataUrl) {
      // 画像が大きすぎて入らないときは、画像を外して保存し直す。
      ok = saveGroupDraft({ ...draft, imageDataUrl: null });
      imageDropped = ok;
    }
    if (!manual) return;
    if (!ok) {
      onToast("下書きを保存できませんでした");
      return;
    }
    setSavedDraft(null);
    draftResolvedRef.current = true;
    onToast(
      imageDropped
        ? "画像は大きすぎるため、画像以外を下書き保存しました"
        : `下書きを保存しました（${draftStamp(draft.savedAt)}・このブラウザに保存）`,
    );
  };

  // 自動保存では常に最新の入力を保存するため、毎回の描画後に差し替える。
  const autoSaveRef = useRef<() => void>(() => {});
  useEffect(() => {
    autoSaveRef.current = () => {
      if (!skipSaveRef.current) saveDraft(false);
    };
  });

  // 開いたときに下書きを探す。ページを離れるときは自動で保存する。
  useEffect(() => {
    // localStorage はブラウザでしか読めないため、表示後に読み込む。
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSavedDraft(loadGroupDraft());
    const onPageHide = () => autoSaveRef.current();
    const onVisibility = () => {
      if (document.visibilityState === "hidden") autoSaveRef.current();
    };
    window.addEventListener("pagehide", onPageHide);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pagehide", onPageHide);
      document.removeEventListener("visibilitychange", onVisibility);
      // アプリ内のリンクで別ページへ移ったときは pagehide が起きないため、ここで保存する。
      autoSaveRef.current();
    };
  }, []);

  // 下書きを読み込む（元HTML restoreDraft）。
  const restoreDraft = () => {
    const d = loadGroupDraft();
    if (!d) return;
    setBasic({
      name: d.name,
      hashtag: d.hashtag,
      description: d.description,
      category: GROUP_COLOR_OPTIONS.some((c) => c.category === d.category)
        ? d.category
        : basic.category,
      imageDataUrl: d.imageDataUrl ?? null,
      endsOn: d.endsOn || basic.endsOn,
    });
    // フォルダ管理で消えたフォルダ・名簿にいない人は外す。
    setFolderId(
      d.folderId !== null && folderTree.byId.has(d.folderId)
        ? d.folderId
        : null,
    );
    const candidateIds = new Set(candidates.map((c) => c.id));
    setMembers((d.members ?? []).filter((m) => candidateIds.has(m.userId)));
    setNotice({
      enabled: Boolean(d.noticeEnabled),
      title: d.noticeTitle ?? "",
      body: d.noticeBody ?? "",
      files: [],
      taskEnabled: Boolean(d.taskEnabled),
      task: {
        title: d.taskTitle ?? "",
        body: d.taskBody ?? "",
        dueAt: d.taskDueAt ?? "",
        formUrl: d.taskFormUrl ?? "",
        isRequired: d.taskIsRequired !== false,
      },
    });
    setErrors({});
    draftResolvedRef.current = true;
    setSavedDraft(null);
    onToast(
      d.fileNames?.length
        ? "下書きを読み込みました（添付ファイルは保存できないため、選び直してください）"
        : "下書きを読み込みました",
    );
  };

  // 下書きを破棄する（元HTML discardDraft）。
  const discardDraft = () => {
    clearGroupDraft();
    draftResolvedRef.current = true;
    setSavedDraft(null);
    onToast("下書きを破棄しました");
  };

  const goToGroupList = () => router.push("/group");
  // 入力を破棄して一覧へ戻る（下書きも消し、自動保存もしない）。
  const discardAndLeave = () => {
    skipSaveRef.current = true;
    clearGroupDraft();
    goToGroupList();
  };
  const handleCancel = () => {
    if (isBlank) discardAndLeave();
    else setConfirmCancel(true);
  };

  return (
    <div ref={rootRef} className="contents">
      {savedDraft && (
        <GroupDraftBanner
          savedAt={savedDraft.savedAt}
          name={savedDraft.name}
          onRestore={restoreDraft}
          onDiscard={discardDraft}
        />
      )}
      <GroupBasicInfoSection
        value={basic}
        onChange={updateBasic}
        minEndsOn={today}
        errors={errors}
        onToast={onToast}
      />

      <GroupFolderPickerSection
        tree={folderTree}
        folderId={validFolderId}
        onChange={updateFolder}
        onOpenFolderManager={onOpenFolderManager}
        error={errors.folder}
      />

      <GroupMemberInviteSection
        candidates={candidates}
        members={members}
        onChange={updateMembers}
        onToast={onToast}
        error={errors.members}
      />

      <GroupNoticeSection
        value={notice}
        onChange={updateNotice}
        errors={errors}
      />

      {/* 元: .form-actions.bottom-bar { flex / items-center / justify-end / gap:12px / wrap / padding:4px 4px 24px }
             .summary-line { margin-right:auto / self-center / 13.5px / #718096 / 600 } */}
      <div className="flex flex-wrap items-center justify-end gap-[12px] px-[4px] pt-[4px] pb-[24px]">
        <span className="mr-auto self-center text-[13.5px] font-semibold text-[#718096]">
          {members.length ? `招待 ${members.length} 人` : ""}
        </span>
        <button
          type="button"
          onClick={() => saveDraft(true)}
          className={btnSecondaryClass}
        >
          下書き保存
        </button>
        <button
          type="button"
          onClick={handleCancel}
          className={btnSecondaryClass}
        >
          キャンセル
        </button>
        <button
          type="button"
          onClick={handleCreate}
          className={btnPrimaryClass()}
        >
          <svg {...svgProps} strokeWidth={2.4} className="size-[18px]">
            <path d="M5 12h14" />
            <path d="M12 5v14" />
          </svg>
          グループを作成する
        </button>
      </div>

      {/* 作成完了（元HTML #done-modal）。背景クリックでは閉じない。 */}
      <GroupCreateDialog
        open={doneRows !== null}
        title="グループを作成しました"
        icon={
          <svg
            {...svgProps}
            strokeWidth={2}
            className="size-[26px] shrink-0 text-[#36A878]"
          >
            <path d="M21.801 10A10 10 0 1 1 17 3.335" />
            <path d="m9 11 3 3L22 4" />
          </svg>
        }
        actions={
          <>
            <button
              type="button"
              onClick={() => {
                window.scrollTo({ top: 0 });
                onRestart();
              }}
              className={btnSecondaryClass}
            >
              続けて作成する
            </button>
            <button
              type="button"
              onClick={goToGroupList}
              className={btnPrimaryClass()}
            >
              グループ一覧へ
            </button>
          </>
        }
      >
        {/* 元: .done-dl { grid / 96px 1fr / gap:8px 12px / 14px }
               dt { #718096 / 700 }  dd { #17324D / 600 / word-break:break-word } */}
        <dl className="grid grid-cols-[96px_1fr] gap-x-[12px] gap-y-[8px] text-[14px]">
          {doneRows?.map(([label, text]) => (
            <div key={label} className="contents">
              <dt className="font-bold text-[#718096]">{label}</dt>
              <dd className="font-semibold break-words text-[#17324D]">
                {text}
              </dd>
            </div>
          ))}
        </dl>
      </GroupCreateDialog>

      {/* キャンセルの確認（元HTML #ask-modal）。背景クリック・Esc で閉じる。 */}
      <GroupCreateDialog
        open={confirmCancel}
        title="入力した内容を破棄しますか？"
        onClose={() => setConfirmCancel(false)}
        actions={
          <>
            <button
              type="button"
              onClick={() => setConfirmCancel(false)}
              className={btnSecondaryClass}
            >
              やめる
            </button>
            <button
              type="button"
              onClick={discardAndLeave}
              className={btnPrimaryClass(true)}
            >
              破棄して戻る
            </button>
          </>
        }
      >
        {/* 元: #ask-msg { 14.5px / line-height:1.8 / #334155 / white-space:pre-line } */}
        <p className="text-[14.5px] leading-[1.8] whitespace-pre-line text-[#334155]">
          {
            "一覧に戻ると、入力した内容は破棄されます。\n残したいときは、「やめる」を押してから「下書き保存」を押してください。"
          }
        </p>
      </GroupCreateDialog>
    </div>
  );
}

export default GroupCreateForm;
