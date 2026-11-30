alter table public.profiles
  add column directory_listed boolean not null default false,
  add column hourly_rate integer not null default 0 check (hourly_rate between 0 and 1000000),
  add column portfolio_url text not null default '';

create function public.create_owned_business(p_owner uuid, p_name text, p_industry text)
returns public.businesses language plpgsql security invoker set search_path = '' as $$
declare business public.businesses;
begin
  insert into public.businesses (owner_id, name, industry)
    values (p_owner, p_name, p_industry) returning * into business;
  insert into public.memberships (business_id, user_id, role)
    values (business.id, p_owner, 'owner');
  return business;
end;
$$;
revoke execute on function public.create_owned_business(uuid,text,text) from public, anon, authenticated;
grant execute on function public.create_owned_business(uuid,text,text) to service_role;
