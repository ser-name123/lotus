-- ============================================================================
-- Lotus Veda — Supabase Postgres Database Schema & Row Level Security (RLS)
-- ============================================================================

-- 1. Private schema for internal security helpers (not exposed to Data API)
create schema if not exists private;

-- 2. Shared updated_at trigger function (SECURITY INVOKER)
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 3. Admin users registry (maps Supabase Auth users to admin access)
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  role text not null default 'admin' check (role in ('admin', 'editor')),
  full_name text not null default 'Lotus Veda Admin',
  designation text not null default 'Founder & Studio Admin',
  phone text not null default '+91 9897670989',
  location text not null default 'Lotus Veda Jaipur Flagship',
  avatar_url text not null default '/assets/people/p-01.jpg',
  created_at timestamptz not null default now()
);

alter table public.admin_users add column if not exists full_name text not null default 'Lotus Veda Admin';
alter table public.admin_users add column if not exists designation text not null default 'Founder & Studio Admin';
alter table public.admin_users add column if not exists phone text not null default '+91 9897670989';
alter table public.admin_users add column if not exists location text not null default 'Lotus Veda Jaipur Flagship';
alter table public.admin_users add column if not exists avatar_url text not null default '/assets/people/p-01.jpg';

alter table public.admin_users enable row level security;

-- Internal admin check helper (in non-exposed `private` schema)
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null
    and exists (
      select 1
      from public.admin_users au
      where au.user_id = auth.uid()
    );
$$;

revoke all on schema private from public;
grant usage on schema private to authenticated;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to authenticated;

drop policy if exists "Admins can view own admin record" on public.admin_users;
create policy "Admins can view own admin record"
  on public.admin_users
  for select
  to authenticated
  using ((select auth.uid()) = user_id or (select private.is_admin()));

drop policy if exists "Admins can update own profile" on public.admin_users;
create policy "Admins can update own profile"
  on public.admin_users
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

grant update on public.admin_users to authenticated;

-- ============================================================================
-- 4. Events (Upcoming & Past)
-- ============================================================================
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  card_title text not null,
  status text not null default 'upcoming' check (status in ('upcoming', 'past', 'draft')),
  image_url text not null,
  image_alt text not null default '',
  price_inr integer not null default 0 check (price_inr >= 0),
  tax_note text not null default '',
  bullets text[] not null default '{}',
  date_range text not null default '',
  time_range text not null default '',
  sessions text[] not null default '{}',
  duration text not null default '',
  venue text not null default '',
  what_to_bring text not null default '',
  cta_label text not null default 'CLICK HERE TO REGISTER',
  description text[] not null default '{}',
  max_seats integer not null default 10 check (max_seats > 0),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_events_status_sort on public.events (status, sort_order);

drop trigger if exists trg_events_updated_at on public.events;
create trigger trg_events_updated_at
  before update on public.events
  for each row execute function public.set_updated_at();

alter table public.events enable row level security;

drop policy if exists "Public can view published events" on public.events;
create policy "Public can view published events"
  on public.events
  for select
  to anon, authenticated
  using (status in ('upcoming', 'past'));

drop policy if exists "Admins can view all events" on public.events;
create policy "Admins can view all events"
  on public.events
  for select
  to authenticated
  using ((select private.is_admin()));

drop policy if exists "Admins can insert events" on public.events;
create policy "Admins can insert events"
  on public.events
  for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "Admins can update events" on public.events;
create policy "Admins can update events"
  on public.events
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "Admins can delete events" on public.events;
create policy "Admins can delete events"
  on public.events
  for delete
  to authenticated
  using ((select private.is_admin()));

-- ============================================================================
-- 5. Event Registrations (Workshop Seat Bookings)
-- ============================================================================
create table if not exists public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references public.events (id) on delete set null,
  event_slug text not null,
  session_label text not null,
  seats integer not null default 1 check (seats > 0 and seats <= 10),
  guest_name text not null,
  guest_email text not null,
  guest_phone text not null,
  amount_inr integer not null default 0 check (amount_inr >= 0),
  status text not null default 'confirmed' check (status in ('pending', 'confirmed', 'cancelled')),
  payment_reference text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_event_reg_event_session on public.event_registrations (event_slug, session_label, status);
