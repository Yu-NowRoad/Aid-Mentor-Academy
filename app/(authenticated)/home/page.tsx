import { ArrowRight, Flame, Sparkles, Trophy } from "lucide-react";
import Link from "next/link";

import { CourseCard } from "@/components/learning/CourseCard";
import { DataStateCard } from "@/components/learning/DataStateCard";
import { SectionHeading } from "@/components/learning/SectionHeading";
import { StatsCard } from "@/components/learning/StatsCard";
import { getLearningErrorSummary } from "@/lib/learning/errors";
import { getCourses, getHomeProgress } from "@/lib/learning/queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let homeProgress;
  let courses;

  try {
    [homeProgress, courses] = await Promise.all([getHomeProgress(), getCourses()]);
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

  const featuredCourse = courses[0];

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <section className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="card-soft flex flex-col gap-6 p-6 md:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="mb-2 inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-sm font-medium text-primary">
                <Sparkles className="h-4 w-4" />
                前回の続きを、気持ちよく
              </p>
              <h1 className="text-3xl font-semibold tracking-tight text-text md:text-4xl">
                小さく学んで、
                <br />
                現場で使える理解を積み上げる
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-text-muted">
                1回3〜5分で進める ABA 学習。前回の続きから再開して、少しずつ自信を増やしていけます。
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-4 rounded-[20px] bg-white/80 p-5 shadow-[var(--shadow-soft)] md:flex-row md:items-center md:justify-between">
            <div className="space-y-1">
              <p className="text-sm font-medium text-text-muted">続きから学習</p>
              <p className="text-xl font-semibold text-text">
                {homeProgress.inProgressLesson?.lessonTitle ?? "ABAとは何か"}
              </p>
              <p className="text-sm text-text-muted">
                次のステップ: Step {homeProgress.inProgressLesson?.currentStepOrder ?? 1}
              </p>
            </div>
            <Link
              href={homeProgress.resumeHref}
              className="button-primary inline-flex h-13 items-center justify-center gap-2 px-6 text-base font-semibold"
            >
              続きから始める
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
          <StatsCard
            icon={<Trophy className="h-5 w-5" />}
            title={`Lv. ${homeProgress.currentLevel}`}
            body={`${homeProgress.totalXp} XP`}
            subtitle="今のレベル"
            accent="primary"
          />
          <StatsCard
            icon={<Sparkles className="h-5 w-5" />}
            title={
              homeProgress.isMaxLevel
                ? "MAX"
                : `${homeProgress.totalXp} / ${homeProgress.nextRequiredTotalXp}`
            }
            body={homeProgress.isMaxLevel ? "現在の最高レベルです" : "次のレベルまで"}
            subtitle="XP進捗"
            accent="mint"
          />
          <StatsCard
            icon={<Flame className="h-5 w-5" />}
            title={`${homeProgress.streakDays} 日`}
            body="継続日数"
            subtitle="少しずつ前進中"
            accent="accent"
          />
        </div>
      </section>

      <section className="space-y-4">
        <SectionHeading
          eyebrow="おすすめ"
          title="まずは ABA 基礎編から始めましょう"
          description="今は MVP のため、ABA基礎編 Chapter 1 を丁寧に通せるようにしています。"
        />
        {featuredCourse ? <CourseCard course={featuredCourse} featured /> : null}
      </section>

      <section className="space-y-4">
        <SectionHeading
          eyebrow="学習中コース"
          title="いま取り組んでいる学習"
          description="進捗バーと所要時間を見ながら、無理なく続けられます。"
        />
        <div className="grid gap-4 md:grid-cols-2">
          {courses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      </section>
    </div>
  );
}
