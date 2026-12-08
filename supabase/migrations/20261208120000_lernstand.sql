-- Saarcode M5: Lernstand pro Person und Kurs.
-- Im Supabase-Dashboard unter „SQL Editor“ ausführen (oder mit der Supabase CLI: supabase db push).
-- Zugriff nur über den Saarcode-Server (Secret Key). Row Level Security ist an und es gibt
-- bewusst keine Policies: mit dem öffentlichen Schlüssel kann niemand etwas lesen oder schreiben.

create table if not exists public.learners (
  id               uuid primary key default gen_random_uuid(),
  -- Wer: LTI-Plattform (Moodle-URL, „iss“) + Nutzer-ID dort („sub“). Kein Name, keine E-Mail.
  platform         text not null check (length(platform) between 1 and 300),
  platform_user_id text not null check (length(platform_user_id) between 1 and 255),
  created_at       timestamptz not null default now(),
  last_seen_at     timestamptz not null default now(),
  unique (platform, platform_user_id)
);

create table if not exists public.learning_states (
  learner_id uuid not null references public.learners (id) on delete cascade,
  course_id  text not null check (course_id ~ '^[a-z0-9-]{1,80}$'),
  -- Gleiche Form wie im Browser (src/lib/lernstand-sync.ts), vom Server geprüft.
  chapters   jsonb not null default '{}'::jsonb check (jsonb_typeof(chapters) = 'object'),
  cards      jsonb not null default '{}'::jsonb check (jsonb_typeof(cards) = 'object'),
  exercises  jsonb not null default '{}'::jsonb check (jsonb_typeof(exercises) = 'object'),
  exams      jsonb not null default '[]'::jsonb check (jsonb_typeof(exams) = 'array'),
  updated_at timestamptz not null default now(),
  primary key (learner_id, course_id)
);

alter table public.learners enable row level security;
alter table public.learning_states enable row level security;

-- Für die Auswertung (Evaluation): Stand pro Kurs ohne Personenbezug, z. B.
--   select course_id, count(*) as personen,
--          avg((select count(*) from jsonb_object_keys(chapters))) as kapitel_im_schnitt
--   from public.learning_states group by course_id;
