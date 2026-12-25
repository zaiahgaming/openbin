-- OpenBin Postgres Schema for Supabase
-- Run this once in your Supabase SQL Editor (https://supabase.com/dashboard).
-- Designed for thousands of community screenshots, indexed filtering,
-- and atomic vetting queue + collections + comments persistence.

create table if not exists public.submissions (
  id text primary key,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  title text not null,
  app text not null,
  app_url text default '',
  source_url text default '',
  category text not null default 'Consumer',
  platform text not null default 'ios' check (platform in ('web', 'ios', 'android')),
  screen_type text not null default 'Landing',
  theme text not null default 'dark' check (theme in ('dark', 'light')),
  elements jsonb not null default '[]'::jsonb,
  tags jsonb not null default '[]'::jsonb,
  layout text not null default 'mobile-home',
  palette jsonb not null default '[]'::jsonb,
  layout_notes text default '',
  ux_takeaways jsonb not null default '[]'::jsonb,
  image_url text default '',
  image_blob_url text default '',
  image_key text default '',
  submitter_name text default 'Community Contributor',
  notes text default '',
  moderator_note text default '',
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create index if not exists idx_submissions_status on public.submissions (status);
create index if not exists idx_submissions_created_at on public.submissions (created_at desc);
create index if not exists idx_submissions_platform on public.submissions (platform);
create index if not exists idx_submissions_category on public.submissions (category);

create table if not exists public.collections (
  id text primary key,
  name text not null,
  description text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.collection_items (
  collection_id text not null references public.collections(id) on delete cascade,
  kind text not null check (kind in ('screen', 'flow', 'section')),
  item_id text not null,
  note text default '',
  added_at timestamptz not null default now(),
  primary key (collection_id, kind, item_id)
);

create index if not exists idx_collection_items_col on public.collection_items (collection_id);

create table if not exists public.collection_comments (
  id text primary key,
  collection_id text not null references public.collections(id) on delete cascade,
  target_type text not null default 'collection',
  target_id text not null,
  author text default 'Anonymous',
  text text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_collection_comments_col on public.collection_comments (collection_id, created_at desc);

-- Enable Row Level Security (service_role key used by OpenBin server bypasses RLS safely).
alter table public.submissions enable row level security;
alter table public.collections enable row level security;
alter table public.collection_items enable row level security;
alter table public.collection_comments enable row level security;
