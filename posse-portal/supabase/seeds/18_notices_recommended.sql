--
-- 「今週のおすすめ」の掲載期限（notices.recommended_until）。null はおすすめに載せない。
-- db reset のたびに掲載中になるよう、日時は now() を基準にする。
-- 対象は本部・サバリとして投稿したお知らせ（role_id が null でないもの）。
--
-- 1 加藤（user01）で確認できるようにしている:
--   掲載中（6件・カルーセル表示）: 1, 17, 3 は 2週間 / 8, 14, 21 は 1週間
--   期限切れ（表示されない）    : 18
--   未所属グループ（表示されない）: 9（POSSE② のユーザーには表示される）
--
update public.notices set recommended_until = now() + interval '14 days' where id in (1, 17, 3);
update public.notices set recommended_until = now() + interval '7 days' where id in (8, 14, 21, 9);
update public.notices set recommended_until = now() - interval '1 day' where id = 18;
