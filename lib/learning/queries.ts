import {
  ChapterCompletionSummary,
  CourseDetail,
  CourseSummary,
  LearningLesson,
  LessonStatus,
} from "@/types/learning";

import {
  ensureUserProfile,
  getCurrentLearningUserId,
  getLearningSupabase,
  getLevelDefinitions,
  resolveLevelProgress,
  syncUserProfileXp,
} from "./supabase";
import { wrapLearningError } from "./errors";

type CourseRow = {
  id: string;
  slug: string;
  title: string;
  description: string;
  difficulty: string;
  estimated_minutes: number;
};

type ChapterRow = {
  id: string;
  course_id: string;
  slug: string;
  title: string;
  description: string;
  estimated_minutes: number;
  sort_order: number;
};

type LessonRow = {
  id: string;
  chapter_id: string;
  slug: string;
  title: string;
  description: string;
  estimated_minutes: number;
  xp_reward: number;
  sort_order: number;
};

type LessonProgressRow = {
  lesson_id: string;
  status: LessonStatus;
  current_step_order: number;
  updated_at: string;
};

type LessonStepRow = {
  id: string;
  lesson_id: string;
  step_type: "slide" | "question";
  title: string;
  body: string;
  sort_order: number;
  question_id: string | null;
};

type QuestionRow = {
  id: string;
  lesson_id: string;
  prompt: string;
  explanation_correct: string;
  explanation_incorrect: string;
  xp_reward: number;
};

type ChoiceRow = {
  id: string;
  question_id: string;
  label: string;
  is_correct: boolean;
  sort_order: number;
};

type UserProfileRow = {
  current_level: number;
  total_xp: number;
  current_level_xp: number;
  streak_days: number;
};

function toDifficultyLabel(difficulty: string) {
  if (difficulty === "beginner") {
    return "初級";
  }

  if (difficulty === "intermediate") {
    return "中級";
  }

  return "上級";
}

function calculateProgressPercent(completedCount: number, totalCount: number) {
  if (totalCount === 0) {
    return 0;
  }

  return Math.round((completedCount / totalCount) * 100);
}

function trimTrailingSummaryStep(stepRows: LessonStepRow[]) {
  const lastQuestionIndex = stepRows.findLastIndex((step) => step.step_type === "question");

  if (lastQuestionIndex === -1) {
    return stepRows;
  }

  const lastStep = stepRows.at(-1);

  if (!lastStep || lastStep.step_type !== "slide" || lastQuestionIndex !== stepRows.length - 2) {
    return stepRows;
  }

  return stepRows.slice(0, -1);
}

function keepSingleQuestionStep(stepRows: LessonStepRow[]) {
  const firstQuestionIndex = stepRows.findIndex((step) => step.step_type === "question");

  if (firstQuestionIndex === -1) {
    return stepRows;
  }

  return stepRows.filter((step, index) => step.step_type === "slide" || index === firstQuestionIndex);
}

function moveQuestionToLessonEnd(stepRows: LessonStepRow[]) {
  const questionStep = stepRows.find((step) => step.step_type === "question");

  if (!questionStep) {
    return stepRows;
  }

  const slideSteps = stepRows.filter((step) => step.step_type === "slide");
  return [...slideSteps, questionStep];
}

async function getLearningContext() {
  const supabase = await getLearningSupabase();
  const userId = await getCurrentLearningUserId();
  await ensureUserProfile(userId);
  const profile = await syncUserProfileXp(userId);

  return {
    supabase,
    userId,
    profile,
  };
}

async function getPublishedCourseRows() {
  const supabase = await getLearningSupabase();
  const { data, error } = await supabase
    .from("courses")
    .select("id, slug, title, description, difficulty, estimated_minutes")
    .eq("is_published", true)
    .order("sort_order", { ascending: true });

  if (error) {
    wrapLearningError("courses.select_published", error);
  }

  return (data ?? []) as CourseRow[];
}

