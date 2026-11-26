-- Full current schema for Timbr. Run this once in the Supabase SQL Editor.
--
-- Auth: Clerk is configured as a Third-Party Auth provider in the Supabase
-- dashboard, so auth.jwt()->>'sub' resolves to the Clerk user id. No Supabase
-- JWT template is used.
--
-- Like Outpost, we store what the agent produces (the script and the audio),
-- not the Studio chat that produced it.

-- ── Users ────────────────────────────────────────────────────────────────

create table users (
  clerk_id text primary key,
  email text not null,
  name text,
  image_url text,
  created_at timestamp with time zone default now()
);

alter table users enable row level security;

create policy "Users can insert own row"
on users for insert
with check (clerk_id = auth.jwt()->>'sub');

create policy "Users can read own row"
on users for select
using (clerk_id = auth.jwt()->>'sub');

create policy "Users can update own row"
on users for update
using (clerk_id = auth.jwt()->>'sub');

-- Deleting the row removes everything below through "on delete cascade"
create policy "Users can delete own row"
on users for delete
using (clerk_id = auth.jwt()->>'sub');

-- ── Projects ─────────────────────────────────────────────────────────────
-- One voice-over: what the user asked for and the current script.

create table projects (
  id uuid default gen_random_uuid() primary key,
  user_id text not null references users(clerk_id) on delete cascade,
  title text not null default 'Untitled',
  brief text not null default '', -- the user's first request, kept for revisions
  format text not null default 'VOICEOVER', -- 'VOICEOVER' | 'DIALOGUE'
  target_seconds integer not null default 30, -- the length meter and word budget
  status text not null default 'DRAFT', -- 'DRAFT' | 'APPROVED'
  script text not null default '',
  turns jsonb, -- dialogue only: [{ speaker, voice, text }]
  word_count integer not null default 0,
  revision integer not null default 0, -- +1 on every save_script, shown as v1, v2
  approved_at timestamp with time zone, -- null until approved in the Approve sheet
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

alter table projects enable row level security;

create policy "Users can manage own projects"
on projects for all
using (user_id = auth.jwt()->>'sub')
with check (user_id = auth.jwt()->>'sub');

-- ── Voices ───────────────────────────────────────────────────────────────
-- Only the user's cloned voices. Library voices live in the app code.

create table voices (
  id uuid default gen_random_uuid() primary key,
  user_id text not null references users(clerk_id) on delete cascade,
  name text not null,
  color text,
  fish_voice_id text,
  clip_path text, -- the recorded sample in Storage
  created_at timestamp with time zone default now()
);

alter table voices enable row level security;

create policy "Users can manage own voices"
on voices for all
using (user_id = auth.jwt()->>'sub')
with check (user_id = auth.jwt()->>'sub');

-- ── Generations ──────────────────────────────────────────────────────────
-- Each render of a script into audio. Keeps its own copy of the script, so
-- editing the project later doesn't change what an old clip says.

create table generations (
  id uuid default gen_random_uuid() primary key,
  user_id text not null references users(clerk_id) on delete cascade,
  project_id uuid not null references projects(id) on delete cascade,
  voice text not null, -- a library voice key or a voices.id
  script text not null,
  status text not null default 'PENDING', -- 'PENDING' | 'RUNNING' | 'DONE' | 'FAILED'
  model text,
  generation_id text, -- OpenRouter's id, used to look up the cost
  cost_usd numeric,
  seconds numeric,
  audio_path text,
  error text,
  created_at timestamp with time zone default now()
);

alter table generations enable row level security;

create policy "Users can manage own generations"
on generations for all
using (user_id = auth.jwt()->>'sub')
with check (user_id = auth.jwt()->>'sub');

-- ── Usage events ─────────────────────────────────────────────────────────
-- One row per successful OpenRouter call, for the daily limit and the cost on
-- screen. Not linked to projects, so deleting a project or clip can't reset it.

create table usage_events (
  id uuid default gen_random_uuid() primary key,
  user_id text not null references users(clerk_id) on delete cascade,
  kind text not null, -- 'CHAT' | 'TTS' | 'CLONE'
  model text,
  cost_usd numeric not null default 0,
  created_at timestamp with time zone default now()
);

alter table usage_events enable row level security;

create policy "Users can manage own usage events"
on usage_events for all
using (user_id = auth.jwt()->>'sub')
with check (user_id = auth.jwt()->>'sub');