create index if not exists idx_event_reg_created on public.event_registrations (created_at desc);

alter table public.event_registrations enable row level security;

drop policy if exists "Anyone can submit event registration" on public.event_registrations;
create policy "Anyone can submit event registration"
  on public.event_registrations
  for insert
  to anon, authenticated
  with check (seats > 0 and seats <= 10);

drop policy if exists "Admins can view event registrations" on public.event_registrations;
create policy "Admins can view event registrations"
  on public.event_registrations
  for select
  to authenticated
  using ((select private.is_admin()));

drop policy if exists "Admins can update event registrations" on public.event_registrations;
create policy "Admins can update event registrations"
  on public.event_registrations
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "Admins can delete event registrations" on public.event_registrations;
create policy "Admins can delete event registrations"
  on public.event_registrations
  for delete
  to authenticated
  using ((select private.is_admin()));

-- ============================================================================
-- 6. Service Packages (Garment Care Shop Catalog)
-- ============================================================================
create table if not exists public.service_packages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  display_number text not null,
  name text not null,
  subtitle text not null,
  price_label text not null,
  unit_price_inr integer check (unit_price_inr is null or unit_price_inr >= 0),
  description text not null,
  bullets text[] not null default '{}',
  closing_lines text[] not null default '{}',
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_service_packages_active_sort on public.service_packages (is_active, sort_order);

drop trigger if exists trg_service_packages_updated_at on public.service_packages;
create trigger trg_service_packages_updated_at
  before update on public.service_packages
  for each row execute function public.set_updated_at();

alter table public.service_packages enable row level security;

drop policy if exists "Public can view active service packages" on public.service_packages;
create policy "Public can view active service packages"
  on public.service_packages
  for select
  to anon, authenticated
  using (is_active = true);

drop policy if exists "Admins can view all service packages" on public.service_packages;
create policy "Admins can view all service packages"
  on public.service_packages
  for select
  to authenticated
  using ((select private.is_admin()));

drop policy if exists "Admins can insert service packages" on public.service_packages;
create policy "Admins can insert service packages"
  on public.service_packages
  for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "Admins can update service packages" on public.service_packages;
create policy "Admins can update service packages"
  on public.service_packages
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "Admins can delete service packages" on public.service_packages;
create policy "Admins can delete service packages"
  on public.service_packages
  for delete
  to authenticated
  using ((select private.is_admin()));