export async function getHomeProgress() {
  const { supabase, userId, profile } = await getLearningContext();
  const levels = await getLevelDefinitions();

  const [inProgressResponse, firstLessonResponse, profileResponse] = await Promise.all([
    supabase
      .from("user_lesson_progress")
      .select("lesson_id, current_step_order, updated_at")
      .eq("user_id", userId)
      .eq("status", "in_progress")
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("lessons")
      .select("id, title")
      .order("sort_order", { ascending: true })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("user_profiles")
      .select("current_level, total_xp, current_level_xp, streak_days")
      .eq("user_id", userId)
      .maybeSingle(),
  ]);

  if (inProgressResponse.error) {
    wrapLearningError("home.user_lesson_progress_in_progress", inProgressResponse.error);
  }
  if (firstLessonResponse.error) {
    wrapLearningError("home.lessons_first", firstLessonResponse.error);
  }
  if (profileResponse.error) {
    wrapLearningError("home.user_profiles", profileResponse.error);
  }

  let inProgressLesson = null;

  if (inProgressResponse.data) {
    const lessonResponse = await supabase
      .from("lessons")
      .select("id, title")
      .eq("id", inProgressResponse.data.lesson_id)
      .maybeSingle();

    if (lessonResponse.error) {
      wrapLearningError("home.lesson_title_by_id", lessonResponse.error);
    }

    if (lessonResponse.data) {
      inProgressLesson = {
        lessonId: lessonResponse.data.id,
        lessonTitle: lessonResponse.data.title,
        currentStepOrder: inProgressResponse.data.current_step_order,
      };
    }
  }

  const fallbackLesson = firstLessonResponse.data
    ? {
        lessonId: firstLessonResponse.data.id,
        lessonTitle: firstLessonResponse.data.title,
        currentStepOrder: 1,
      }
    : null;

  const userProfile = (profileResponse.data ?? {
    current_level: profile.currentLevel,
    total_xp: profile.totalXp,
    current_level_xp: profile.currentLevelXp,
    streak_days: 0,
  }) as UserProfileRow;

  const levelProgress = resolveLevelProgress(levels, userProfile.total_xp);
  const resumeLesson = inProgressLesson ?? fallbackLesson;

  return {
    currentLevel: levelProgress.currentLevel,
    totalXp: userProfile.total_xp,
    currentLevelXp: levelProgress.currentLevelXp,
    nextLevelXp: levelProgress.nextLevelXp,
    nextRequiredTotalXp: levelProgress.nextRequiredTotalXp,
    isMaxLevel: levelProgress.isMaxLevel,
    streakDays: userProfile.streak_days,
    resumeHref: resumeLesson ? `/learn/${resumeLesson.lessonId}` : "/courses",
    inProgressLesson: resumeLesson,
  };
}

export async function getCourses(): Promise<CourseSummary[]> {
  const { supabase, userId } = await getLearningContext();
  const courses = await getPublishedCourseRows();

  if (courses.length === 0) {
    return [];
  }

  const courseIds = courses.map((course) => course.id);
  const { data: chaptersData, error: chaptersError } = await supabase
    .from("chapters")
    .select("id, course_id")
    .in("course_id", courseIds);

  if (chaptersError) {
    wrapLearningError("courses.chapters_by_course", chaptersError);
  }

  const chapterIds = (chaptersData ?? []).map((chapter) => chapter.id);

  const { data: lessonsData, error: lessonsError } = await supabase
    .from("lessons")
    .select("id, chapter_id")
    .in("chapter_id", chapterIds.length > 0 ? chapterIds : ["00000000-0000-0000-0000-000000000000"]);

  if (lessonsError) {
    wrapLearningError("courses.lessons_by_chapters", lessonsError);
  }

  const lessonIds = (lessonsData ?? []).map((lesson) => lesson.id);
  const { data: lessonProgressData, error: lessonProgressError } = await supabase
    .from("user_lesson_progress")
    .select("lesson_id, status, updated_at")
    .eq("user_id", userId)
    .in("lesson_id", lessonIds.length > 0 ? lessonIds : ["00000000-0000-0000-0000-000000000000"]);

  if (lessonProgressError) {
    wrapLearningError("courses.user_lesson_progress", lessonProgressError);
  }

  const latestLesson = [...((lessonProgressData ?? []) as LessonProgressRow[])]
    .sort((left, right) => right.updated_at.localeCompare(left.updated_at))[0];

  const chapterRows = (chaptersData ?? []) as { id: string; course_id: string }[];
  const lessonsByChapter = new Map<string, string[]>();

  for (const lesson of (lessonsData ?? []) as { id: string; chapter_id: string }[]) {
    const list = lessonsByChapter.get(lesson.chapter_id) ?? [];
    list.push(lesson.id);
    lessonsByChapter.set(lesson.chapter_id, list);
  }

  const progressByLessonId = new Map(
    ((lessonProgressData ?? []) as LessonProgressRow[]).map((row) => [row.lesson_id, row]),
  );

  return courses.map((course) => {
    const courseChapterIds = chapterRows
      .filter((chapter) => chapter.course_id === course.id)
      .map((chapter) => chapter.id);
    const courseLessonIds = courseChapterIds.flatMap((chapterId) => lessonsByChapter.get(chapterId) ?? []);
    const completedLessons = courseLessonIds.filter(
      (lessonId) => progressByLessonId.get(lessonId)?.status === "completed",
    ).length;

    return {
      id: course.id,
      slug: course.slug,
      title: course.title,
      description: course.description,
      difficultyLabel: toDifficultyLabel(course.difficulty),
      estimatedMinutes: course.estimated_minutes,
      progressPercent: calculateProgressPercent(completedLessons, courseLessonIds.length),
      resumeHref: latestLesson ? `/learn/${latestLesson.lesson_id}` : courseLessonIds[0] ? `/learn/${courseLessonIds[0]}` : `/courses/${course.slug}`,
    };
  });
}

