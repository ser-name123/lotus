-- ============================================================================
-- Register an existing Supabase Auth user as a Lotus Veda Admin
-- Step 1: In Supabase Dashboard -> Authentication -> Users -> "Add user"
--         Create your admin email & password (check "Auto Confirm User").
-- Step 2: Replace the email below and run this query in SQL Editor.
-- ============================================================================

insert into public.admin_users (user_id, email, role)
select id, email, 'admin'
from auth.users
where email = 'chetan@lotusveda.in'
on conflict (email) do update
  set user_id = excluded.user_id,
      role = excluded.role;
