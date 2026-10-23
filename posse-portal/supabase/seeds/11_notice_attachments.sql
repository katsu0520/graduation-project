--
-- notice_id は 10_notices.sql。お知らせの添付ファイル（メタデータのみ）。
-- 実ファイルは Storage バケット 'notice-attachments' の下記 path に別途アップロードが必要。
--   notice 65 = 🎉 POSSEフェス2026｜当日の詳細案内 🎉 に possefest.png を添付（当日連絡の画像）。
--   元ファイル: public/possefest.png
--   バケット内パス: notices/posse-fes/possefest.png（この行の path と一致させること）
--   ※このseedはDB行を作るだけ。ファイル本体は Supabase Studio もしくは
--     Storage API（service_role）で同じ path にアップロードしてください。
--
insert into public.notice_attachments (notice_id, path, file_name, mime_type) values
    (65, 'notices/posse-fes/possefest.png', 'possefest.png', 'image/png');

select setval(pg_get_serial_sequence('public.notice_attachments', 'id'), (select max(id) from public.notice_attachments));
