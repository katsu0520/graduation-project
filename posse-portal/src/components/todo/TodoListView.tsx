"use client";

// やること一覧画面の全体レイアウト（issue1「全体レイアウト」）。
// 元HTML の .scroll-area 配下: page-hero → 白いボックス(card-section over-hero)、を再現する。
//
// この issue で作るのは枠組み（タイトル・説明・ヒーロー背景・白ボックス・余白）まで。
//   issue2: テーブル表示（グループ/タスク名/ステータス/提出期限・バッジ・行の色分け）
//   issue3: タブ切り替え・件数表示（未提出/すべて・見出し・件数・0件）
//   issue4: 詳細モーダル・操作（行クリック・提出済み操作・お知らせ遷移・トースト）
// のため、ボックスの中身は後続 issue で差し込むプレースホルダにしてある。
//
// 余白・角丸・影・配色は元HTML の値をそのまま使う（globals.css のカラートークン / shadow-sky）。
// ヘッダー・サイドバーは app/layout.tsx が全ルート共通で付与するため、ここでは本体のみ。

import PageHero from "@/components/common/PageHero";

function TodoListView() {
  return (
    // 元: .scroll-area ( flex-col / gap:22px / padding:22px 32px 40px / min-w:0 / overflow-x:hidden )
    <div className="flex min-w-0 flex-col gap-[22px] overflow-x-hidden px-[32px] pt-[22px] pb-[40px]">
      {/* ページ上部ヒーロー（タイトル＋説明＋マスク背景） */}
      <PageHero
        title="やること一覧"
        description="未提出のタスクと、これまでのタスクをまとめて確認できます。"
      />

      {/* 白いボックス（元: .card-section.over-hero）
          over-hero: ヒーロー背景の上に重なるため relative / z-1 / 半透明白 + blur。
          中身（タブ・結果ヘッダー・テーブル・ページネーション）は issue2〜4 で実装する。 */}
      <section className="border-border relative z-[1] flex min-w-0 flex-col gap-[16px] overflow-hidden rounded-[16px] border bg-white/90 p-[22px] shadow-[0_6px_22px_rgba(191,231,250,0.9)] backdrop-blur-[8px]">
        <p className="text-muted text-[14px]">
          （やること一覧は今後ここに表示されます）
        </p>
      </section>
    </div>
  );
}

export default TodoListView;
