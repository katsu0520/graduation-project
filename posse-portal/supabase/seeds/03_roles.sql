-- =============================================================
-- Seed: roles
-- id は identity（自動採番）のため明示しない。key で識別。
-- =============================================================
insert into public.roles (key, name) values
    ('servant_leader',       'サーバントリーダー'),
    ('headquarters',         '本部'),
    ('summer_hackathon_2026','夏ハッカソン運営2026')
on conflict (key) do nothing;
