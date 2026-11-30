alter table public.profiles
  add column industries text[] not null default '{}' check (cardinality(industries) <= 5),
  add column profile_confirmed_at timestamptz;

grant usage on schema auth to service_role;
grant select (id, email, email_confirmed_at) on auth.users to service_role;

create function public.confirmed_invitee_id(p_email text)
returns uuid language sql stable security invoker set search_path = '' as $$
  select id from auth.users
  where lower(email) = lower(p_email) and email_confirmed_at is not null
  limit 1;
$$;
revoke execute on function public.confirmed_invitee_id(text) from public, anon, authenticated;
grant execute on function public.confirmed_invitee_id(text) to service_role;
