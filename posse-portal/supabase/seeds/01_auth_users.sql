insert into auth.users (
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data
)
select 
id, 'authenticated', 'authenticated', email,
extensions.crypt('password123', extensions.gen_salt('bf')), now(),
'{"provider":"email","providers":["email"]}', '{}'
from (values
    ('00000000-0000-0000-0000-000000000001'::uuid, 'savari01@example.com'),
    ('00000000-0000-0000-0000-000000000002'::uuid, 'savari02@example.com'),
    ('00000000-0000-0000-0000-000000000003'::uuid, 'member01@example.com'),
    ('00000000-0000-0000-0000-000000000004'::uuid, 'member02@example.com'),
    ('00000000-0000-0000-0000-000000000005'::uuid, 'savari03@example.com'),
    ('00000000-0000-0000-0000-000000000006'::uuid, 'savari04@example.com'),
    ('00000000-0000-0000-0000-000000000007'::uuid, 'savari05@example.com'),
    ('00000000-0000-0000-0000-000000000008'::uuid, 'savari06@example.com'),
    ('00000000-0000-0000-0000-000000000009'::uuid, 'member03@example.com'),
    ('00000000-0000-0000-0000-000000000010'::uuid, 'member04@example.com')
) as u(id, email);
