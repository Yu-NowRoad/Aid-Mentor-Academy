alter table public.user_profiles
  add constraint user_profiles_user_id_fkey
  foreign key (user_id) references auth.users(id) on delete cascade;

alter table public.user_lesson_progress
  add constraint user_lesson_progress_user_id_fkey
  foreign key (user_id) references auth.users(id) on delete cascade;

alter table public.user_question_attempts
  add constraint user_question_attempts_user_id_fkey
  foreign key (user_id) references auth.users(id) on delete cascade;

alter table public.user_xp_logs
  add constraint user_xp_logs_user_id_fkey
  foreign key (user_id) references auth.users(id) on delete cascade;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.user_profiles (user_id, current_level, total_xp, current_level_xp, streak_days)
  values (new.id, 1, 0, 0, 0)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.courses enable row level security;
alter table public.chapters enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_steps enable row level security;
alter table public.questions enable row level security;
alter table public.question_choices enable row level security;
alter table public.level_definitions enable row level security;
alter table public.user_profiles enable row level security;
alter table public.user_lesson_progress enable row level security;
alter table public.user_question_attempts enable row level security;
alter table public.user_xp_logs enable row level security;

create policy "authenticated can read courses"
on public.courses
for select
to authenticated
using (is_published = true);

create policy "authenticated can read chapters"
on public.chapters
for select
to authenticated
using (true);

create policy "authenticated can read lessons"
on public.lessons
for select
to authenticated
using (true);

create policy "authenticated can read lesson steps"
on public.lesson_steps
for select
to authenticated
using (true);

create policy "authenticated can read questions"
on public.questions
for select
to authenticated
using (true);

create policy "authenticated can read choices"
on public.question_choices
for select
to authenticated
using (true);

create policy "authenticated can read level definitions"
on public.level_definitions
for select
to authenticated
using (true);

create policy "users can read own profile"
on public.user_profiles
for select
to authenticated
using (auth.uid() = user_id);

create policy "users can insert own profile"
on public.user_profiles
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "users can update own profile"
on public.user_profiles
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "users can read own lesson progress"
on public.user_lesson_progress
for select
to authenticated
using (auth.uid() = user_id);

create policy "users can insert own lesson progress"
on public.user_lesson_progress
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "users can update own lesson progress"
on public.user_lesson_progress
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "users can read own attempts"
on public.user_question_attempts
for select
to authenticated
using (auth.uid() = user_id);

create policy "users can insert own attempts"
on public.user_question_attempts
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "users can read own xp logs"
on public.user_xp_logs
for select
to authenticated
using (auth.uid() = user_id);

create policy "users can insert own xp logs"
on public.user_xp_logs
for insert
to authenticated
with check (auth.uid() = user_id);
