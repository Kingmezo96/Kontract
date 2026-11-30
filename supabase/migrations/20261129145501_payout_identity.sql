create table public.payout_identity (
  user_id uuid primary key references auth.users(id) on delete cascade,
  encrypted_document text not null,
  status text not null default 'pending' check (status in ('pending','verified','rejected')),
  submitted_at timestamptz not null default now()
);
alter table public.payout_identity enable row level security;
revoke all on table public.payout_identity from anon, authenticated;
grant select, insert, update, delete on table public.payout_identity to service_role;