export async function getCourseBySlug(slug: string): Promise<CourseDetail | null> {
  const { supabase, userId } = await getLearningContext();
  const { data: courseData, error: courseError } = await supabase
    .from("courses")
    .select("id, slug, title, description, difficulty, estimated_minutes")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  if (courseError) {
    wrapLearningError("course_detail.course_by_slug", courseError);
  }

  if (!courseData) {
    return null;
  }

  const { data: chaptersData, error: chaptersError } = await supabase
    .from("chapters")
    .select("id, course_id, slug, title, description, estimated_minutes, sort_order")
    .eq("course_id", courseData.id)
    .order("sort_order", { ascending: true });

  if (chaptersError) {
    wrapLearningError("course_detail.chapters_by_course", chaptersError);
  }

  const chapterIds = ((chaptersData ?? []) as ChapterRow[]).map((chapter) => chapter.id);
  const { data: lessonsData, error: lessonsError } = await supabase
    .from("lessons")
    .select("id, chapter_id, slug, title, description, estimated_minutes, xp_reward, sort_order")
    .in("chapter_id", chapterIds.length > 0 ? chapterIds : ["00000000-0000-0000-0000-000000000000"])
    .order("sort_order", { ascending: true });

  if (lessonsError) {
    wrapLearningError("course_detail.lessons_by_chapter", lessonsError);
  }

  const lessonIds = ((lessonsData ?? []) as LessonRow[]).map((lesson) => lesson.id);
  const { data: progressData, error: progressError } = await supabase
    .from("user_lesson_progress")
    .select("lesson_id, status, current_step_order, updated_at")
    .eq("user_id", userId)
    .in("lesson_id", lessonIds.length > 0 ? lessonIds : ["00000000-0000-0000-0000-000000000000"]);

  if (progressError) {
    wrapLearningError("course_detail.user_lesson_progress", progressError);
  }

  const progressByLessonId = new Map(
    ((progressData ?? []) as LessonProgressRow[]).map((row) => [row.lesson_id, row]),
  );
  const latestLesson = [...progressByLessonId.values()].sort((left, right) =>
    right.updated_at.localeCompare(left.updated_at),
  )[0];

  const chapterRows = (chaptersData ?? []) as ChapterRow[];
  const lessonRows = (lessonsData ?? []) as LessonRow[];
  const completedLessons = lessonRows.filter(
    (lesson) => progressByLessonId.get(lesson.id)?.status === "completed",
  ).length;

  return {
    id: courseData.id,
    slug: courseData.slug,
    title: courseData.title,
    description: courseData.description,
    difficultyLabel: toDifficultyLabel(courseData.difficulty),
    estimatedMinutes: courseData.estimated_minutes,
    progressPercent: calculateProgressPercent(completedLessons, lessonRows.length),
    resumeHref: latestLesson ? `/learn/${latestLesson.lesson_id}` : lessonRows[0] ? `/learn/${lessonRows[0].id}` : `/courses/${courseData.slug}`,
    chapters: chapterRows.map((chapter) => {
      const chapterLessons = lessonRows.filter((lesson) => lesson.chapter_id === chapter.id);
      const chapterCompletedCount = chapterLessons.filter(
        (lesson) => progressByLessonId.get(lesson.id)?.status === "completed",
      ).length;

      return {
        id: chapter.id,
        slug: chapter.slug,
        title: chapter.title,
        description: chapter.description,
        progressPercent: calculateProgressPercent(chapterCompletedCount, chapterLessons.length),
        lessons: chapterLessons.map((lesson) => ({
          id: lesson.id,
          slug: lesson.slug,
          title: lesson.title,
          description: lesson.description,
          estimatedMinutes: lesson.estimated_minutes,
          xpReward: lesson.xp_reward,
          status: progressByLessonId.get(lesson.id)?.status ?? "not_started",
        })),
      };
    }),
  };
}

