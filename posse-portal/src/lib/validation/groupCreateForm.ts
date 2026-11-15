// グループ作成フォームの入力チェック（元HTML validate）。
// 返すエラーは画面の上から順（GroupCreateFieldKey の並び）。先頭の項目へスクロールするのに使う。

import type { GroupMemberInput } from "@/types/group";
import type {
  GroupBasicInfo,
  GroupCreateErrors,
  GroupCreateFieldKey,
  GroupNoticeDraft,
} from "@/types/groupCreate";

type GroupCreateFormValues = {
  basic: GroupBasicInfo;
  // 選んだ格納先。存在しないフォルダは null で渡す。
  folderId: number | null;
  members: GroupMemberInput[];
  notice: GroupNoticeDraft;
};

export function validateGroupCreateForm(
  values: GroupCreateFormValues,
  // 今日（YYYY-MM-DD）。アーカイブ日はこの日以降。
  today: string,
): { errors: GroupCreateErrors; firstError: GroupCreateFieldKey | null } {
  const { basic, folderId, members, notice } = values;
  const list: [GroupCreateFieldKey, string][] = [];
  const check = (key: GroupCreateFieldKey, bad: boolean, message: string) => {
    if (bad) list.push([key, message]);
  };

  check("name", !basic.name.trim(), "グループの名前を入力してください");
  check(
    "tag",
    !basic.hashtag.trim(),
    "ハッシュタグに表示する名前を入力してください",
  );
  check("desc", !basic.description.trim(), "グループの説明を入力してください");
  if (!basic.endsOn) {
    check("to", true, "アーカイブへ移動する日を入力してください");
  } else {
    // YYYY-MM-DD 同士なので文字列で比較できる。
    check(
      "to",
      basic.endsOn < today,
      "アーカイブへ移動する日は今日以降にしてください",
    );
  }
  check("folder", folderId === null, "格納先のフォルダを選んでください");
  check("members", members.length === 0, "メンバーを1人以上招待してください");

  if (notice.enabled) {
    check("ntitle", !notice.title.trim(), "タイトルを入力してください");
    check("nbody", !notice.body.trim(), "本文を入力してください");
    if (notice.taskEnabled) {
      check(
        "ttitle",
        !notice.task.title.trim(),
        "やることのタイトルを入力してください",
      );
      check(
        "tbody",
        !notice.task.body.trim(),
        "やることの内容を入力してください",
      );
      check("tdue", !notice.task.dueAt, "提出期限を入力してください");
    }
  }

  return {
    errors: Object.fromEntries(list),
    firstError: list.length ? list[0][0] : null,
  };
}