-- ============================================================================
-- 7. Service Package Orders (Garment Care Cart Checkouts)
-- ============================================================================
create table if not exists public.service_package_orders (
  id uuid primary key default gen_random_uuid(),
  order_ref text not null unique,
  guest_name text not null,
  guest_email text not null,
  guest_whatsapp text not null,
  handover_mode text not null,
  garment_note text not null default '',
  items jsonb not null default '[]'::jsonb,
  estimated_total_inr integer not null default 0 check (estimated_total_inr >= 0),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'in_progress', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists idx_service_orders_created on public.service_package_orders (created_at desc);

alter table public.service_package_orders enable row level security;

drop policy if exists "Anyone can submit service package order" on public.service_package_orders;
create policy "Anyone can submit service package order"
  on public.service_package_orders
  for insert
  to anon, authenticated
  with check (jsonb_typeof(items) = 'array');

drop policy if exists "Admins can view service package orders" on public.service_package_orders;
create policy "Admins can view service package orders"
  on public.service_package_orders
  for select
  to authenticated
  using ((select private.is_admin()));

drop policy if exists "Admins can update service package orders" on public.service_package_orders;
create policy "Admins can update service package orders"
  on public.service_package_orders
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "Admins can delete service package orders" on public.service_package_orders;
create policy "Admins can delete service package orders"
  on public.service_package_orders
  for delete
  to authenticated
  using ((select private.is_admin()));

-- ============================================================================
-- 8. Gift Card Orders
-- ============================================================================
create table if not exists public.gift_card_orders (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  amount_inr integer not null check (amount_inr >= 2500 and amount_inr <= 100000),
  from_name text not null,
  to_name text not null,
  recipient_email text not null,
  recipient_whatsapp text not null,
  message text not null default '',
  delivery_date date not null,
  valid_upto date not null,
  status text not null default 'pending' check (status in ('pending', 'sent', 'redeemed', 'cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists idx_gift_cards_created on public.gift_card_orders (created_at desc);

alter table public.gift_card_orders enable row level security;

drop policy if exists "Anyone can create gift card order" on public.gift_card_orders;
create policy "Anyone can create gift card order"
  on public.gift_card_orders
  for insert
  to anon, authenticated
  with check (amount_inr >= 2500 and amount_inr <= 100000);

drop policy if exists "Admins can view gift card orders" on public.gift_card_orders;
create policy "Admins can view gift card orders"
  on public.gift_card_orders
  for select
  to authenticated
  using ((select private.is_admin()));

drop policy if exists "Admins can update gift card orders" on public.gift_card_orders;
create policy "Admins can update gift card orders"
  on public.gift_card_orders
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "Admins can delete gift card orders" on public.gift_card_orders;
create policy "Admins can delete gift card orders"
  on public.gift_card_orders
  for delete
  to authenticated
  using ((select private.is_admin()));

-- ============================================================================
-- 9. In-Store Service Appointments
-- ============================================================================
create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  service_number text not null,
  service_title text not null,
  guest_name text not null,
  guest_contact text not null,
  preferred_date date not null,
  preferred_slot text not null,
  note text not null default '',
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists idx_appointments_created on public.appointments (created_at desc);

alter table public.appointments enable row level security;

drop policy if exists "Anyone can request appointment" on public.appointments;
create policy "Anyone can request appointment"
  on public.appointments
  for insert
  to anon, authenticated
  with check (length(trim(guest_name)) > 0);

drop policy if exists "Admins can view appointments" on public.appointments;
create policy "Admins can view appointments"
  on public.appointments
  for select
  to authenticated
  using ((select private.is_admin()));

drop policy if exists "Admins can update appointments" on public.appointments;
create policy "Admins can update appointments"
  on public.appointments
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "Admins can delete appointments" on public.appointments;
create policy "Admins can delete appointments"
  on public.appointments
  for delete
  to authenticated
  using ((select private.is_admin()));

-- ============================================================================
-- 10. People (Team & Community Portraits)
-- ============================================================================
create table if not exists public.people (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  name text not null default '',
  occupation text not null default '',
  row_group text not null default 'main' check (row_group in ('row_1', 'row_2', 'row_3', 'main')),
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_people_group_sort on public.people (row_group, sort_order);

drop trigger if exists trg_people_updated_at on public.people;
create trigger trg_people_updated_at
  before update on public.people
  for each row execute function public.set_updated_at();

alter table public.people enable row level security;

drop policy if exists "Public can view visible people" on public.people;
create policy "Public can view visible people"
  on public.people
  for select
  to anon, authenticated
  using (is_visible = true);

drop policy if exists "Admins can view all people" on public.people;
create policy "Admins can view all people"
  on public.people
  for select
  to authenticated
  using ((select private.is_admin()));

drop policy if exists "Admins can insert people" on public.people;
create policy "Admins can insert people"
  on public.people
  for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "Admins can update people" on public.people;
create policy "Admins can update people"
  on public.people
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "Admins can delete people" on public.people;
create policy "Admins can delete people"
  on public.people
  for delete
  to authenticated
  using ((select private.is_admin()));

-- ============================================================================
-- 11. Journal Posts (Conversations)
-- ============================================================================
create table if not exists public.journal_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  display_number text not null,
  title text not null,
  excerpt text not null default '',
  publish_date text not null default '',
  body_paragraphs text[] not null default '{}',
  signoff_text text not null default '',
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_journal_published_sort on public.journal_posts (is_published, sort_order);

drop trigger if exists trg_journal_posts_updated_at on public.journal_posts;
create trigger trg_journal_posts_updated_at
  before update on public.journal_posts
  for each row execute function public.set_updated_at();

alter table public.journal_posts enable row level security;

drop policy if exists "Public can view published journal posts" on public.journal_posts;
create policy "Public can view published journal posts"
  on public.journal_posts
  for select
  to anon, authenticated
  using (is_published = true);

drop policy if exists "Admins can view all journal posts" on public.journal_posts;
create policy "Admins can view all journal posts"
  on public.journal_posts
  for select
  to authenticated
  using ((select private.is_admin()));

drop policy if exists "Admins can insert journal posts" on public.journal_posts;
create policy "Admins can insert journal posts"
  on public.journal_posts
  for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "Admins can update journal posts" on public.journal_posts;
create policy "Admins can update journal posts"
  on public.journal_posts
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "Admins can delete journal posts" on public.journal_posts;
create policy "Admins can delete journal posts"
  on public.journal_posts
  for delete
  to authenticated
  using ((select private.is_admin()));

-- ============================================================================
-- 12. About Gallery (A Lil Bit Of Us)
-- ============================================================================
create table if not exists public.about_gallery (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  section_key text not null default 'mosaic',
  caption_top text not null default '',
  caption_body text not null default '',
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_about_gallery_sort on public.about_gallery (sort_order);

alter table public.about_gallery enable row level security;

drop policy if exists "Public can view visible about gallery" on public.about_gallery;
create policy "Public can view visible about gallery"
  on public.about_gallery
  for select
  to anon, authenticated
  using (is_visible = true);

drop policy if exists "Admins can view all about gallery" on public.about_gallery;
create policy "Admins can view all about gallery"
  on public.about_gallery
  for select
  to authenticated
  using ((select private.is_admin()));

drop policy if exists "Admins can insert about gallery" on public.about_gallery;
create policy "Admins can insert about gallery"
  on public.about_gallery
  for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "Admins can update about gallery" on public.about_gallery;
create policy "Admins can update about gallery"
  on public.about_gallery
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "Admins can delete about gallery" on public.about_gallery;
create policy "Admins can delete about gallery"
  on public.about_gallery
  for delete
  to authenticated
  using ((select private.is_admin()));

-- ============================================================================
-- 12B. Payment Gateway Settings (Razorpay — Public Key ID + Toggles)
-- ============================================================================
create table if not exists public.payment_settings (
  id text primary key default 'razorpay',
  provider text not null default 'razorpay',
  key_id text not null default '',
  mode text not null default 'test' check (mode in ('test', 'live')),
  business_name text not null default 'Lotus Veda Jaipur',
  enable_events boolean not null default true,
  enable_gift_cards boolean not null default true,
  enable_service_packages boolean not null default true,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_payment_settings_updated_at on public.payment_settings;
create trigger trg_payment_settings_updated_at
  before update on public.payment_settings
  for each row execute function public.set_updated_at();

alter table public.payment_settings enable row level security;

drop policy if exists "Public can read razorpay publishable config" on public.payment_settings;
create policy "Public can read razorpay publishable config"
  on public.payment_settings
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can update payment settings" on public.payment_settings;
create policy "Admins can update payment settings"
  on public.payment_settings
  for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

grant select on public.payment_settings to anon, authenticated;
grant insert, update, delete on public.payment_settings to authenticated;

insert into public.payment_settings (id, provider, mode, business_name)
values ('razorpay', 'razorpay', 'test', 'Lotus Veda Jaipur')
on conflict (id) do nothing;

-- ============================================================================
-- 12C. In-Store Services Directory (01–12)
-- ============================================================================
create table if not exists public.in_store_services (
  id uuid primary key default gen_random_uuid(),
  display_number text not null unique,
  title text not null,
  bullets text[] not null default '{}',
  cta_label text not null default '',
  action_type text not null default 'note' check (action_type in ('appointment', 'route', 'mailto', 'note')),
  action_target text not null default '',
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_in_store_services_updated_at on public.in_store_services;
create trigger trg_in_store_services_updated_at
  before update on public.in_store_services
  for each row execute function public.set_updated_at();

alter table public.in_store_services enable row level security;

drop policy if exists "Public can view in-store services" on public.in_store_services;
create policy "Public can view in-store services"
  on public.in_store_services
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can manage in-store services" on public.in_store_services;
create policy "Admins can manage in-store services"
  on public.in_store_services
  for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- ============================================================================
-- 12D. Site Settings (Header, Home Page, Footer, Jaipur Store & Connect)
-- ============================================================================
create table if not exists public.site_settings (
  id text primary key default 'default',
  store_address text not null default '3rd Floor, KK Square 2, Prithviraj Rd, C Scheme, Jaipur, Rajasthan 302005 , INDIA',
  phone text not null default '+91 9897670989',
  email text not null default 'lotus.veda@yahoo.com',
  store_hours text not null default '10.00am - 8.00pm',
  call_hours text not null default '10.00am - 6.00pm',
  maps_url text not null default 'https://maps.app.goo.gl/M14gaZujfKJy4mev7?g_st=ic',
  hero_image_url text not null default '/assets/homepage-hero.jpg',
  hero_alt text not null default 'Lotus Veda editorial portrait',
  header_logo_url text not null default '/assets/lotus-veda-logo.png',
  header_config jsonb not null default '{"eventsLabel":"EVENTS","shopLabel":"SHOP- other than clothes","storeLabel":"JAIPUR  STORE","submenu":[{"label":"Events","href":"/shop/events","visible":true},{"label":"Service packages","href":"/service-packages","visible":true},{"label":"Gift card","href":"/shop","visible":true},{"label":"Reworn garments","href":"/reworn-garments","visible":true},{"label":"One of a kind","href":"/one-of-a-kind","visible":true}]}'::jsonb,
  footer_emblem_url text not null default '/assets/bottom-menu-bar.png',
  footer_config jsonb not null default '{"instagramUrl":"https://www.instagram.com/lotusveda/","centerLinks":[{"label":"A LIL BIT OF US","href":"/about","visible":true},{"label":"CONVERSATIONS","href":"/conversations","visible":true},{"label":"PEOPLE","href":"/people","visible":true},{"label":"IN-STORE SERVICES","href":"/in-store-services","visible":true}],"rightLinks":[{"label":"INSTAGRAM","href":"https://www.instagram.com/lotusveda/","external":true,"visible":true},{"label":"CONNECT","href":"/connect","external":false,"visible":true}]}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.site_settings add column if not exists hero_alt text not null default 'Lotus Veda editorial portrait';
alter table public.site_settings add column if not exists header_logo_url text not null default '/assets/lotus-veda-logo.png';
alter table public.site_settings add column if not exists header_config jsonb not null default '{"eventsLabel":"EVENTS","shopLabel":"SHOP- other than clothes","storeLabel":"JAIPUR  STORE","submenu":[{"label":"Events","href":"/shop/events","visible":true},{"label":"Service packages","href":"/service-packages","visible":true},{"label":"Gift card","href":"/shop","visible":true},{"label":"Reworn garments","href":"/reworn-garments","visible":true},{"label":"One of a kind","href":"/one-of-a-kind","visible":true}]}'::jsonb;
alter table public.site_settings add column if not exists footer_emblem_url text not null default '/assets/bottom-menu-bar.png';
alter table public.site_settings add column if not exists footer_config jsonb not null default '{"instagramUrl":"https://www.instagram.com/lotusveda/","centerLinks":[{"label":"A LIL BIT OF US","href":"/about","visible":true},{"label":"CONVERSATIONS","href":"/conversations","visible":true},{"label":"PEOPLE","href":"/people","visible":true},{"label":"IN-STORE SERVICES","href":"/in-store-services","visible":true}],"rightLinks":[{"label":"INSTAGRAM","href":"https://www.instagram.com/lotusveda/","external":true,"visible":true},{"label":"CONNECT","href":"/connect","external":false,"visible":true}]}'::jsonb;

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

alter table public.site_settings enable row level security;

drop policy if exists "Public can view site settings" on public.site_settings;
create policy "Public can view site settings"
  on public.site_settings
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can manage site settings" on public.site_settings;
create policy "Admins can manage site settings"
  on public.site_settings
  for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- ============================================================================
-- 12E. Safe Seat-Count RPC (Exposes ONLY counts, zero customer PII)
-- ============================================================================
create or replace function public.get_event_booked_seats(p_event_slug text)
returns table (session_label text, booked_seats bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select r.session_label, coalesce(sum(r.seats), 0)::bigint as booked_seats
  from public.event_registrations r
  where r.event_slug = p_event_slug
    and r.status in ('pending', 'confirmed')
  group by r.session_label;
$$;

grant execute on function public.get_event_booked_seats(text) to anon, authenticated;

create or replace function public.get_booked_appointment_slots(
  p_service_number text,
  p_preferred_date date
)
returns table (preferred_slot text)
language sql
security definer
set search_path = ''
as $$
  select distinct a.preferred_slot
  from public.appointments a
  where a.service_number = p_service_number
    and a.preferred_date = p_preferred_date
    and a.status <> 'cancelled';
$$;

grant execute on function public.get_booked_appointment_slots(text, date) to anon, authenticated;

-- ============================================================================
-- 12F. Supabase Storage Bucket for Admin Image Uploads (`media`)
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists "Public can view media bucket" on storage.objects;
create policy "Public can view media bucket"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'media');

drop policy if exists "Admins can upload media" on storage.objects;
create policy "Admins can upload media"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'media' and (select private.is_admin()));

drop policy if exists "Admins can update media" on storage.objects;
create policy "Admins can update media"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'media' and (select private.is_admin()))
  with check (bucket_id = 'media' and (select private.is_admin()));

drop policy if exists "Admins can delete media" on storage.objects;
create policy "Admins can delete media"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'media' and (select private.is_admin()));

-- ============================================================================
-- 13. Explicit Table Grants for Supabase Data API (anon & authenticated)
-- ============================================================================
grant usage on schema public to anon, authenticated;

grant select on public.events, public.service_packages, public.people, public.journal_posts, public.about_gallery, public.in_store_services, public.site_settings, public.payment_settings to anon, authenticated;
grant insert, update, delete on public.events, public.service_packages, public.people, public.journal_posts, public.about_gallery, public.in_store_services, public.site_settings, public.payment_settings to authenticated;

grant insert on public.event_registrations, public.service_package_orders, public.gift_card_orders, public.appointments to anon, authenticated;
grant select, update, delete on public.event_registrations, public.service_package_orders, public.gift_card_orders, public.appointments to authenticated;

grant select on public.admin_users to authenticated;

-- ============================================================================
-- 14. Seed Initial Production Content (Idempotent)
-- ============================================================================
insert into public.events (
  slug, title, card_title, status, image_url, image_alt, price_inr, tax_note,
  bullets, date_range, time_range, sessions, duration, venue, what_to_bring,
  cta_label, description, max_seats, sort_order
) values (
  'personalise-and-customise',
  'PERSONALISE / CUSTOMISE',
  'PERSONALISE AND CUSTOMISE :',
  'upcoming',
  '/assets/event-upcoming-2.jpg',
  'Lotus Veda Jaipur workshop seating space with cotton gadda and cane stools',
  1500,
  'Incl. of all embroidery materials',
  array[
    '• Hand embroider: your name, a flower, a small motif or something beautiful.',
    '• On Lotus Veda or any garment of your own, even a sneaker.'
  ],
  '14th January - 18th January',
  '3.00pm-6.00pm',
  array[
    '14th January · 3:00 PM – 6:00 PM',
    '15th January · 3:00 PM – 6:00 PM',
    '16th January · 3:00 PM – 6:00 PM',
    '17th January · 3:00 PM – 6:00 PM',
    '18th January · 3:00 PM – 6:00 PM'
  ],
  '3 hours',
  'Lotus Veda Jaipur, 3rd Floor, KK Square 2, Prithviraj Rd, C Scheme, Jaipur',
  'A Lotus Veda garment or any piece of your own — even a sneaker',
  'CLICK HERE TO REGISTER',
  array[
    'Slow down for an unhurried afternoon of hand embroidery inside the Lotus Veda flagship store in Jaipur. Guided by our artisans, you will learn foundational hand-stitching techniques to personalise a piece with your initials, a floral sprig, or a small motif of your choice.',
    'Bring a Lotus Veda garment or a favourite piece from your own wardrobe — a shirt, tote, scarf, or even a pair of canvas sneakers. All hoops, needles, and threads are provided at the studio.',
    'No prior embroidery experience is needed. Come along to learn something new, connect with fellow craft lovers, and enjoy a relaxed afternoon.'
  ],
  10,
  1
), (
  'slow-stitch-with-kate-cunich',
  'SLOW STITCH WITH KATE CUNICH',
  'SLOW STITCH WITH KATE CUNICH:',
  'past',
  '/assets/event-past-1.jpg',
  'Slow stitch workshop with Kate Cunich at Lotus Veda',
  0,
  '',
  array['The art of slow hand embroidery with handwoven textiles and cotton threads'],
  '12.12.2026',
  '',
  '{}',
  '',
  'Lotus Veda Jaipur',
  '',
  'CLICK HERE TO SEE THE EXPERIENCE',
  array['The art of slow hand embroidery with handwoven textiles and cotton threads'],
  10,
  2
) on conflict (slug) do nothing;

insert into public.service_packages (
  slug, display_number, name, subtitle, price_label, unit_price_inr,
  description, bullets, closing_lines, is_active, sort_order
) values (
  'refresh',
  '01.',
  'REFRESH',
  'Professional Wash & Press',
  '₹450',
  450,
  'Give your garment a little refresh. We offer professional washing and steam pressing to bring it back looking and feeling its best.',
  array['Drop off your garment at our store.', 'Turnaround time: 1 week.'],
  '{}',
  true,
  1
), (
  'repair',
  '02.',
  'REPAIR',
  'Mending & Fixes',
  'Price on assessment',
  null,
  'A little wear and tear shouldn''t mean the end of a good garment. From loose buttons and damaged buttonholes to tears and other everyday fixes, we''ll help you mend and make it last.',
  array[
    'Share an image of the damage with us.',
    'Drop off your garment at our store or arrange a pick-up.',
    'We use visible mending wherever possible, making the repair a thoughtful design detail.'
  ],
  array['Pricing will depend on the nature of the repair.'],
  true,
  2
), (
  'restore-refurbish',
  '03.',
  'RESTORE / REFURBISH',
  'A New Lease of Life',
  '₹3,000 onwards',
  3000,
  'Sometimes, a garment deserves more than a repair. We reimagine and restore your existing piece through thoughtful interventions such as embroidery, block printing, button changes and other design details.',
  '{}',
  array[
    'Each restoration is designed by our team, with the final design decided by us based on the garment.',
    'Give an old favourite a new identity, and keep its story going.'
  ],
  true,
  3
) on conflict (slug) do nothing;

insert into public.journal_posts (
  slug, display_number, title, excerpt, publish_date, body_paragraphs, signoff_text, is_published, sort_order
) values (
  'website',
  '01',
  'WEBSITE',
  'Finally the website is up!!',
  '22.12.26',
  array[
    'Hello, hello! How are you all doing? Finally, the first story is here, one I have wanted to write for a long time.',
    'A lot of people have asked me this for years: why don''t we have a website? There were a couple of websites before this one, when we were still learning and understanding.',
    'Recently, we were planning an event, and I realised I had no way to ask people to register. So we concluded that we would make a website for our events, our services and a little about who we are.',
    'But here it is. I hope it makes sense to you. I hope it feels like us.'
  ],
  'Lots of LO VE , Chetan',
  true,
  1
) on conflict (slug) do nothing;

-- Seed 80 People portraits (idempotent — only runs when table is empty)
insert into public.people (image_url, name, occupation, row_group, sort_order)
select
  '/assets/people/p-' || lpad(gs::text, 2, '0') || '.jpg',
  case gs
    when 1 then 'Chetan Daruka'
    when 2 then 'Mahak Gangwal'
    when 3 then 'Laxmi'
    when 4 then 'Saloni'
    when 5 then 'Keerti'
    when 6 then 'Purnima Narayanan'
    else ''
  end,
  case gs
    when 1 then 'Founder'
    when 2 then 'Business Head'
    when 3 then 'Training Lead'
    when 4 then 'Production Head'
    when 5 then 'Purchase manager'
    when 6 then 'HR'
    else ''
  end,
  case
    when gs <= 2 then 'row_1'
    when gs <= 6 then 'row_2'
    when gs <= 10 then 'row_3'
    else 'main'
  end,
  gs
from generate_series(1, 80) as gs
where not exists (select 1 from public.people);

-- Seed 38 A Lil Bit Of Us gallery photos (idempotent)
insert into public.about_gallery (image_url, section_key, caption_top, caption_body, sort_order)
select
  '/assets/about/journal-' || lpad(gs::text, 2, '0') || '.jpg',
  'mosaic',
  case gs
    when 1 then '02.01.26'
    when 2 then '02.01.26'
    else ''
  end,
  case gs
    when 1 then E'Work on yourself.\nBe a little better than yesterday.\nBhuj'
    when 2 then E'Coexist and freedom\nBhuj'
    else ''
  end,
  gs
from generate_series(1, 38) as gs
where not exists (select 1 from public.about_gallery);

-- Seed 12 In-Store Services (idempotent)
insert into public.in_store_services (display_number, title, bullets, cta_label, action_type, action_target, sort_order)
values
  ('01', 'PERSONALISE / CUSTOMISE', array['- Hand embroidery: your name, a flower, a small motif or something beautiful', '- On Lotus Veda or any garment of your own, even a sneaker', '- In store : Wednesday and Saturday, 3pm-5pm'], 'CLICK HERE TO BOOK AN APPOINTMENT', 'appointment', '', 1),
  ('02', 'REFRESH / REPAIR', array['- Bring your Lotus Veda piece back to us, anytime', '- Mending, re-stitching, small fixes', '- A fresh finish, with a little added value', '- Choose your package: ask the store team'], 'CLICK HERE FOR MORE INFORMATION', 'route', '/service-packages', 2),
  ('03', 'PERSONAL SHOPPER', array['- With our dedicated Personal Shopper', '- Personal advice to help you complete your Lotus Veda look', '- One-to-one time in the store', '- Meet the founder, hear the story, have some chai together'], 'CLICK HERE TO BOOK AN APPOINTMENT', 'appointment', '', 3),
  ('04', 'RESERVE IN STORE', array['- With no obligation to purchase, you can book and reserve one or more products in a Lotus Veda store', '- We''ll hold the pieces for a day', '- Take your time to decide'], 'ASK THE STORE TEAM FOR MORE INFORMATION', 'note', '', 4),
  ('05', 'CO-CREATION', array['- Design a piece together with us', '- Choose fabric, colour and print', '- Your design will be crafted in our Lotus Veda silhouette', '- A limited, one-of-its-kind piece', '- Made slowly, by hand'], 'CLICK HERE TO BOOK AN APPOINTMENT', 'appointment', '', 5),
  ('06', 'GIFT CARDS', array['- Give the gift of choosing', '- Available on request'], 'SHOP HERE', 'route', '/shop', 6),
  ('07', 'GIFT PACK', array['- Handwoven pieces, thoughtfully wrapped to gift your loved ones', '- Choose a piece, we pack it with care', '- A handwritten note, if you like', '- Shipped on request'], 'ASK THE STORE TEAM FOR MORE INFORMATION', 'note', '', 7),
  ('08', 'TOURIST SHIPPING', array['- We pack and ship your purchase to your doorstep, worldwide', '- No luggage worry'], 'ASK THE STORE TEAM FOR MORE INFORMATION', 'note', '', 8),
  ('09', 'PRIVATE SHOPPING', array['- Small groups, with the store just for you', '- Private viewings, closed-door and off-hours bookings, with arranged quiet fitting rooms', '- Guided through the collection by our personal shopper', '- Book a time and slot with our team'], 'CLICK HERE TO BOOK AN APPOINTMENT', 'appointment', '', 9),
  ('10', 'PRIVATE PREVIEWS AND EARLY ACCESS', array['- Private previews for new collections', '- Early access to workshops, for our loyal customers', '- Ask the store team to be on the list'], 'SEND A REQUEST', 'appointment', '', 10),
  ('11', 'CONCIERGE FOR LOCAL DELIVERIES', array['- Choose in store, we deliver to your hotel or home in Jaipur', '- Ask the store team to arrange'], 'ASK THE STORE TEAM TO ARRANGE', 'note', '', 11),
  ('12', 'HOST YOUR EVENT WITH US', array['- Our store space for artists and makers to host workshops, talks and small events', '- Intimate settings, a few guests at a time', '- Events are chosen by us, to suit the spirit of Lotus Veda', '- Discuss your idea with us'], 'MAIL YOUR IDEA', 'mailto', 'mailto:lotus.veda@yahoo.com?subject=Host%20Your%20Event%20With%20Lotus%20Veda', 12)
on conflict (display_number) do nothing;

-- Seed default site settings (idempotent)
insert into public.site_settings (id)
values ('default')
on conflict (id) do nothing;

notify pgrst, 'reload schema';
