-- =====================================================================
-- 25 — Make the owner's account an admin of /admin.
-- The account is matched by a SHA-256 hash of its email so the address
-- itself never appears in this public repository. Safe to re-run.
-- =====================================================================
do $$
declare n int;
begin
  insert into public.app_admins (user_id)
  select id from auth.users
   where encode(sha256(convert_to(lower(trim(email)), 'UTF8')), 'hex')
         = '59a18ef74bee3aa1d643470506305399ba0fa23cee6a9fbeb345566ee495a5d4'
  on conflict (user_id) do nothing;
  select count(*) into n from public.app_admins;
  raise notice 'owner_admin: % admin account(s) on the list', n;
end $$;
