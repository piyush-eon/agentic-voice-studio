-- Full current schema for Timbr. Run this once in the Supabase SQL Editor.
--
-- Auth: Clerk is configured as a Third-Party Auth provider in the Supabase
-- dashboard, so auth.jwt()->>'sub' resolves to the Clerk user id. No Supabase
-- JWT template is used.
--
-- We store what the agent produces (the script and the audio) and the Studio
-- chat around it, so a project reopens with its conversation.

-- ── Enums ────────────────────────────────────────────────────────────────
-- The fixed values a few columns can hold; Postgres rejects anything else.

create type project_format as enum ('SHORT', 'EXPLAINER', 'NARRATION', 'STORY', 'AD', 'PODCAST_INTRO'); -- src/lib/formats.ts
create type project_status as enum ('DRAFT', 'APPROVED');
create type message_role as enum ('user', 'assistant');
create type generation_status as enum ('PENDING', 'RUNNING', 'DONE', 'FAILED');
create type usage_kind as enum ('CHAT', 'TTS', 'CLONE');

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

-- ── Projects ─────────────────────────────────────────────────────────────
-- One voice-over: what the user asked for and the current script.

create table projects (
  id uuid default gen_random_uuid() primary key,
  user_id text not null references users(clerk_id) on delete cascade,
  title text not null default 'Untitled',
  brief text not null default '', -- the user's first request, kept for revisions
  format project_format not null default 'SHORT',
  target_seconds integer not null default 30, -- the length meter and word budget
  speakers smallint not null default 1, -- 1, or 2 for a Host and Guest dialogue (any format)
  status project_status not null default 'DRAFT',
  script text not null default '',
  turns jsonb, -- dialogue only: [{ speaker: 'Host' | 'Guest', text }]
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

-- ── Messages ─────────────────────────────────────────────────────────────
-- The Studio chat, so reopening a project shows the conversation. Only the
-- user's requests and Timbo's replies; the agent's tool steps aren't kept.

create table messages (
  id uuid default gen_random_uuid() primary key,
  user_id text not null references users(clerk_id) on delete cascade,
  project_id uuid not null references projects(id) on delete cascade,
  role message_role not null,
  content text not null,
  created_at timestamp with time zone default now()
);

alter table messages enable row level security;

create policy "Users can manage own messages"
on messages for all
using (user_id = auth.jwt()->>'sub')
with check (user_id = auth.jwt()->>'sub');

-- ── Voices ───────────────────────────────────────────────────────────────
-- Only the user's cloned voices. Library voices live in the app code.

create table voices (
  id uuid default gen_random_uuid() primary key,
  user_id text not null references users(clerk_id) on delete cascade,
  name text not null,
  color text,
  fish_voice_id text, -- unused: Fish clones from the sample on every request
  clip_path text, -- the recorded sample in Storage: <user_id>/voices/<id>/sample.m4a, next to preview.mp3
  photo_path text, -- optional: photo.jpg in the same folder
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
  voice text not null, -- a library voice key or a voices.id (the Host's, for a dialogue)
  script text not null,
  turns jsonb, -- dialogue only: [{ speaker, voice, text }], each line with its voice
  status generation_status not null default 'PENDING',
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
  kind usage_kind not null,
  model text,
  cost_usd numeric not null default 0,
  created_at timestamp with time zone default now()
);

alter table usage_events enable row level security;

create policy "Users can manage own usage events"
on usage_events for all
using (user_id = auth.jwt()->>'sub')
with check (user_id = auth.jwt()->>'sub');

-- ── Storage: recorded MP3s and voice samples ─────────────────────────────
-- A private bucket. Each user's files live in a folder named after their Clerk
-- user id (audio/<user_id>/<generation_id>.mp3, and audio/<user_id>/voices/<voice_id>/
-- for a clone), and only they can reach it.

insert into storage.buckets (id, name, public)
values ('audio', 'audio', false)
on conflict (id) do nothing;

create policy "Users can manage own audio"
on storage.objects for all
using (bucket_id = 'audio' and (storage.foldername(name))[1] = auth.jwt()->>'sub')
with check (bucket_id = 'audio' and (storage.foldername(name))[1] = auth.jwt()->>'sub');
