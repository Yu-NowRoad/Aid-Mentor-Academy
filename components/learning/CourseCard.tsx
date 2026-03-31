import Link from "next/link";
import { ArrowRight, Clock3, Layers3 } from "lucide-react";

import { CourseSummary } from "@/types/learning";

import { ProgressBar } from "./ProgressBar";

export function CourseCard({
  course,
  featured = false,
}: {
  course: CourseSummary;
  featured?: boolean;
}) {
  return (
    <article
      className={`card-base flex flex-col gap-5 p-5 md:p-6 ${featured ? "md:flex-row md:items-center md:justify-between" : ""}`}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold tracking-wide text-primary">
            {course.difficultyLabel}
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-text-muted">
            {course.estimatedMinutes}分
          </span>
        </div>
        <div>
          <h3 className="text-2xl font-semibold tracking-tight text-text">{course.title}</h3>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-text-muted">{course.description}</p>
        </div>
        <div className="grid gap-3 text-sm text-text-muted sm:grid-cols-2">
          <div className="rounded-[18px] bg-surface-soft p-4">
            <p className="mb-1 inline-flex items-center gap-2 font-medium text-text">
              <Layers3 className="h-4 w-4 text-primary" />
              進捗
            </p>
            <ProgressBar value={course.progressPercent} />
            <p className="mt-2 text-xs">{course.progressPercent}% 完了</p>
          </div>
          <div className="rounded-[18px] bg-surface-soft p-4">
            <p className="mb-1 inline-flex items-center gap-2 font-medium text-text">
              <Clock3 className="h-4 w-4 text-primary" />
              学習時間
            </p>
            <p className="text-sm">{course.estimatedMinutes}分</p>
            <p className="mt-2 text-xs">3〜5分単位で進められます</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 md:min-w-56">
        <Link
          href={`/courses/${course.slug}`}
          className="button-primary inline-flex h-12 items-center justify-center gap-2 px-5 text-sm font-semibold"
        >
          コースを見る
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href={course.resumeHref}
          className="button-secondary inline-flex h-12 items-center justify-center px-5 text-sm font-semibold"
        >
          続きから始める
        </Link>
      </div>
    </article>
  );
}
