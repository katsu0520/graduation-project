// ユーザー一覧テーブル（元HTML の .results-header / .results-table / table）。
// 名前・読み仮名・所属POSSE・期生・フェーズ・ロール・メール・操作ボタンを表示する。
// 件数表示・0件表示・長い文字の省略（table-layout:fixed + ellipsis）に対応。
// 操作メニュー（U7）・ロール変更（U8）は後続 Issue で接続する。

import type { ReactNode } from "react";
import type { ManagedUser, UserRole } from "@/types/userManagement";

type UserListTableProps = {
  // 表示するユーザー（検索・並べ替え・ページ送りは親側で行う想定）。
  users: ManagedUser[];
  // 絞り込み後の総件数（見出しの「全 N 人」）。
  totalCount: number;
};

const ROLE_LABEL: Record<UserRole, string> = {
  hq: "本部",
  sabari: "サバリ",
};

// 元: .rb.role-honbu / .rb.role-sabari
const ROLE_CLASS: Record<UserRole, string> = {
  hq: "border-[#D6E0EA] bg-[#EEF3F8] text-[#4F6A85]",
  sabari: "border-[#DCE5EE] bg-white text-[#6C8097]",
};

// 元: thead th（最初の列は左 28px、最後の列は左右 8px）
const thClass =
  "bg-mist border-border text-muted overflow-hidden border-b px-[16px] py-[12px] text-left text-[13px] font-bold text-ellipsis whitespace-nowrap first:pl-[28px] last:overflow-visible last:px-[8px] last:text-clip";
// 元: tbody td（高さ 58px / 最後の行は下線なし / 最後の列は左右 8px）
const tdClass =
  "border-border h-[58px] overflow-hidden border-b px-[16px] text-[14.5px] text-ellipsis whitespace-nowrap first:pl-[28px] group-last/row:border-b-0 last:overflow-visible last:px-[8px] last:text-clip";

// 値が無いときの「－」（元: .dash）。
function Dash() {
  return <span className="text-disabled">－</span>;
}

function orDash(value: string | null): ReactNode {
  return value === null ? <Dash /> : value;
}

function RoleCell({ roles }: { roles: UserRole[] }) {
  return (
    // 元: .role-cell（flex / gap:6px / nowrap / min-height:24px）
    <div className="flex min-h-[24px] items-center gap-[6px]">
      {roles.length === 0 ? (
        // 元: .rb.role-member
        <span className="inline-flex items-center text-[13px] font-medium whitespace-nowrap text-[#8A9BB0]">
          メンバー
        </span>
      ) : (
        roles.map((role) => (
          <span
            key={role}
            className={`inline-flex h-[22px] items-center rounded-[6px] border px-[9px] text-[12px] font-semibold whitespace-nowrap ${ROLE_CLASS[role]}`}
          >
            {ROLE_LABEL[role]}
          </span>
        ))
      )}
    </div>
  );
}

function UserListTable({ users, totalCount }: UserListTableProps) {
  return (
    <>
      {/* 元: .results-header ( flex / align:baseline / gap:8px ) */}
      <div className="flex items-baseline gap-[8px]">
        <span className="text-[17px] font-bold">ユーザー</span>
        <span className="text-muted text-[14px]">全 {totalCount} 人</span>
      </div>

      {/* 元: .results-table ( border / radius:12 / overflow:auto ) */}
      <div className="border-border w-full overflow-auto rounded-[12px] border">
        <table className="w-full min-w-[960px] table-fixed border-collapse">
          <colgroup>
            <col style={{ width: "12%" }} />
            <col style={{ width: "14%" }} />
            <col style={{ width: "13%" }} />
            <col style={{ width: "9%" }} />
            <col style={{ width: "14%" }} />
            <col style={{ width: "13%" }} />
            <col style={{ width: "25%" }} />
            <col style={{ width: "64px" }} />
          </colgroup>
          <thead>
            <tr>
              <th className={thClass}>名前</th>
              <th className={thClass}>読み仮名</th>
              <th className={thClass}>所属POSSE</th>
              <th className={thClass}>期生</th>
              <th className={thClass}>現在のフェーズ</th>
              <th className={thClass}>ロール</th>
              <th className={thClass}>メールアドレス</th>
              <th className={thClass}>
                <span className="sr-only">操作</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="text-muted p-[28px] text-center text-[14.5px]"
                >
                  該当するユーザーはいません
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user.id} className="group/row hover:bg-[#fafcff]">
                  <td
                    className={`${tdClass} text-text font-bold`}
                    title={user.name}
                  >
                    {user.name}
                  </td>
                  <td
                    className={`${tdClass} text-muted text-[13.5px]`}
                    title={user.kana}
                  >
                    {user.kana}
                  </td>
                  <td className={tdClass}>{orDash(user.posse)}</td>
                  <td className={tdClass} title={user.term ?? undefined}>
                    {orDash(user.term)}
                  </td>
                  <td className={tdClass} title={user.phase ?? undefined}>
                    {orDash(user.phase)}
                  </td>
                  <td className={tdClass}>
                    <RoleCell roles={user.roles} />
                  </td>
                  <td
                    className={`${tdClass} text-muted text-[13.5px]`}
                    title={user.email}
                  >
                    {user.email}
                  </td>
                  <td className={tdClass}>
                    {/* 元: .row-btn（32px 角 / radius:8）。メニューの開閉は U7 で接続。 */}
                    <button
                      type="button"
                      aria-label={`${user.name}の操作`}
                      className="text-muted hover:bg-mist hover:text-text inline-flex size-[32px] cursor-pointer items-center justify-center rounded-[8px] border-0 bg-transparent"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden="true"
                        className="size-[18px]"
                      >
                        <circle cx="12" cy="5" r="1.6" />
                        <circle cx="12" cy="12" r="1.6" />
                        <circle cx="12" cy="19" r="1.6" />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default UserListTable;
