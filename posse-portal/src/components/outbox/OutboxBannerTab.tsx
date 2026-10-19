"use client";

// 広告バナータブの本体（元HTML buildBanner の #banner-root）。
//   N6: 新しいバナーを作るフォーム（OutboxBannerForm）
//   N7: 作成したバナーの一覧・削除（後続）
//
// バナー追加後に一覧を更新するため refreshKey を増やす（N7 の一覧がこれを購読する）。
// トーストはこのタブ内でまとめて出す。

import { useState } from "react";
import OutboxBannerForm from "@/components/outbox/OutboxBannerForm";
import OutboxBannerList from "@/components/outbox/OutboxBannerList";
import Toast from "@/components/common/Toast";
import { getBanners, type BannerRecord } from "@/lib/outboxStorage";
import type { OutboxGroups, SenderRole } from "@/types/outbox";

type OutboxBannerTabProps = {
  senderRoles: SenderRole[];
  outboxGroups: OutboxGroups;
};

function OutboxBannerTab({ senderRoles, outboxGroups }: OutboxBannerTabProps) {
  // バナー一覧（localStorage が真実のソース）。初回はクライアントで遅延読込。
  const [banners, setBanners] = useState<BannerRecord[]>(() =>
    typeof window === "undefined" ? [] : getBanners(),
  );
  // 一覧の再読込トリガー（N7 で使用）。
  const [, setRefreshKey] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  // 追加・削除のあとに localStorage から読み直す（イベント起点なので副作用は effect 不要）。
  const reload = () => setBanners(getBanners());

  return (
    <div className="flex flex-col gap-[22px]">
      {/* 新しいバナーを作る（N6）。追加できたら一覧を読み直す。 */}
      <OutboxBannerForm
        senderRoles={senderRoles}
        outboxGroups={outboxGroups}
        onAdded={reload}
        onToast={setToast}
      />

      {/* 作成したバナー一覧・削除（N7）。削除後の一覧を受け取る。 */}
      <OutboxBannerList
        banners={banners}
        groups={outboxGroups.honbu}
        onChange={setBanners}
        onToast={setToast}
      />

      <Toast message={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

export default OutboxBannerTab;
