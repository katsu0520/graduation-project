"use client";

// 広告バナータブの本体（元HTML buildBanner の #banner-root）。
//   N6: 新しいバナーを作るフォーム（OutboxBannerForm）
//   N7: 作成したバナーの一覧・削除（後続）
//
// バナー追加後に一覧を更新するため refreshKey を増やす（N7 の一覧がこれを購読する）。
// トーストはこのタブ内でまとめて出す。

import { useState } from "react";
import OutboxBannerForm from "@/components/outbox/OutboxBannerForm";
import Toast from "@/components/common/Toast";

function OutboxBannerTab() {
  // 一覧の再読込トリガー（N7 で使用）。
  const [, setRefreshKey] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-[22px]">
      {/* 新しいバナーを作る（N6） */}
      <OutboxBannerForm
        onAdded={() => setRefreshKey((k) => k + 1)}
        onToast={setToast}
      />

      {/* 作成したバナー一覧・削除は N7 で追加。 */}

      <Toast message={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

export default OutboxBannerTab;
