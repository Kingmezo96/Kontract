create index businesses_limit_owner on public.businesses(owner_id);
create index opportunities_limit_business on public.opportunities(business_id);
create index contracts_limit_business on public.contracts((data->>'businessId')) where data ? 'businessId';

create function public.check_business_profile_limit() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('business-owner:' || new.owner_id::text,0));
  if (select count(*) from public.businesses where owner_id=new.owner_id)>=3 then
    raise exception 'You can own up to 3 businesses. Switch to an existing business to continue.';
  end if;
  return new;
end $$;
create trigger business_profile_quota before insert on public.businesses
for each row execute function public.check_business_profile_limit();

create function public.check_business_project_limit() returns trigger
language plpgsql security invoker set search_path='' as $$
declare company uuid; source_id text; used_slots bigint;
begin
  if tg_table_name='contracts' then
    -- Awarding a posted project creates an agreement, not another project.
    if not (new.data ? 'businessId' and new.data ? 'directInvite') then return new; end if;
    company := (new.data->>'businessId')::uuid;
    source_id := new.data #>> '{directInvite,opportunityId}';
    if source_id is not null then
      perform 1 from public.opportunities o where o.id=source_id::uuid and o.business_id=company
        and o.owner_id=new.client_id and o.status='open' and o.title=new.data#>>'{terms,title}'
        and o.scope=new.data#>>'{terms,scope}' and o.budget=(new.data#>>'{terms,budget}')::bigint;
      if not found then raise exception 'The invitation must match an open project in this business.'; end if;
      return new;
    end if;
  else
    company := new.business_id;
  end if;
  perform pg_advisory_xact_lock(hashtextextended('business-projects:' || company::text,0));
  if exists(select 1 from public.contracts where data ? 'businessId' and data->>'businessId'=company::text
    and data->>'status'='active' and data#>>'{milestones,0,state}' in ('funded','submitted','revision','released')) then return new; end if;
  select (select count(*) from public.opportunities where business_id=company) +
    (select count(*) from public.contracts where data ? 'businessId' and data->>'businessId'=company::text
      and data ? 'directInvite' and data#>>'{directInvite,opportunityId}' is null) into used_slots;
  if used_slots>=3 then raise exception 'This business already has 3 or more projects. Start work on an existing project before creating another: accept its agreement and fund the first milestone.'; end if;
  return new;
end $$;
create trigger opportunity_creation_quota before insert on public.opportunities
for each row execute function public.check_business_project_limit();
create trigger direct_project_creation_quota before insert on public.contracts
for each row execute function public.check_business_project_limit();
revoke all on function public.check_business_profile_limit(), public.check_business_project_limit() from public,anon,authenticated;
