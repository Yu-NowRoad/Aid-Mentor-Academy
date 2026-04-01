import { notFound } from "next/navigation";

import { DataStateCard } from "@/components/learning/DataStateCard";
import { LessonCarousel } from "@/components/learning/LessonCarousel";
import { getLearningErrorSummary } from "@/lib/learning/errors";
import { getLessonById } from "@/lib/learning/queries";

export const dynamic = "force-dynamic";

export default async function LearnPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  let lesson;

  try {
    lesson = await getLessonById(lessonId);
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

  if (!lesson) {
    notFound();
  }

  return (
    <div className="mx-auto h-[calc(100dvh-4.75rem)] w-full max-w-none overflow-hidden px-2 py-2 sm:px-4 lg:h-[calc(100dvh-5rem)] lg:px-6 lg:py-3">
      <LessonCarousel lesson={lesson} />
    </div>
  );
}
