-- LocalFlowAI initial schema
create extension if not exists "pgcrypto";

create type app_role as enum ('platform_owner', 'business_admin', 'staff', 'customer');
create type business_type as enum ('restaurant', 'salon', 'gym', 'service');
create type booking_status as enum ('pending', 'confirmed', 'completed', 'cancelled', 'no_show');
create type conversation_status as enum ('open', 'closed', 'escalated');
create type handoff_state as enum ('ai', 'needs_human', 'human');
create type automation_event as enum ('booking_created', 'booking_cancelled', 'booking_completed', 'customer_inactive', 'chatbot_escalation');
create type automation_action as enum ('send_email', 'create_task', 'update_customer_tag', 'notify_dashboard');

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  type business_type not null,
  timezone text not null,
  brand_primary text not null default '#4f46e5',
  brand_secondary text not null default '#14b8a6',
  logo_url text,
  cancellation_policy text,
  suspended boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table business_members (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  profile_id uuid not null references profiles(id) on delete cascade,
  role app_role not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, profile_id)
);

create table staff (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  profile_id uuid references profiles(id) on delete set null,
  full_name text not null,
  email text not null,
  role_title text not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table services (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  name text not null,
  description text,
  duration_min int not null check (duration_min > 0),
  price_cents int not null check (price_cents >= 0),
  buffer_min int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table business_hours (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  weekday int not null check (weekday between 0 and 6),
  opens_at time not null,
  closes_at time not null,
  is_closed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, weekday)
);

create table blackout_dates (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  date date not null,
  reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, date)
);

create table customers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  full_name text not null,
  email text not null,
  phone text,
  notes text,
  tags text[] not null default '{}',
  total_visits int not null default 0,
  total_spend_cents int not null default 0,
  last_interaction_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, email)
);

