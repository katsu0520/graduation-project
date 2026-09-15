# 開発環境構築手順

```bash
# pnpm をインストール
npm install -g pnpm

# クローン
git clone <リポジトリURL>
cd graduation-project/posse-portal

# 依存関係をインストール
pnpm install

# 起動
pnpm run dev
```
http://localhost:3000 が開けば完了。

## ルール

- `npm install` / `yarn install` は禁止。必ず `pnpm` を使う
- pnpm コマンドは必ず `posse-portal/` の中で実行する
