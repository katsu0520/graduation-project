--
-- 「今週のおすすめ」の掲載期限（notices.recommended_until）。null はおすすめに載せない。
-- db reset のたびに掲載中になるよう、日時は now() を基準にする。
-- 対象は本部・サバリとして投稿したお知らせ（role_id が null でないもの）。
-- おすすめは閲覧者の所属グループで絞り込まれるため、各POSSE別のお知らせは
-- 所属している人にだけ表示される（①=user01, ②=user02, ③=user03）。
--
-- 掲載するお知らせ:
--   14 POSSEフェス動画制作｜ご協力のお願い（group8 フェス・全員）
--   65 🎉 POSSEフェス2026｜当日の詳細案内 🎉（group8 フェス・全員）
--   55/56/57 冬のDX｜参加可否の回答をお願いします（①=55, ②=56, ③=57）
--   41/43/45 かださぽリマインド｜SQL, Docker（7.5①=41, 7.5②=43, 7.5③=45）
--
-- まず全お知らせの掲載をクリアしてから、対象のみ掲載中にする。
update public.notices set recommended_until = null;
update public.notices set recommended_until = now() + interval '14 days'
where id in (14, 65, 55, 56, 57, 41, 43, 45);
