--
-- notice_id は 10_notices.sql。お知らせの添付ファイル（メタデータ）。
-- 実ファイルは Storage バケット 'notice-attachments' の下記 path にアップロードが必要。
--   notice 15 = POSSEフェス2026｜当日の集合・タイムテーブル に possefest.png を添付。
--   元ファイル: public/possefest.png（Storageへは別途アップロード）。
--
insert into public.notice_attachments (notice_id, path, file_name, mime_type) values
    (15, 'notices/posse-fes/possefest.png', 'possefest.png', 'image/png');

select setval(pg_get_serial_sequence('public.notice_attachments', 'id'), (select max(id) from public.notice_attachments));
