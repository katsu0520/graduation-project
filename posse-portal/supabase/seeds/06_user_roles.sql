--
-- role_id: 1 サーバントリーダー(サバリ) / 2 本部
-- user_id は 04_profiles.sql の id に対応。
--   admin01(末尾90) のみ サバリ＋本部 を保持。user01/02/03 は一般（ロールなし）。
--
insert into public.user_roles (user_id, role_id) values
    ('00000000-0000-0000-0000-000000000090'::uuid, 1),
    ('00000000-0000-0000-0000-000000000090'::uuid, 2);
