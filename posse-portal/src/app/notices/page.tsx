import Link from "next/link";
import PageContainer from "@/components/common/PageContainer";
import { getGroups } from "@/lib/repository/groupRepository";
import { getRoles } from "@/lib/repository/roleRepository";

export default async function NoticePage() {
  const groups = await getGroups();
  const roles = await getRoles();
  return (
    <PageContainer>
      <div>
        <h1>お知らせ一覧</h1>
        <p>全カテゴリのお知らせから検索・フィルタリングができます。</p>
      </div>
      <section>
        <h2>検索条件の指定</h2>
        <form action="/notices">
          <fieldset>
            <legend>種類</legend>
            {groups.map((group) => (
              <label key={group.id}>
                <input type="checkbox" name="groupId" value={group.id} />
                {group.name}
              </label>
            ))}
          </fieldset>

          <fieldset>
            <legend>発信者</legend>
            {roles.map((role) => (
              <label key={role.id}>
                <input type="checkbox" name="RoleId" value={role.id} />
                {role.name}
              </label>
            ))}
          </fieldset>

          <div>
            <label htmlFor="keyword">フリーワード</label>
            <input
              id="keyword"
              type="text"
              name="keyword"
              placeholder="キーワードを入力"
            />
          </div>

          <div>
            <span></span>
          </div>
        </form>
      </section>
      <section>
        <h2>お知らせ検索結果</h2>
      </section>
    </PageContainer>
  );
}
