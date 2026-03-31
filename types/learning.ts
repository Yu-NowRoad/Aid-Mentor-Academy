export type LessonStatus = "not_started" | "in_progress" | "completed";
export type StepType = "slide" | "question";

export type QuestionChoice = {
  id: string;
  label: string;
  isCorrect: boolean;
  sortOrder: number;
};

export type Question = {
  id: string;
  prompt: string;
  choices: QuestionChoice[];
};

export type LearningStep = {
  id: string;
  sortOrder: number;
  stepType: StepType;
  title: string;
  body: string;
  question?: Question;
};

export type LearningLesson = {
  id: string;
  slug: string;
  title: string;
  description: string;
  chapterTitle: string;
  currentStepOrder: number;
  userState: {
    currentLevel: number;
    totalXp: number;
  };
  steps: LearningStep[];
};

export type CourseSummary = {
  id: string;
  slug: string;
  title: string;
  description: string;
  difficultyLabel: string;
  estimatedMinutes: number;
  progressPercent: number;
  resumeHref: string;
};

export type CourseDetail = CourseSummary & {
  chapters: {
    id: string;
    slug: string;
    title: string;
    description: string;
    progressPercent: number;
    lessons: {
      id: string;
      slug: string;
      title: string;
      description: string;
      estimatedMinutes: number;
      xpReward: number;
      status: LessonStatus;
    }[];
  }[];
};

export type HomeProgress = {
  currentLevel: number;
  totalXp: number;
  currentLevelXp: number;
  nextLevelXp: number;
  nextRequiredTotalXp: number;
  isMaxLevel: boolean;
  streakDays: number;
  resumeHref: string;
  inProgressLesson: {
    lessonId: string;
    lessonTitle: string;
    currentStepOrder: number;
  } | null;
};

export type SubmitResult = {
  isCorrect: boolean;
  explanation: string;
  xpEarned: number;
  leveledUp: boolean;
  newLevel: number | null;
  nextStepOrder: number | null;
  totalXp: number;
  currentLevel: number;
  currentLevelXp: number;
  nextRequiredTotalXp: number;
  nextLevelXp: number;
  isMaxLevel: boolean;
};

export type LessonCompleteResult = {
  lessonCompleted: boolean;
  xpEarned: number;
  chapterCompleted: boolean;
  chapterCompletionHref?: string | null;
  nextLessonHref?: string | null;
  returnToCourseHref?: string | null;
  totalXp: number;
  currentLevel: number;
  currentLevelXp: number;
  nextRequiredTotalXp: number;
  nextLevelXp: number;
  isMaxLevel: boolean;
};

export type LevelDefinition = {
  level: number;
  requiredTotalXp: number;
  title: string;
  unlockMessage: string;
};

export type ChapterCompletionSummary = {
  courseSlug: string;
  courseTitle: string;
  chapterSlug: string;
  chapterTitle: string;
  chapterDescription: string;
  correctAnswers: number;
  totalQuestions: number;
  accuracyPercent: number;
  earnedXp: number;
  completedLessonCount: number;
  totalLessonCount: number;
  nextChapter:
    | {
        slug: string;
        title: string;
        href: string;
      }
    | null;
  courseDetailHref: string;
};
