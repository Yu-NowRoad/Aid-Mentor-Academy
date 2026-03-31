import Link from "next/link";
import { ArrowRight, BookOpenCheck, CheckCircle2, Trophy } from "lucide-react";
import { notFound } from "next/navigation";

import { DataStateCard } from "@/components/learning/DataStateCard";
import { ProgressBar } from "@/components/learning/ProgressBar";
import { getLearningErrorSummary } from "@/lib/learning/errors";
import { getChapterCompletionSummary } from "@/lib/learning/queries";

export const dynamic = "force-dynamic";

export default async function ChapterCompletePage({
  params,
}: {
  params: Promise<{ courseSlug: string; chapterSlug: string }>;
}) {
  const { courseSlug, chapterSlug } = await params;
  let summary;

  try {
    summary = await getChapterCompletionSummary(courseSlug, chapterSlug);
  } catch (error) {
    const state = getLearningErrorSummary(error);
    return (
      <DataStateCard
        title={state.title}
        description={state.description}
        details={state.details}
      />
    );
  }

  if (!summary) {
    notFound();
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <section className="card-soft p-8 text-center md:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-primary shadow-[var(--shadow-soft)]">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <p className="mt-6 text-sm font-semibold uppercase tracking-[0.2em] text-primary">
          Chapter Clear
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-text md:text-4xl">
          {summary.chapterTitle}
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-text-muted">
          {summary.chapterDescription}
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <article className="card-base p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-primary-soft p-3 text-primary">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-text-muted">正答率</p>
              <p className="text-3xl font-semibold text-text">{summary.accuracyPercent}%</p>
            </div>
          </div>
          <p className="mt-3 text-sm text-text-muted">
            {summary.correctAnswers} / {summary.totalQuestions} 問に正解
          </p>
        </article>

        <article className="card-base p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-primary-soft p-3 text-primary">
              <BookOpenCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-text-muted">完了レッスン</p>
              <p className="text-3xl font-semibold text-text">
                {summary.completedLessonCount} / {summary.totalLessonCount}
              </p>
            </div>
          </div>
          <div className="mt-4">
            <ProgressBar
              value={Math.round((summary.completedLessonCount / summary.totalLessonCount) * 100)}
            />
          </div>
        </article>

        <article className="card-base p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-primary-soft p-3 text-primary">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-text-muted">獲得XP</p>
              <p className="text-3xl font-semibold text-text">+{summary.earnedXp}</p>
            </div>
          </div>
          <p className="mt-3 text-sm text-text-muted">この章で積み上げた合計XPです</p>
        </article>
      </section>

      <section className="card-base flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">次のアクション</p>
          <h2 className="mt-1 text-2xl font-semibold text-text">
            {summary.nextChapter ? "次の章へ進む" : "コース詳細へ戻る"}
          </h2>
          <p className="mt-2 text-sm leading-7 text-text-muted">
            {summary.nextChapter
              ? `次は「${summary.nextChapter.title}」へ進めます。`
              : "Chapter 1 は完了です。次章は追加時にここから自然につなげられます。"}
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href={summary.courseDetailHref}
            className="button-secondary inline-flex h-12 items-center justify-center px-5 text-sm font-semibold"
          >
            コース詳細へ戻る
          </Link>
          {summary.nextChapter ? (
            <Link
              href={summary.nextChapter.href}
              className="button-primary inline-flex h-12 items-center justify-center gap-2 px-5 text-sm font-semibold"
            >
              次の章へ
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : null}
        </div>
      </section>
    </div>
  );
}
