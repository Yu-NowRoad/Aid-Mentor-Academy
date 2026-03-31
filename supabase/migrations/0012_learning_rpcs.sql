drop function if exists public.learning_update_progress(uuid, integer);
drop function if exists public.complete_learning_lesson(uuid, integer);
drop function if exists public.submit_learning_question(uuid, uuid, uuid, integer);
drop function if exists public.learning_sync_user_profile(uuid);
drop function if exists public.learning_ensure_profile(uuid);

create or replace function public.learning_ensure_profile(target_user_id uuid)
returns void
language plpgsql
security invoker
as $$
begin
  if target_user_id is null then
    raise exception using errcode = 'P0001', message = 'Authentication required';
  end if;

  insert into public.user_profiles (
    user_id,
    current_level,
    total_xp,
    current_level_xp,
    streak_days,
    created_at,
    updated_at
  )
  values (
    target_user_id,
    0,
    0,
    0,
    0,
    now(),
    now()
  )
  on conflict (user_id) do nothing;
end;
$$;

create or replace function public.learning_sync_user_profile(target_user_id uuid)
returns table (
  total_xp integer,
  current_level integer,
  current_level_xp integer,
  next_required_total_xp integer,
  next_level_xp integer,
  is_max_level boolean
)
language plpgsql
security invoker
as $$
declare
  aggregated_total_xp integer := 0;
  current_definition record;
  previous_definition record;
  next_definition record;
  xp_span integer := 10;
  level_xp integer := 0;
begin
  perform public.learning_ensure_profile(target_user_id);

  select coalesce(sum(xp_delta), 0)::integer
    into aggregated_total_xp
  from public.user_xp_logs
  where user_id = target_user_id;

  select level, required_total_xp
    into current_definition
  from public.level_definitions
  where required_total_xp <= aggregated_total_xp
  order by required_total_xp desc
  limit 1;

  if current_definition is null then
    select level, required_total_xp
      into current_definition
    from public.level_definitions
    order by required_total_xp asc
    limit 1;
  end if;

  select level, required_total_xp
    into previous_definition
  from public.level_definitions
  where required_total_xp < current_definition.required_total_xp
  order by required_total_xp desc
  limit 1;

  select level, required_total_xp
    into next_definition
  from public.level_definitions
  where required_total_xp > current_definition.required_total_xp
  order by required_total_xp asc
  limit 1;

  xp_span := coalesce(
    next_definition.required_total_xp - current_definition.required_total_xp,
    greatest(current_definition.required_total_xp - coalesce(previous_definition.required_total_xp, 0), 10)
  );
  xp_span := greatest(xp_span, 1);

  level_xp := greatest(aggregated_total_xp - current_definition.required_total_xp, 0);
  if next_definition is null then
    level_xp := least(level_xp, xp_span);
  end if;

  update public.user_profiles
  set
    total_xp = aggregated_total_xp,
    current_level = current_definition.level,
    current_level_xp = level_xp,
    updated_at = now()
  where user_id = target_user_id;

  return query
  select
    aggregated_total_xp,
    current_definition.level,
    level_xp,
    coalesce(next_definition.required_total_xp, current_definition.required_total_xp + xp_span),
    xp_span,
    next_definition is null;
end;
$$;

create or replace function public.submit_learning_question(
  lesson_id_param uuid,
  question_id_param uuid,
  selected_choice_id_param uuid,
  current_step_order_param integer default 1
)
returns jsonb
language plpgsql
security invoker
as $$
declare
  current_user_id uuid := auth.uid();
  question_record record;
  choice_record record;
  before_profile record;
  after_profile record;
  xp_earned_value integer := 0;
  inserted_rows integer := 0;
  is_correct_value boolean := false;
  leveled_up_value boolean := false;