create table bookings (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  service_id uuid not null references services(id) on delete restrict,
  staff_id uuid references staff(id) on delete set null,
  customer_id uuid not null references customers(id) on delete restrict,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status booking_status not null default 'confirmed',
  notes text,
  total_cents int not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

create table booking_events (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  event_type text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table conversations (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  customer_id uuid references customers(id) on delete set null,
  channel text not null default 'web_chat',
  status conversation_status not null default 'open',
  handoff_state handoff_state not null default 'ai',
  assigned_staff_id uuid references staff(id) on delete set null,
  internal_notes text,
  unread_count int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references conversations(id) on delete cascade,
  sender_type text not null check (sender_type in ('customer', 'ai', 'human')),
  content text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table faqs (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  question text not null,
  answer text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table ai_settings (
  business_id uuid primary key references businesses(id) on delete cascade,
  tone text not null default 'friendly',
  greeting text not null,
  escalation_threshold int not null default 2,
  allowed_actions text[] not null default '{faq,booking_guide,handoff}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table automation_rules (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  name text not null,
  event_type automation_event not null,
  action_type automation_action not null,
  config jsonb not null default '{}'::jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table automation_runs (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  rule_id uuid not null references automation_rules(id) on delete cascade,
  event_type automation_event not null,
  status text not null,
  input_payload jsonb not null default '{}'::jsonb,
  output_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table notifications (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  recipient_profile_id uuid references profiles(id) on delete set null,
  kind text not null,
  payload jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table tenant_usage_metrics (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  metric_date date not null,
  bookings_count int not null default 0,
  messages_count int not null default 0,
  automation_runs_count int not null default 0,
  ai_tokens_used int not null default 0,
  created_at timestamptz not null default now(),
  unique (business_id, metric_date)
);

create table platform_admins (
  profile_id uuid primary key references profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create index idx_business_members_profile on business_members(profile_id);
create index idx_staff_business on staff(business_id);
create index idx_services_business_active on services(business_id, active);
create index idx_bookings_business_time on bookings(business_id, starts_at);
create index idx_bookings_staff_time on bookings(staff_id, starts_at);
create index idx_customers_business_email on customers(business_id, email);
create index idx_conversations_business_status on conversations(business_id, status);
create index idx_messages_conversation_created on messages(conversation_id, created_at);
create index idx_automation_runs_business_created on automation_runs(business_id, created_at);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_profiles_updated before update on profiles for each row execute procedure set_updated_at();
create trigger trg_businesses_updated before update on businesses for each row execute procedure set_updated_at();
create trigger trg_business_members_updated before update on business_members for each row execute procedure set_updated_at();
create trigger trg_staff_updated before update on staff for each row execute procedure set_updated_at();
create trigger trg_services_updated before update on services for each row execute procedure set_updated_at();
create trigger trg_business_hours_updated before update on business_hours for each row execute procedure set_updated_at();
create trigger trg_blackout_dates_updated before update on blackout_dates for each row execute procedure set_updated_at();
create trigger trg_customers_updated before update on customers for each row execute procedure set_updated_at();
create trigger trg_bookings_updated before update on bookings for each row execute procedure set_updated_at();
create trigger trg_conversations_updated before update on conversations for each row execute procedure set_updated_at();
create trigger trg_faqs_updated before update on faqs for each row execute procedure set_updated_at();
create trigger trg_ai_settings_updated before update on ai_settings for each row execute procedure set_updated_at();
create trigger trg_automation_rules_updated before update on automation_rules for each row execute procedure set_updated_at();

alter table profiles enable row level security;
alter table businesses enable row level security;
alter table business_members enable row level security;
alter table staff enable row level security;
alter table services enable row level security;
alter table business_hours enable row level security;
alter table blackout_dates enable row level security;
alter table customers enable row level security;
alter table bookings enable row level security;
alter table booking_events enable row level security;
alter table conversations enable row level security;
alter table messages enable row level security;
alter table faqs enable row level security;
alter table ai_settings enable row level security;
alter table automation_rules enable row level security;
alter table automation_runs enable row level security;
alter table notifications enable row level security;
alter table tenant_usage_metrics enable row level security;
alter table platform_admins enable row level security;

create or replace function is_platform_admin(uid uuid)
returns boolean language sql stable as $$
  select exists(select 1 from platform_admins pa where pa.profile_id = uid);
$$;

create or replace function is_member_of_business(uid uuid, biz uuid)
returns boolean language sql stable as $$
  select exists(select 1 from business_members bm where bm.profile_id = uid and bm.business_id = biz);
$$;

create policy profiles_self on profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy business_member_read on businesses
  for select using (is_member_of_business(auth.uid(), id) or is_platform_admin(auth.uid()));
create policy business_admin_update on businesses
  for update using (exists(select 1 from business_members bm where bm.business_id = id and bm.profile_id = auth.uid() and bm.role = 'business_admin'));

create policy business_members_policy on business_members
  for all using (is_member_of_business(auth.uid(), business_id) or is_platform_admin(auth.uid()))
  with check (is_member_of_business(auth.uid(), business_id) or is_platform_admin(auth.uid()));

create policy staff_policy on staff
  for all using (is_member_of_business(auth.uid(), business_id) or is_platform_admin(auth.uid()))
  with check (is_member_of_business(auth.uid(), business_id) or is_platform_admin(auth.uid()));

create policy services_policy on services
  for all using (is_member_of_business(auth.uid(), business_id) or is_platform_admin(auth.uid()))
  with check (is_member_of_business(auth.uid(), business_id) or is_platform_admin(auth.uid()));

create policy business_hours_policy on business_hours
  for all using (is_member_of_business(auth.uid(), business_id) or is_platform_admin(auth.uid()))
  with check (is_member_of_business(auth.uid(), business_id) or is_platform_admin(auth.uid()));

create policy blackout_policy on blackout_dates
  for all using (is_member_of_business(auth.uid(), business_id) or is_platform_admin(auth.uid()))
  with check (is_member_of_business(auth.uid(), business_id) or is_platform_admin(auth.uid()));

create policy customers_policy on customers
  for all using (is_member_of_business(auth.uid(), business_id) or is_platform_admin(auth.uid()))
  with check (is_member_of_business(auth.uid(), business_id) or is_platform_admin(auth.uid()));

create policy bookings_policy on bookings
  for all using (is_member_of_business(auth.uid(), business_id) or is_platform_admin(auth.uid()))
  with check (is_member_of_business(auth.uid(), business_id) or is_platform_admin(auth.uid()));

create policy booking_events_policy on booking_events
  for all using (
    exists(select 1 from bookings b where b.id = booking_id and (is_member_of_business(auth.uid(), b.business_id) or is_platform_admin(auth.uid())))
  )
  with check (
    exists(select 1 from bookings b where b.id = booking_id and (is_member_of_business(auth.uid(), b.business_id) or is_platform_admin(auth.uid())))
  );

create policy conversations_policy on conversations
  for all using (is_member_of_business(auth.uid(), business_id) or is_platform_admin(auth.uid()))
  with check (is_member_of_business(auth.uid(), business_id) or is_platform_admin(auth.uid()));

create policy messages_policy on messages
  for all using (
    exists(select 1 from conversations c where c.id = conversation_id and (is_member_of_business(auth.uid(), c.business_id) or is_platform_admin(auth.uid())))
  )
  with check (
    exists(select 1 from conversations c where c.id = conversation_id and (is_member_of_business(auth.uid(), c.business_id) or is_platform_admin(auth.uid())))
  );

create policy faqs_policy on faqs
  for all using (is_member_of_business(auth.uid(), business_id) or is_platform_admin(auth.uid()))
  with check (is_member_of_business(auth.uid(), business_id) or is_platform_admin(auth.uid()));

create policy ai_settings_policy on ai_settings
  for all using (is_member_of_business(auth.uid(), business_id) or is_platform_admin(auth.uid()))
  with check (is_member_of_business(auth.uid(), business_id) or is_platform_admin(auth.uid()));

create policy automation_rules_policy on automation_rules
  for all using (is_member_of_business(auth.uid(), business_id) or is_platform_admin(auth.uid()))
  with check (is_member_of_business(auth.uid(), business_id) or is_platform_admin(auth.uid()));

create policy automation_runs_policy on automation_runs
  for all using (is_member_of_business(auth.uid(), business_id) or is_platform_admin(auth.uid()))
  with check (is_member_of_business(auth.uid(), business_id) or is_platform_admin(auth.uid()));

create policy notifications_policy on notifications
  for all using (is_member_of_business(auth.uid(), business_id) or is_platform_admin(auth.uid()))
  with check (is_member_of_business(auth.uid(), business_id) or is_platform_admin(auth.uid()));

create policy metrics_policy on tenant_usage_metrics
  for all using (is_member_of_business(auth.uid(), business_id) or is_platform_admin(auth.uid()))
  with check (is_member_of_business(auth.uid(), business_id) or is_platform_admin(auth.uid()));

create policy platform_admins_policy on platform_admins
  for select using (is_platform_admin(auth.uid()));

-- Public booking and FAQ read access (anon)
create policy public_business_read on businesses for select to anon using (not suspended);
create policy public_services_read on services for select to anon using (active);
create policy public_staff_read on staff for select to anon using (active);
create policy public_faq_read on faqs for select to anon using (true);
create policy public_ai_settings_read on ai_settings for select to anon using (true);
create policy public_business_hours_read on business_hours for select to anon using (true);
create policy public_blackout_read on blackout_dates for select to anon using (true);

insert into storage.buckets (id, name, public)
values ('business-logos', 'business-logos', true)
on conflict (id) do nothing;

create policy "business logos are publicly readable"
on storage.objects for select
using (bucket_id = 'business-logos');

create policy "business members can upload logos"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'business-logos'
  and exists (
    select 1
    from business_members bm
    where bm.profile_id = auth.uid()
      and bm.business_id::text = split_part(name, '/', 1)
  )
);
