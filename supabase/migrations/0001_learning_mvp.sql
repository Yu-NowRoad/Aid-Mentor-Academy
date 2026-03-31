create extension if not exists "pgcrypto";

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null,
  difficulty text not null,
  estimated_minutes integer not null default 0,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.chapters (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  slug text not null,
  title text not null,
  description text not null,
  sort_order integer not null default 0,
  estimated_minutes integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (course_id, slug)
);

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  slug text not null,
  title text not null,
  description text not null,
  lesson_type text not null default 'standard',
  sort_order integer not null default 0,
  estimated_minutes integer not null default 0,
  xp_reward integer not null default 20,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (chapter_id, slug)
);

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  question_type text not null default 'single_choice',
  prompt text not null,
  explanation_correct text not null,
  explanation_incorrect text not null,
  difficulty text not null default 'beginner',
  xp_reward integer not null default 10,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint questions_question_type_check
    check (question_type = 'single_choice')
);

create table public.lesson_steps (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  step_type text not null,
  title text not null,
  body text not null,
  media_url text,
  sort_order integer not null,
  question_id uuid references public.questions(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (lesson_id, sort_order),
  constraint lesson_steps_step_type_check
    check (step_type in ('slide', 'question')),
  constraint lesson_steps_question_required_check
    check (
      (step_type = 'question' and question_id is not null) or
      (step_type = 'slide' and question_id is null)
    )
);

create table public.question_choices (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  label text not null,
  is_correct boolean not null default false,
  sort_order integer not null,
  explanation text,
  created_at timestamptz not null default now(),
  unique (question_id, sort_order)
);

create table public.user_profiles (
  user_id uuid primary key,
  current_level integer not null default 1,
  total_xp integer not null default 0,
  current_level_xp integer not null default 0,
  streak_days integer not null default 0,
  last_studied_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  status text not null default 'not_started',
  current_step_order integer not null default 1,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (user_id, lesson_id),
  constraint user_lesson_progress_status_check
    check (status in ('not_started', 'in_progress', 'completed'))
);

create table public.user_question_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  question_id uuid not null references public.questions(id) on delete cascade,
  selected_choice_id uuid not null references public.question_choices(id) on delete restrict,
  is_correct boolean not null,
  xp_earned integer not null default 0,
  attempted_at timestamptz not null default now()
);

create table public.user_xp_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  source_type text not null,
  source_id uuid not null,
  xp_delta integer not null,
  reason text not null,
  created_at timestamptz not null default now(),
  unique (user_id, source_type, source_id),
  constraint user_xp_logs_source_type_check
    check (source_type in ('question', 'lesson'))
);

create table public.level_definitions (
  level integer primary key,
  required_total_xp integer not null unique,
  title text not null,
  unlock_message text not null
);

create index idx_chapters_course_id_sort_order on public.chapters (course_id, sort_order);
create index idx_lessons_chapter_id_sort_order on public.lessons (chapter_id, sort_order);
create index idx_questions_lesson_id on public.questions (lesson_id);
create index idx_lesson_steps_lesson_id_sort_order on public.lesson_steps (lesson_id, sort_order);
create index idx_question_choices_question_id_sort_order on public.question_choices (question_id, sort_order);
create index idx_user_lesson_progress_user_id_status on public.user_lesson_progress (user_id, status);
create index idx_user_question_attempts_user_id_question_id_attempted_at on public.user_question_attempts (user_id, question_id, attempted_at desc);
create index idx_user_xp_logs_user_id_created_at on public.user_xp_logs (user_id, created_at desc);

create trigger set_courses_updated_at before update on public.courses for each row execute function public.set_updated_at();
create trigger set_chapters_updated_at before update on public.chapters for each row execute function public.set_updated_at();
create trigger set_lessons_updated_at before update on public.lessons for each row execute function public.set_updated_at();
create trigger set_questions_updated_at before update on public.questions for each row execute function public.set_updated_at();
create trigger set_lesson_steps_updated_at before update on public.lesson_steps for each row execute function public.set_updated_at();
create trigger set_user_profiles_updated_at before update on public.user_profiles for each row execute function public.set_updated_at();
