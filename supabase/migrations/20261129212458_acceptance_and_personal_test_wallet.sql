create table public.personal_test_funding (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  wallet bigint not null default 0 check(wallet>=0),
  credit bigint not null default 0 check(credit between 0 and 50000000),
  credit_enabled boolean not null default false
);
alter table public.personal_test_funding enable row level security;
revoke all on public.personal_test_funding from public, anon, authenticated;
grant select,insert,update on public.personal_test_funding to service_role;

create function public.update_personal_test_funding(p_actor uuid,p_action text,p_amount bigint)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare balances jsonb;
begin
  if p_action='top_up' then
    if p_amount is null or p_amount not between 100 and 10000000000 then raise exception 'Invalid test top-up amount.'; end if;
    insert into public.personal_test_funding as t(owner_id,wallet) values(p_actor,p_amount)
      on conflict(owner_id) do update set wallet=t.wallet+excluded.wallet;
  elsif p_action='activate_credit' then
    insert into public.personal_test_funding as t(owner_id,credit,credit_enabled) values(p_actor,50000000,true)
      on conflict(owner_id) do update set credit=50000000,credit_enabled=true where not t.credit_enabled;
  elsif p_action<>'read' then raise exception 'Invalid test wallet action.';
  end if;
  select jsonb_build_object('wallet',wallet,'credit',credit,'creditEnabled',credit_enabled) into balances
    from public.personal_test_funding where owner_id=p_actor;
  return coalesce(balances,'{"wallet":0,"credit":0,"creditEnabled":false}'::jsonb);
end $$;
revoke execute on function public.update_personal_test_funding(uuid,text,bigint) from public,anon,authenticated;
grant execute on function public.update_personal_test_funding(uuid,text,bigint) to service_role;

create function public.apply_test_funding(p_actor uuid,p_contract uuid,p_revision integer,p_milestone text,p_method text,p_finance uuid,p_next jsonb,p_return boolean)
returns boolean language plpgsql security invoker set search_path='' as $$
declare c public.contracts; due bigint; was text; company uuid; receipt jsonb;
begin
  select * into c from public.contracts where id=p_contract and p_actor in (client_id,provider_id) for update;
  if not found then raise exception 'Contract unavailable.'; end if;
  if c.revision<>p_revision then return false; end if;
  company := (c.data->>'businessId')::uuid;
  select (m->>'amount')::bigint,m->>'state' into due,was
    from jsonb_array_elements(c.data->'milestones') m where m->>'id'=p_milestone;
  if p_return then
    if c.data->>'status'<>'pending' or was is distinct from 'funded' or due is null or c.data->'milestones'->0->>'id'<>p_milestone then raise exception 'No pending hold to return.'; end if;
    select value into receipt from jsonb_array_elements(c.data->'receipts') with ordinality
      where value->>'milestoneId'=p_milestone and value->>'tracked'='true' and value->>'returned' is distinct from 'true'
      order by ordinality desc limit 1;
    if receipt is null then raise exception 'No tracked hold to return.'; end if;
    if company is not null and receipt->>'method'='wallet' then
      update public.business_test_wallets set available_kobo=available_kobo+due where business_id=company;
    elsif company is not null and receipt->>'method'='pay_later' then
      update public.financing set used_kobo=used_kobo-due where id=(receipt->>'financeId')::uuid and business_id=company;
    elsif company is null and receipt->>'method'='wallet' then
      update public.personal_test_funding set wallet=wallet+due where owner_id=c.client_id;
    elsif company is null and receipt->>'method'='pay_later' then
      update public.personal_test_funding set credit=credit+due where owner_id=c.client_id;
    else raise exception 'Unknown funding source.';
    end if;
    if not found then raise exception 'Could not return the funding hold.'; end if;
  else
    if p_actor is distinct from c.client_id or due is null or was is distinct from 'unfunded' then raise exception 'Milestone unavailable for funding.'; end if;
    if company is not null then return public.fund_test_milestone(p_actor,p_contract,p_revision,p_milestone,p_method,p_finance,p_next); end if;
    if p_method='wallet' then
      update public.personal_test_funding set wallet=wallet-due where owner_id=p_actor and wallet>=due;
    elsif p_method='pay_later' then
      update public.personal_test_funding set credit=credit-due where owner_id=p_actor and credit>=due;
    else raise exception 'Choose the test wallet or Pay later.';
    end if;
    if not found then raise exception 'Not enough test funds. Top up or use Pay later.'; end if;
  end if;
  if not public.save_contract(p_contract,p_actor,p_revision,p_next) then raise exception 'The agreement changed. Try again.'; end if;
  return true;
end $$;
revoke execute on function public.apply_test_funding(uuid,uuid,integer,text,text,uuid,jsonb,boolean) from public,anon,authenticated;
grant execute on function public.apply_test_funding(uuid,uuid,integer,text,text,uuid,jsonb,boolean) to service_role;