begin
  if current_user_id is null then
    raise exception using errcode = 'P0001', message = 'Authentication required';
  end if;

  perform public.learning_ensure_profile(current_user_id);

  select id, lesson_id, prompt, explanation_correct, explanation_incorrect, xp_reward
    into question_record
  from public.questions
  where id = question_id_param
    and lesson_id = lesson_id_param;

  if question_record is null then
    raise exception using errcode = 'P0001', message = 'Question not found';
  end if;

  select id, is_correct
    into choice_record
  from public.question_choices
  where id = selected_choice_id_param
    and question_id = question_id_param;

  if choice_record is null then
    raise exception using errcode = 'P0001', message = 'Choice not found';
  end if;

  select *
    into before_profile
  from public.learning_sync_user_profile(current_user_id);

  is_correct_value := choice_record.is_correct;

  if is_correct_value then
    insert into public.user_xp_logs (
      user_id,
      source_type,
      source_id,
      xp_delta,
      reason,
      created_at
    )
    values (
      current_user_id,
      'question',
      question_id_param,
      question_record.xp_reward,
      'Question correct reward',
      now()
    )
    on conflict (user_id, source_type, source_id) do nothing;

    get diagnostics inserted_rows = row_count;

    if inserted_rows > 0 then
      xp_earned_value := question_record.xp_reward;
    end if;
  end if;

  insert into public.user_question_attempts (
    user_id,
    question_id,
    selected_choice_id,
    is_correct,
    xp_earned,
    attempted_at
  )
  values (
    current_user_id,
    question_id_param,
    selected_choice_id_param,
    is_correct_value,
    xp_earned_value,
    now()
  );

  insert into public.user_lesson_progress (
    user_id,
    lesson_id,
    status,
    current_step_order,
    updated_at
  )
  values (
    current_user_id,
    lesson_id_param,
    'in_progress',
    greatest(coalesce(current_step_order_param, 1), 1),
    now()
  )
  on conflict (user_id, lesson_id) do update
  set
    status = case
      when public.user_lesson_progress.status = 'completed' then 'completed'
      else 'in_progress'
    end,
    current_step_order = greatest(excluded.current_step_order, public.user_lesson_progress.current_step_order),
    updated_at = now();

  update public.user_profiles
  set
    last_studied_at = now(),
    updated_at = now()
  where user_id = current_user_id;

  select *
    into after_profile
  from public.learning_sync_user_profile(current_user_id);

  leveled_up_value := xp_earned_value > 0 and after_profile.current_level > before_profile.current_level;

  return jsonb_build_object(
    'isCorrect', is_correct_value,
    'explanation', case
      when is_correct_value then question_record.explanation_correct
      else question_record.explanation_incorrect
    end,
    'xpEarned', xp_earned_value,
    'leveledUp', leveled_up_value,
    'newLevel', case when leveled_up_value then after_profile.current_level else null end,
    'nextStepOrder', greatest(coalesce(current_step_order_param, 1), 1) + 1,
    'totalXp', after_profile.total_xp,
    'currentLevel', after_profile.current_level,
    'currentLevelXp', after_profile.current_level_xp,
    'nextRequiredTotalXp', after_profile.next_required_total_xp,
    'nextLevelXp', after_profile.next_level_xp,
    'isMaxLevel', after_profile.is_max_level
  );
end;
$$;

create or replace function public.complete_learning_lesson(
  lesson_id_param uuid,
  current_step_order_param integer default 1
)
returns jsonb
language plpgsql
security invoker
as $$
declare
  current_user_id uuid := auth.uid();
  lesson_record record;
  course_record record;
  after_profile record;
  xp_earned_value integer := 0;
  inserted_rows integer := 0;
  total_lessons_count integer := 0;
  completed_lessons_count integer := 0;
  chapter_completed_value boolean := false;
  next_lesson_id uuid;
  chapter_completion_href_value text := null;
  next_lesson_href_value text := null;
  return_to_course_href_value text := null;
