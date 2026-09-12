# PR: ホーム画面の詳細モーダルを作成（feature/27）

## 概要
ホーム画面の「お知らせ」「未提出タスク」の各行をクリックすると、
詳細モーダルが開くようにした。HTML版のモーダル（`#notice-modal` / `#task-modal`）と
`showToast()` の挙動を Next.js（React + Tailwind CSS）コンポーネントとして移植・実装した。

## 主な変更点

### モーダルの共通土台
- `components/common/ModalShell.tsx`
  - 詳細モーダルの汎用外枠（ヘッダー / スクロール本文 / フッター）。
  - オーバーレイの背景クリック・✕ボタン・**Escキー**で閉じられる。
  - 本体クリックは伝播を止めて誤クローズを防止。

### お知らせ詳細モーダル
- `components/home/NoticeDetailModal.tsx`
  - タグ・所属先、送信者（ロールバッジ付き）、本文、添付ファイル、添付タスクを表示。
  - 本文中の URL は自動でリンク化。
- `components/home/NoticeList.tsx`
  - 行クリックでモーダルを開き、**開いた時点で既読にする**（HTML版 `openNoticeModal` 相当）。
  - お知らせは新着順にソートして表示。

### タスク詳細モーダル
- `components/home/TaskDetailModal.tsx`
  - タグ・所属先、送信者、本文、添付ファイル、提出期限・必須/任意・提出フォームリンクを表示。
  - 「提出済みにする」ボタンを設置。
- `components/home/TaskList.tsx`
  - 行クリックでモーダルを開く。
  - 「提出済みにする」で該当タスクを一覧から除外し、**トーストを表示**。

### 共通ユーティリティ / コンポーネント
- `components/common/ToastProvider.tsx` … 画面下部トースト（HTML版 `showToast()` 相当、約2.4秒で自動消滅）。`useToast()` フックを提供。
- `components/common/linkify.tsx` … 本文テキスト中の URL を `<a>` に変換。
- `components/common/AttachmentCard.tsx` … 添付ファイルカード（0件のときは非表示）。
- `components/common/Badges.tsx` / `badge.ts` … ロール・タグのバッジ表示と色マッピング。
- `components/common/types.ts` / `components/home/types.ts` … Notice / Task などの型定義を整理。

### その他
- `app/page.tsx` … 確認用の仮データ（お知らせ・タスク）を追加し、`ToastProvider` でラップ。
- `app/layout.tsx` … （関連調整）

## 動作確認
- お知らせ／タスクの行クリックで対応する詳細モーダルが開く。
- モーダルは ✕ボタン・背景クリック・Escキーで閉じる。
- お知らせを開くと既読になる。
- タスクを「提出済みにする」と一覧から消え、トーストが表示される。
- 本文中の URL がリンクとして表示される。

## 補足 / TODO
- 表示データは現状フロント確認用の仮データ。将来的にデータ取得へ差し替え予定。
- モーダル内の「タスク一覧で見る」「提出フォームを開く」等の遷移先は仮リンク。
