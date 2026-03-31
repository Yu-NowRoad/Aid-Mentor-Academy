import { CourseCard } from "@/components/learning/CourseCard";
import { DataStateCard } from "@/components/learning/DataStateCard";
import { SectionHeading } from "@/components/learning/SectionHeading";
import { getLearningErrorSummary } from "@/lib/learning/errors";
import { getCourses } from "@/lib/learning/queries";

export const dynamic = "force-dynamic";

export default async function CoursesPage() {
  let courses;

  try {
    courses = await getCourses();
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

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <SectionHeading
        eyebrow="コース一覧"
        title="自分のペースで、基礎から積み上げる"
        description="コース → 章 → レッスンの順で、迷わず順番に進められる構成です。"
      />
      <div className="grid gap-5 md:grid-cols-2">
        {courses.map((course) => (
          <CourseCard key={course.id} course={course} />
        ))}
      </div>
    </div>
  );
}
