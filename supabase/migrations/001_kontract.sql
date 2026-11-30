-- All money is integer kobo. Contract aggregates are updated atomically by CAS.
create table public.profiles (id uuid primary key references auth.users(id), name text not null default '', bio text not null default '', skill text not null default '', location text not null default 'Lagos, Nigeria');
create table public.businesses (id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id), name text not null, industry text not null, created_at timestamptz not null default now());
create table public.memberships (business_id uuid references public.businesses(id), user_id uuid references auth.users(id), role text not null check(role='owner'), primary key(business_id,user_id));
create table public.contracts (id uuid primary key, creator_id uuid not null references auth.users(id), provider_id uuid references auth.users(id), client_id uuid references auth.users(id), recipient_email text not null, revision integer not null default 0, data jsonb not null, updated_at timestamptz not null default now());
create index contracts_parties on public.contracts(provider_id,client_id);
create index contracts_invite on public.contracts((data->'invite'->>'hash'));
create table public.messages (id uuid primary key default gen_random_uuid(), contract_id uuid not null references public.contracts(id), sender_id uuid not null references auth.users(id), body text not null check(length(body) between 1 and 10000), created_at timestamptz not null default now());
create table public.files (id uuid primary key default gen_random_uuid(), contract_id uuid not null references public.contracts(id), uploader_id uuid not null references auth.users(id), name text not null, path text not null unique, created_at timestamptz not null default now());
create table public.opportunities (id uuid primary key default gen_random_uuid(), business_id uuid not null references public.businesses(id), owner_id uuid not null references auth.users(id), title text not null, scope text not null, skill text not null, budget bigint not null check(budget>0), status text not null default 'open' check(status in ('open','awarded')), contract_id uuid references public.contracts(id), created_at timestamptz not null default now());
create table public.applications (id uuid primary key default gen_random_uuid(), opportunity_id uuid not null references public.opportunities(id), applicant_id uuid not null references auth.users(id), email text not null, proposal text not null, created_at timestamptz not null default now(), unique(opportunity_id,applicant_id));
create table public.financing (id uuid primary key default gen_random_uuid(), business_id uuid not null references public.businesses(id), owner_id uuid not null references auth.users(id), amount bigint not null check(amount>=5000000), status text not null check(status in ('approved','declined')), data jsonb not null, created_at timestamptz not null default now());
create table public.drafts (user_id uuid primary key references auth.users(id), data jsonb not null, updated_at timestamptz not null default now());
create function public.is_party(cid uuid) returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from public.contracts where id=cid and (provider_id=auth.uid() or client_id=auth.uid())); $$;
alter table public.profiles enable row level security;
alter table public.businesses enable row level security;
alter table public.memberships enable row level security;
alter table public.contracts enable row level security;
alter table public.messages enable row level security;
alter table public.files enable row level security;
alter table public.opportunities enable row level security;
alter table public.applications enable row level security;
alter table public.financing enable row level security;
alter table public.drafts enable row level security;
create policy profile_read on public.profiles for select to authenticated using(true);
create policy business_read on public.businesses for select to authenticated using(true);
create policy membership_read on public.memberships for select to authenticated using(user_id=auth.uid());
create policy contract_read on public.contracts for select to authenticated using(provider_id=auth.uid() or client_id=auth.uid());
create policy message_read on public.messages for select to authenticated using(public.is_party(contract_id));
create policy file_read on public.files for select to authenticated using(public.is_party(contract_id));
create policy opportunity_read on public.opportunities for select to authenticated using(true);
create policy application_read on public.applications for select to authenticated using(applicant_id=auth.uid() or exists(select 1 from public.opportunities where id=opportunity_id and owner_id=auth.uid()));
create policy financing_read on public.financing for select to authenticated using(owner_id=auth.uid());
create policy draft_read on public.drafts for select to authenticated using(user_id=auth.uid());
-- No direct client write policies: all mutations pass through authenticated server routes.
create function public.save_contract(p_id uuid,p_actor uuid,p_expected integer,p_data jsonb) returns boolean language plpgsql security definer set search_path=public as $$
declare changed integer;
begin
 update public.contracts set data=p_data,revision=(p_data->>'revision')::integer,updated_at=now() where id=p_id and revision=p_expected and (provider_id=p_actor or client_id=p_actor) and (p_data->>'revision')::integer=p_expected+1 and p_data->>'id'=id::text and p_data->>'creatorId'=creator_id::text and (p_data->>'providerId')::uuid is not distinct from provider_id and (p_data->>'clientId')::uuid is not distinct from client_id;
 get diagnostics changed=row_count;return changed=1;
end;$$;
create function public.claim_invite(p_hash text,p_actor uuid,p_email text) returns uuid language plpgsql security definer set search_path=public as $$
declare c public.contracts;
begin
 select * into c from public.contracts where data->'invite'->>'hash'=p_hash for update;
 if c.id is null or lower(c.recipient_email)<>lower(p_email) or (c.data->'invite'->>'revoked')::boolean or (c.data->'invite'->>'expires')::timestamptz<=now() or c.data->>'status'<>'pending' or c.creator_id=p_actor then raise exception 'Invitation unavailable for this account.'; end if;
 if c.provider_id is not null and c.client_id is not null then
  if c.provider_id=p_actor or c.client_id=p_actor then return c.id;else raise exception 'Invitation already claimed.';end if;
 end if;
 update public.contracts set provider_id=coalesce(c.provider_id,p_actor),client_id=coalesce(c.client_id,p_actor),revision=c.revision+1,data=c.data||jsonb_build_object('providerId',coalesce(c.provider_id,p_actor),'clientId',coalesce(c.client_id,p_actor),'revision',c.revision+1) where id=c.id;
 return c.id;
end;$$;
create function public.award_project(p_opportunity uuid,p_application uuid,p_actor uuid,p_contract jsonb) returns uuid language plpgsql security definer set search_path=public as $$
declare o public.opportunities;a public.applications;cid uuid;
begin
 select * into o from public.opportunities where id=p_opportunity for update;
 if o.owner_id is distinct from p_actor then raise exception 'Not the project owner.';end if;
 if o.status='awarded' then return o.contract_id;end if;
 select * into a from public.applications where id=p_application and opportunity_id=o.id;
 if a.id is null then raise exception 'Application not found.';end if;
 cid=(p_contract->>'id')::uuid;
 insert into public.contracts(id,creator_id,provider_id,client_id,recipient_email,data) values(cid,p_actor,a.applicant_id,p_actor,a.email,p_contract||jsonb_build_object('providerId',a.applicant_id,'clientId',p_actor));
 update public.opportunities set status='awarded',contract_id=cid where id=o.id;
 return cid;
end;$$;
revoke all on function public.save_contract(uuid,uuid,integer,jsonb),public.claim_invite(text,uuid,text),public.award_project(uuid,uuid,uuid,jsonb) from public,anon,authenticated;
grant execute on function public.save_contract(uuid,uuid,integer,jsonb),public.claim_invite(text,uuid,text),public.award_project(uuid,uuid,uuid,jsonb) to service_role;
-- Private storage; downloads are signed by the server only after party authorization.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('contract-files','contract-files',false,10485760,array['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document','image/png','image/jpeg','text/plain']);
-- Enable reconnectable message subscriptions (queries remain subject to RLS).
alter publication supabase_realtime add table public.messages;
