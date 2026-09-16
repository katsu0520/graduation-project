-- =============================================================
-- Seed: user_roles
-- profiles と roles の多対多。role は key で解決する。
-- role なしのユーザー (1, 5, 8) は作成しない。
--
--   user2 -> サーバントリーダー
--   user3 -> 本部 / 夏ハッカソン運営2026
--   user4 -> 本部
--   user6 -> サーバントリーダー
--   user7 -> 夏ハッカソン運営2026
-- =============================================================
insert into public.user_roles (user_id, role_id)
select p.id, r.id
from (values
    ('00000000-0000-0000-0000-000000000002'::uuid, 'servant_leader'),
    ('00000000-0000-0000-0000-000000000003'::uuid, 'headquarters'),
    ('00000000-0000-0000-0000-000000000003'::uuid, 'summer_hackathon_2026'),
    ('00000000-0000-0000-0000-000000000004'::uuid, 'headquarters'),
    ('00000000-0000-0000-0000-000000000006'::uuid, 'servant_leader'),
    ('00000000-0000-0000-0000-000000000007'::uuid, 'summer_hackathon_2026')
) as v(user_id, role_key)
join public.profiles p on p.id = v.user_id
join public.roles r on r.key = v.role_key
on conflict (user_id, role_id) do nothing;