begin
  if current_user_id is null then
    raise exception using errcode = 'P0001', message = 'Authentication required';
  end if;

  perform public.learning_ensure_profile(current_user_id);

  select
    lessons.id,
    lessons.chapter_id,
    lessons.sort_order,
    lessons.xp_reward,
    chapters.slug as chapter_slug,
    chapters.course_id
    into lesson_record
  from public.lessons
  join public.chapters on chapters.id = lessons.chapter_id
  where lessons.id = lesson_id_param;

  if lesson_record is null then
    raise exception using errcode = 'P0001', message = 'Lesson not found';
  end if;

  insert into public.user_lesson_progress (
    user_id,
    lesson_id,
    status,
    current_step_order,
    completed_at,
    updated_at
  )
  values (
    current_user_id,
    lesson_id_param,
    'completed',
    greatest(coalesce(current_step_order_param, 1), 1),
    now(),
    now()
  )
  on conflict (user_id, lesson_id) do update
  set
    status = 'completed',
    current_step_order = greatest(excluded.current_step_order, public.user_lesson_progress.current_step_order),
    completed_at = coalesce(public.user_lesson_progress.completed_at, excluded.completed_at),
    updated_at = now();

  insert into public.user_xp_logs (
    user_id,
    source_type,
    source_id,
    xp_delta,
    reason,
    created_at
  )
  values (
    current_user_id,
    'lesson',
    lesson_id_param,
    lesson_record.xp_reward,
    'Lesson completion reward',
    now()
  )
  on conflict (user_id, source_type, source_id) do nothing;

  get diagnostics inserted_rows = row_count;

  if inserted_rows > 0 then
    xp_earned_value := lesson_record.xp_reward;
  end if;

  update public.user_profiles
  set
    last_studied_at = now(),
    updated_at = now()
  where user_id = current_user_id;

  select *
    into after_profile
  from public.learning_sync_user_profile(current_user_id);

  select count(*)
    into total_lessons_count
  from public.lessons
  where chapter_id = lesson_record.chapter_id;

  select count(*)
    into completed_lessons_count
  from public.user_lesson_progress
  where user_id = current_user_id
    and lesson_id in (
      select id from public.lessons where chapter_id = lesson_record.chapter_id
    )
    and status = 'completed';

  chapter_completed_value := total_lessons_count > 0 and completed_lessons_count = total_lessons_count;

  select slug
    into course_record
  from public.courses
  where id = lesson_record.course_id;

  if chapter_completed_value and course_record is not null then
    chapter_completion_href_value := '/courses/' || course_record.slug || '/chapters/' || lesson_record.chapter_slug || '/complete';
  end if;

  if not chapter_completed_value and course_record is not null then
    select id
      into next_lesson_id
    from public.lessons
    where chapter_id = lesson_record.chapter_id
      and sort_order > lesson_record.sort_order
    order by sort_order asc
    limit 1;

    if next_lesson_id is not null then
      next_lesson_href_value := '/learn/' || next_lesson_id::text;
    else
      return_to_course_href_value := '/courses/' || course_record.slug || '#chapter-' || lesson_record.chapter_slug;
    end if;
  end if;

  return jsonb_build_object(
    'lessonCompleted', true,
    'xpEarned', xp_earned_value,
    'chapterCompleted', chapter_completed_value,
    'chapterCompletionHref', chapter_completion_href_value,
    'nextLessonHref', next_lesson_href_value,
    'returnToCourseHref', return_to_course_href_value,
    'totalXp', after_profile.total_xp,
    'currentLevel', after_profile.current_level,
    'currentLevelXp', after_profile.current_level_xp,
    'nextRequiredTotalXp', after_profile.next_required_total_xp,
    'nextLevelXp', after_profile.next_level_xp,
    'isMaxLevel', after_profile.is_max_level
  );
end;
$$;

create or replace function public.learning_update_progress(
  lesson_id_param uuid,
  current_step_order_param integer
)
returns jsonb
language plpgsql
security invoker
as $$
declare
  current_user_id uuid := auth.uid();
begin
  if current_user_id is null then
    raise exception using errcode = 'P0001', message = 'Authentication required';
  end if;

  perform public.learning_ensure_profile(current_user_id);

  insert into public.user_lesson_progress (
    user_id,
    lesson_id,
    status,
    current_step_order,
    updated_at
  )
  values (
    current_user_id,
    lesson_id_param,
    'in_progress',
    greatest(coalesce(current_step_order_param, 1), 1),
    now()
  )
  on conflict (user_id, lesson_id) do update
  set
    status = case
      when public.user_lesson_progress.status = 'completed' then 'completed'
      else 'in_progress'
    end,
    current_step_order = greatest(excluded.current_step_order, public.user_lesson_progress.current_step_order),
    updated_at = now();

  update public.user_profiles
  set
    last_studied_at = now(),
    updated_at = now()
  where user_id = current_user_id;

  return jsonb_build_object('ok', true);
end;
$$;

grant execute on function public.learning_ensure_profile(uuid) to authenticated;
grant execute on function public.learning_sync_user_profile(uuid) to authenticated;
grant execute on function public.submit_learning_question(uuid, uuid, uuid, integer) to authenticated;
grant execute on function public.complete_learning_lesson(uuid, integer) to authenticated;
grant execute on function public.learning_update_progress(uuid, integer) to authenticated;