export async function getLessonById(lessonId: string): Promise<LearningLesson | null> {
  const { supabase, userId, profile } = await getLearningContext();
  const { data: lessonData, error: lessonError } = await supabase
    .from("lessons")
    .select("id, chapter_id, slug, title, description, xp_reward")
    .eq("id", lessonId)
    .maybeSingle();

  if (lessonError) {
    wrapLearningError("lesson.lesson_by_id", lessonError);
  }

  if (!lessonData) {
    return null;
  }

  const [chapterResponse, stepsResponse, progressResponse] = await Promise.all([
    supabase.from("chapters").select("title").eq("id", lessonData.chapter_id).maybeSingle(),
    supabase
      .from("lesson_steps")
      .select("id, lesson_id, step_type, title, body, sort_order, question_id")
      .eq("lesson_id", lessonId)
      .order("sort_order", { ascending: true }),
    supabase
      .from("user_lesson_progress")
      .select("current_step_order, status")
      .eq("user_id", userId)
      .eq("lesson_id", lessonId)
      .maybeSingle(),
  ]);

  if (chapterResponse.error) {
    wrapLearningError("lesson.chapter_title", chapterResponse.error);
  }
  if (stepsResponse.error) {
    wrapLearningError("lesson.lesson_steps", stepsResponse.error);
  }
  if (progressResponse.error) {
    wrapLearningError("lesson.user_lesson_progress", progressResponse.error);
  }

  const stepRows = keepSingleQuestionStep(
    trimTrailingSummaryStep((stepsResponse.data ?? []) as LessonStepRow[]),
  );
  const orderedStepRows = moveQuestionToLessonEnd(stepRows);
  const questionIds = orderedStepRows
    .map((step) => step.question_id)
    .filter((questionId): questionId is string => Boolean(questionId));

  const [questionsResponse, choicesResponse] = await Promise.all([
    supabase
      .from("questions")
      .select("id, lesson_id, prompt, explanation_correct, explanation_incorrect, xp_reward")
      .in("id", questionIds.length > 0 ? questionIds : ["00000000-0000-0000-0000-000000000000"]),
    supabase
      .from("question_choices")
      .select("id, question_id, label, is_correct, sort_order")
      .in("question_id", questionIds.length > 0 ? questionIds : ["00000000-0000-0000-0000-000000000000"])
      .order("sort_order", { ascending: true }),
  ]);

  if (questionsResponse.error) {
    wrapLearningError("lesson.questions_by_ids", questionsResponse.error);
  }
  if (choicesResponse.error) {
    wrapLearningError("lesson.question_choices", choicesResponse.error);
  }

  const questionsById = new Map(
    ((questionsResponse.data ?? []) as QuestionRow[]).map((question) => [question.id, question]),
  );
  const choicesByQuestionId = new Map<string, ChoiceRow[]>();

  for (const choice of (choicesResponse.data ?? []) as ChoiceRow[]) {
    const list = choicesByQuestionId.get(choice.question_id) ?? [];
    list.push(choice);
    choicesByQuestionId.set(choice.question_id, list);
  }

  return {
    id: lessonData.id,
    slug: lessonData.slug,
    title: lessonData.title,
    description: lessonData.description,
    chapterTitle: chapterResponse.data?.title ?? "",
    currentStepOrder: Math.min(progressResponse.data?.current_step_order ?? 1, orderedStepRows.length || 1),
    userState: {
      currentLevel: profile.currentLevel,
      totalXp: profile.totalXp,
    },
    steps: orderedStepRows.map((step) => {
      const question = step.question_id ? questionsById.get(step.question_id) : null;

      return {
        id: step.id,
        sortOrder: step.sort_order,
        stepType: step.step_type,
        title: step.title,
        body: step.body,
        question: question
          ? {
              id: question.id,
              prompt: question.prompt,
              choices: (choicesByQuestionId.get(question.id) ?? []).map((choice) => ({
                id: choice.id,
                label: choice.label,
                isCorrect: choice.is_correct,
                sortOrder: choice.sort_order,
              })),
            }
          : undefined,
      };
    }),
  };
}

