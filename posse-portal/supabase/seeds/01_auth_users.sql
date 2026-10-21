-- 検証用ユーザー 4人:
--   user01 (末尾01) 熱中POSSE① 6.0期 一般
--   user02 (末尾02) 熱中POSSE② 6.0期 一般
--   user03 (末尾03) 熱中POSSE③ 6.0期 一般
--   admin01(末尾90) サバリ＆本部（別名）
insert into auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    confirmation_token,
    recovery_token,
    email_change_token_new,
    email_change,
    created_at,
    updated_at
)
select
'00000000-0000-0000-0000-000000000000', id, 'authenticated', 'authenticated', email,
extensions.crypt('password123', extensions.gen_salt('bf')), now(),
'{"provider":"email","providers":["email"]}', '{}','','','','',now(),now()
from (values
    ('00000000-0000-0000-0000-000000000001'::uuid, 'user01@example.com'),
    ('00000000-0000-0000-0000-000000000002'::uuid, 'user02@example.com'),
    ('00000000-0000-0000-0000-000000000003'::uuid, 'user03@example.com'),
    ('00000000-0000-0000-0000-000000000090'::uuid, 'admin01@example.com')
) as u(id, email);

insert into auth.identities (
    id,
    user_id,
    provider_id,
    provider,
    identity_data,
    last_sign_in_at,
    created_at,
    updated_at
)
select
gen_random_uuid(), id, id::text, 'email',
jsonb_build_object('sub', id::text, 'email', email, 'email_verified', true),
now(), now(), now()
from auth.users
where email in ('user01@example.com', 'user02@example.com', 'user03@example.com', 'admin01@example.com');
