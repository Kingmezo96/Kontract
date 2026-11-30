alter table public.businesses add column website text, add column team_size text;
create function public.create_business_profile(p_actor uuid,p_name text,p_industry text,p_website text,p_team text)
returns public.businesses language plpgsql security invoker set search_path='' as $$
declare profile public.businesses;
begin
  profile := public.create_owned_business(p_actor,p_name,p_industry);
  update public.businesses set website=p_website,team_size=p_team where id=profile.id returning * into profile;
  return profile;
end $$;
revoke execute on function public.create_business_profile(uuid,text,text,text,text) from public,anon,authenticated;
grant execute on function public.create_business_profile(uuid,text,text,text,text) to service_role;
alter table public.financing add column used_kobo bigint not null default 0
  check (used_kobo >= 0 and used_kobo <= amount);

update public.contracts c
set data = c.data || jsonb_build_object('businessId',o.business_id)
from public.opportunities o
where o.contract_id=c.id and c.client_id=o.owner_id and not (c.data ? 'businessId');

create table public.business_test_wallets (
  business_id uuid primary key references public.businesses(id) on delete cascade,
  available_kobo bigint not null default 0 check (available_kobo between 0 and 10000000000)
);
alter table public.business_test_wallets enable row level security;
revoke all on public.business_test_wallets from public, anon, authenticated;
grant select, insert, update on public.business_test_wallets to service_role;

create function public.business_test_balance(p_actor uuid,p_business uuid,p_contract uuid default null)
returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare credit bigint; credit_id uuid;
begin
  if not exists(select 1 from public.businesses where id=p_business and owner_id=p_actor) then
    raise exception 'Choose a business you own.';
  end if;
  select id, amount-used_kobo into credit_id,credit
    from public.financing
    where owner_id=p_actor and business_id=p_business and status='approved'
      and (data->>'contractId' is null or data->>'contractId'=p_contract::text)
    order by amount-used_kobo desc,id limit 1;
  return jsonb_build_object('wallet',coalesce((select available_kobo from public.business_test_wallets where business_id=p_business),0),'credit',coalesce(credit,0),'creditId',credit_id);
end $$;

create function public.add_business_test_funds(p_actor uuid,p_business uuid,p_amount bigint)
returns jsonb language plpgsql security invoker set search_path='' as $$
begin
  if p_amount is null or p_amount<100 or p_amount>10000000000 then raise exception 'Enter a valid test top-up amount.'; end if;
  perform public.business_test_balance(p_actor,p_business);
  insert into public.business_test_wallets (business_id,available_kobo) values (p_business,p_amount)
    on conflict(business_id) do update set available_kobo=public.business_test_wallets.available_kobo+excluded.available_kobo;
  return public.business_test_balance(p_actor,p_business);
end $$;

create function public.fund_test_milestone(p_actor uuid,p_contract uuid,p_revision integer,p_milestone text,p_method text,p_finance uuid,p_next jsonb)
returns boolean language plpgsql security invoker set search_path='' as $$
declare c public.contracts; business uuid; amount_kobo bigint; state text;
begin
  select * into c from public.contracts where id=p_contract and client_id=p_actor for update;
  if not found then raise exception 'Only the client can fund this contract.'; end if;
  if c.revision<>p_revision then return false; end if;
  select (m->>'amount')::bigint,m->>'state' into amount_kobo,state
    from jsonb_array_elements(c.data->'milestones') m where m->>'id'=p_milestone;
  if state is distinct from 'unfunded' or amount_kobo is null or amount_kobo<0 then raise exception 'Milestone is not available to fund.'; end if;
  business := (c.data->>'businessId')::uuid;
  if business is not null then
    perform public.business_test_balance(p_actor,business,p_contract);
    if p_method='wallet' then
      update public.business_test_wallets set available_kobo=available_kobo-amount_kobo
        where business_id=business and available_kobo>=amount_kobo;
      if not found then raise exception 'Insufficient business test wallet balance.'; end if;
    elsif p_method='pay_later' then
      update public.financing set used_kobo=used_kobo+amount_kobo
        where id=p_finance and owner_id=p_actor and business_id=business and status='approved'
          and (data->>'contractId' is null or data->>'contractId'=p_contract::text)
          and amount-used_kobo>=amount_kobo;
      if not found then raise exception 'Insufficient approved credit for this business.'; end if;
    else raise exception 'Use the business test wallet or approved credit.'; end if;
  end if;
  if not public.save_contract(p_contract,p_actor,p_revision,p_next) then
    raise exception 'The agreement changed. Refresh and try again.';
  end if;
  return true;
end $$;
revoke execute on function public.business_test_balance(uuid,uuid,uuid), public.add_business_test_funds(uuid,uuid,bigint), public.fund_test_milestone(uuid,uuid,integer,text,text,uuid,jsonb) from public,anon,authenticated;
grant execute on function public.business_test_balance(uuid,uuid,uuid), public.add_business_test_funds(uuid,uuid,bigint), public.fund_test_milestone(uuid,uuid,integer,text,text,uuid,jsonb) to service_role;

create function public.claim_reviewed_invite(p_hash text,p_actor uuid,p_email text,p_version integer)
returns uuid language plpgsql security invoker set search_path='' as $$
declare current_version integer;
begin
  select (data->>'version')::integer into current_version from public.contracts
    where data->'invite'->>'hash'=p_hash for update;
  if current_version is distinct from p_version then
    raise exception 'The agreement changed. Open the latest link and review the new terms.';
  end if;
  return public.claim_invite(p_hash,p_actor,p_email);
end $$;
revoke execute on function public.claim_reviewed_invite(text,uuid,text,integer) from public,anon,authenticated;
grant execute on function public.claim_reviewed_invite(text,uuid,text,integer) to service_role;