export async function getChapterCompletionSummary(
  courseSlug: string,
  chapterSlug: string,
): Promise<ChapterCompletionSummary | null> {
  const { supabase, userId } = await getLearningContext();

  const { data: course, error: courseError } = await supabase
    .from("courses")
    .select("id, slug, title")
    .eq("slug", courseSlug)
    .eq("is_published", true)
    .maybeSingle();

  if (courseError) {
    wrapLearningError("chapter_complete.course_by_slug", courseError);
  }

  if (!course) {
    return null;
  }

  const { data: chapters, error: chaptersError } = await supabase
    .from("chapters")
    .select("id, course_id, slug, title, description, sort_order")
    .eq("course_id", course.id)
    .order("sort_order", { ascending: true });

  if (chaptersError) {
    wrapLearningError("chapter_complete.chapters_by_course", chaptersError);
  }

  const chapterRows = (chapters ?? []) as ChapterRow[];
  const chapter = chapterRows.find((row) => row.slug === chapterSlug);

  if (!chapter) {
    return null;
  }

  const nextChapter = chapterRows.find((row) => row.sort_order > chapter.sort_order) ?? null;

  const { data: lessons, error: lessonsError } = await supabase
    .from("lessons")
    .select("id, chapter_id, title, sort_order")
    .eq("chapter_id", chapter.id)
    .order("sort_order", { ascending: true });

  if (lessonsError) {
    wrapLearningError("chapter_complete.lessons_by_chapter", lessonsError);
  }

  const lessonRows = (lessons ?? []) as { id: string; chapter_id: string; title: string; sort_order: number }[];
  const lessonIds = lessonRows.map((lesson) => lesson.id);

  const [progressResponse, questionResponse] = await Promise.all([
    supabase
      .from("user_lesson_progress")
      .select("lesson_id, status")
      .eq("user_id", userId)
      .in("lesson_id", lessonIds.length ? lessonIds : ["00000000-0000-0000-0000-000000000000"]),
    supabase
      .from("questions")
      .select("id, lesson_id")
      .in("lesson_id", lessonIds.length ? lessonIds : ["00000000-0000-0000-0000-000000000000"]),
  ]);

  if (progressResponse.error) {
    wrapLearningError("chapter_complete.user_lesson_progress", progressResponse.error);
  }
  if (questionResponse.error) {
    wrapLearningError("chapter_complete.questions_by_lesson", questionResponse.error);
  }

  const questionRows = (questionResponse.data ?? []) as { id: string; lesson_id: string }[];
  const questionIds = questionRows.map((question) => question.id);

  const [attemptsResponse, xpLogsResponse] = await Promise.all([
    supabase
      .from("user_question_attempts")
      .select("question_id, is_correct, attempted_at")
      .eq("user_id", userId)
      .in("question_id", questionIds.length ? questionIds : ["00000000-0000-0000-0000-000000000000"])
      .order("attempted_at", { ascending: false }),
    supabase.from("user_xp_logs").select("source_type, source_id, xp_delta").eq("user_id", userId),
  ]);

  if (attemptsResponse.error) {
    wrapLearningError("chapter_complete.user_question_attempts", attemptsResponse.error);
  }
  if (xpLogsResponse.error) {
    wrapLearningError("chapter_complete.user_xp_logs", xpLogsResponse.error);
  }

  const latestAttemptByQuestion = new Map<string, boolean>();
  for (const attempt of (attemptsResponse.data ?? []) as {
    question_id: string;
    is_correct: boolean;
    attempted_at: string;
  }[]) {
    if (!latestAttemptByQuestion.has(attempt.question_id)) {
      latestAttemptByQuestion.set(attempt.question_id, attempt.is_correct);
    }
  }

  const correctAnswers = questionIds.filter((questionId) => latestAttemptByQuestion.get(questionId))
    .length;
  const totalQuestions = questionIds.length;

  const chapterSourceIds = new Set<string>([...lessonIds, ...questionIds]);
  const earnedXp = ((xpLogsResponse.data ?? []) as {
    source_type: string;
    source_id: string;
    xp_delta: number;
  }[])
    .filter((row) => chapterSourceIds.has(row.source_id))
    .reduce((sum, row) => sum + row.xp_delta, 0);

  const completedLessonCount = ((progressResponse.data ?? []) as {
    lesson_id: string;
    status: LessonStatus;
  }[]).filter((row) => row.status === "completed").length;

  return {
    courseSlug: course.slug,
    courseTitle: course.title,
    chapterSlug: chapter.slug,
    chapterTitle: chapter.title,
    chapterDescription: chapter.description,
    correctAnswers,
    totalQuestions,
    accuracyPercent: totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0,
    earnedXp,
    completedLessonCount,
    totalLessonCount: lessonRows.length,
    nextChapter: nextChapter
      ? {
          slug: nextChapter.slug,
          title: nextChapter.title,
          href: `/courses/${course.slug}#chapter-${nextChapter.slug}`,
        }
      : null,
    courseDetailHref: `/courses/${course.slug}`,
  };
}
