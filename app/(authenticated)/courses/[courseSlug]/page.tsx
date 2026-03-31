import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock3, PlayCircle } from "lucide-react";
import { notFound } from "next/navigation";

import { DataStateCard } from "@/components/learning/DataStateCard";
import { ProgressBar } from "@/components/learning/ProgressBar";
import { SectionHeading } from "@/components/learning/SectionHeading";
import { getLearningErrorSummary } from "@/lib/learning/errors";
import { getCourseBySlug } from "@/lib/learning/queries";

export const dynamic = "force-dynamic";

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ courseSlug: string }>;
}) {
  const { courseSlug } = await params;
  let course;

  try {
    course = await getCourseBySlug(courseSlug);
  } catch (error) {
    const summary = getLearningErrorSummary(error);
    return (
      <DataStateCard
        title={summary.title}
        description={summary.description}
        details={summary.details}
      />
    );
  }

  if (!course) {
    notFound();
  }

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <section className="card-soft grid gap-6 p-6 lg:grid-cols-[1.4fr_1fr] lg:p-8">
        <div className="space-y-4">
          <p className="inline-flex rounded-full bg-white/80 px-3 py-1 text-sm font-medium text-primary">
            {course.title}
          </p>
          <div className="space-y-3">
            <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">{course.title}</h1>
            <p className="max-w-2xl text-base leading-7 text-text-muted">{course.description}</p>
          </div>
          <ul className="grid gap-3 text-sm text-text-muted md:grid-cols-3">
            <li className="card-base p-4">
              <p className="mb-1 font-medium text-text">難易度</p>
              <p>{course.difficultyLabel}</p>
            </li>
            <li className="card-base p-4">
              <p className="mb-1 font-medium text-text">想定学習時間</p>
              <p>{course.estimatedMinutes}分</p>
            </li>
            <li className="card-base p-4">
              <p className="mb-1 font-medium text-text">進捗</p>
              <p>{course.progressPercent}%</p>
            </li>
          </ul>
        </div>
        <div className="card-base flex flex-col justify-between gap-5 p-5">
          <div className="space-y-3">
            <p className="text-sm font-medium text-text-muted">学べること</p>
            <ul className="space-y-3 text-sm leading-6 text-text-muted">
              <li>ABAの考え方を、専門用語だけに頼らず理解する</li>
              <li>支援現場でなぜABAが役立つのかをイメージできる</li>
              <li>Aid Mentor での学び方と現場接続のイメージを持つ</li>
            </ul>
          </div>
          <Link
            href={course.resumeHref}
            className="button-primary inline-flex h-13 items-center justify-center gap-2 px-6 text-base font-semibold"
          >
            続きから始める
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section className="space-y-4">
        <SectionHeading
          eyebrow="章一覧"
          title="コース全体から、学ぶ章を選ぶ"
          description="まずは章ごとのまとまりを見て、どこから進めるか決められる画面にしています。"
        />
        {course.chapters.map((chapter) => (
          <article id={`chapter-${chapter.slug}`} key={chapter.id} className="card-base overflow-hidden p-6">
            <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div>
                <p className="mb-2 text-sm font-medium text-primary">Chapter</p>
                <h2 className="text-2xl font-semibold text-text">{chapter.title}</h2>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-text-muted">
                  {chapter.description}
                </p>
              </div>
              <div className="min-w-56 rounded-[20px] bg-primary-soft/70 p-4">
                <div className="mb-2 flex items-center justify-between text-sm font-medium text-text">
                  <span>章の進捗</span>
                  <span>{chapter.progressPercent}%</span>
                </div>
                <ProgressBar value={chapter.progressPercent} />
              </div>
            </div>
            <div className="grid gap-4">
              {chapter.lessons.map((lesson, index) => (
                <div
                  key={lesson.id}
                  className="flex flex-col gap-4 rounded-[20px] border border-border/70 bg-surface-soft p-4 md:flex-row md:items-center md:justify-between"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-primary shadow-[var(--shadow-soft)]">
                      {lesson.status === "completed" ? (
                        <CheckCircle2 className="h-5 w-5" />
                      ) : (
                        <span className="text-sm font-semibold">{index + 1}</span>
                      )}
                    </div>
                    <div>
                      <p className="text-lg font-semibold text-text">{lesson.title}</p>
                      <p className="mt-1 text-sm leading-6 text-text-muted">{lesson.description}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-text-muted">
                        <span className="inline-flex items-center gap-1">
                          <Clock3 className="h-3.5 w-3.5" />
                          約{lesson.estimatedMinutes}分
                        </span>
                        <span>レッスンクリア +{lesson.xpReward} XP</span>
                      </div>
                    </div>
                  </div>
                  <Link
                    href={`/learn/${lesson.id}`}
                    className="button-secondary inline-flex h-12 items-center justify-center gap-2 px-5 text-sm font-semibold"
                  >
                    <PlayCircle className="h-4 w-4" />
                    {lesson.status === "in_progress" ? "再開する" : "はじめる"}
                  </Link>
                </div>
              ))}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
