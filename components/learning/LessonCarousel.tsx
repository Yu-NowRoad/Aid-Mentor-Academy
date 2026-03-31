"use client";

import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Keyboard, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { LessonStepRenderer } from "@/components/learning/LessonStepRenderer";
import { LevelUpModal } from "@/components/learning/LevelUpModal";
import { useIsMobile } from "@/hooks/useIsMobile";
import { LearningLesson, LessonCompleteResult, SubmitResult } from "@/types/learning";

import { FeedbackModal } from "./FeedbackModal";

type LessonCarouselProps = {
  lesson: LearningLesson;
};

export function LessonCarousel({ lesson }: LessonCarouselProps) {
  const router = useRouter();
  const initialIndex = Math.max(
    lesson.steps.findIndex((item) => item.sortOrder === lesson.currentStepOrder),
    0,
  );
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>(null);
  const [submitResult, setSubmitResult] = useState<SubmitResult | null>(null);
  const [xpTotal, setXpTotal] = useState(lesson.userState.totalXp);
  const [feedbackXpStart, setFeedbackXpStart] = useState(lesson.userState.totalXp);
  const [currentLevel, setCurrentLevel] = useState(lesson.userState.currentLevel);
  const [isLevelUpOpen, setIsLevelUpOpen] = useState(false);
  const [pendingLevel, setPendingLevel] = useState<number | null>(null);
  const [viewportWidth, setViewportWidth] = useState(0);
  const isMobile = useIsMobile();
  const pointerStartYRef = useRef<number | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const levelUpTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const progressPercent = useMemo(
    () => Math.round(((currentIndex + 1) / lesson.steps.length) * 100),
    [currentIndex, lesson.steps.length],
  );
  const transitionTiming = { duration: 0.68, ease: [0.22, 1, 0.36, 1] as const };

  const step = lesson.steps[currentIndex];
  const canGoPrev = currentIndex > 0;
  const canGoNext = currentIndex < lesson.steps.length - 1;

  const goTo = useCallback(
    (nextIndex: number) => {
      if (nextIndex < 0 || nextIndex >= lesson.steps.length || nextIndex === currentIndex) {
        return;
      }

      setCurrentIndex(nextIndex);
      setSelectedChoiceId(null);
      setSubmitResult(null);
      setFeedbackXpStart(xpTotal);

      void fetch("/api/learning/update-progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: lesson.id,
          currentStepOrder: lesson.steps[nextIndex]?.sortOrder ?? 1,
        }),
      });
    },
    [currentIndex, lesson.id, lesson.steps, xpTotal],
  );

  const goNext = useCallback(() => {
    if (!canGoNext) {
      return;
    }

    goTo(currentIndex + 1);
  }, [canGoNext, currentIndex, goTo]);

  const goPrev = useCallback(() => {
    if (!canGoPrev) {
      return;
    }

    goTo(currentIndex - 1);
  }, [canGoPrev, currentIndex, goTo]);

  useEffect(() => {
    const updateViewportWidth = () => {
      if (viewportRef.current) {
        setViewportWidth(viewportRef.current.clientWidth);
      }
    };

    updateViewportWidth();
    window.addEventListener("resize", updateViewportWidth);
    return () => window.removeEventListener("resize", updateViewportWidth);
  }, []);

  useEffect(() => {
    return () => {
      if (levelUpTimerRef.current) {
        clearTimeout(levelUpTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") {
        if (step.stepType === "question" || submitResult) {
          return;
        }
        goNext();
      }

      if (event.key === "ArrowLeft") {
        goPrev();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrev, step.stepType, submitResult]);

  async function handleSubmit() {
    if (!selectedChoiceId || step.stepType !== "question" || !step.question) {
      return;
    }

    const response = await fetch("/api/learning/submit-question", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lessonId: lesson.id,
        questionId: step.question.id,
        selectedChoiceId,
        currentStepOrder: step.sortOrder,
      }),
    });

    const result = (await response.json()) as SubmitResult;
    const xpBeforeSubmit = xpTotal;

    setSubmitResult(result);
    setFeedbackXpStart(xpBeforeSubmit);
    setXpTotal(result.totalXp);

    if (!result.leveledUp) {
      setCurrentLevel(result.currentLevel);
    }

    if (result.leveledUp && result.newLevel) {
      setPendingLevel(result.newLevel);
    }
  }

  useEffect(() => {
    if (!submitResult?.isCorrect || !pendingLevel) {
      return;
    }

    if (levelUpTimerRef.current) {
      clearTimeout(levelUpTimerRef.current);
    }

    levelUpTimerRef.current = setTimeout(() => {
      setCurrentLevel(pendingLevel);
      setPendingLevel(null);
      setIsLevelUpOpen(true);
    }, 1900);

    return () => {
      if (levelUpTimerRef.current) {
        clearTimeout(levelUpTimerRef.current);
      }
    };
  }, [pendingLevel, submitResult?.isCorrect]);

  function closeFeedback() {
    setSubmitResult(null);
  }

  function handleReturnToSlide() {
    closeFeedback();
    if (canGoPrev) {
      goPrev();
    }
  }

  function handleRetryQuestion() {
    setSelectedChoiceId(null);
    closeFeedback();
  }

  async function handleAdvance() {
    closeFeedback();

    await continueAfterFeedback();
  }

  async function continueAfterFeedback() {
    if (canGoNext) {
      goNext();
      return;
    }

    const response = await fetch("/api/learning/complete-lesson", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lessonId: lesson.id,
        currentStepOrder: lesson.steps.length,
      }),
    });

    const result = (await response.json()) as LessonCompleteResult;

    if (result.chapterCompleted && result.chapterCompletionHref) {
      router.push(result.chapterCompletionHref);
      router.refresh();
      return;
    }

    if (result.nextLessonHref) {
      router.push(result.nextLessonHref);
      router.refresh();
      return;
    }

    if (result.returnToCourseHref) {
      router.push(result.returnToCourseHref);
      router.refresh();
      return;
    }

    router.push("/courses/aba-foundation");
    router.refresh();
  }

  return (
    <div className="flex h-[calc(100vh-6.5rem)] min-h-0 flex-col gap-3 overflow-hidden">
      <section className="flex flex-col gap-3 px-1 pt-2 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">{lesson.chapterTitle}</p>
          <h1 className="mt-1 text-lg font-semibold tracking-tight text-text md:text-[1.35rem]">
            {lesson.title}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-xs font-medium text-text-muted shadow-[var(--shadow-soft)] md:text-sm">
            Step {currentIndex + 1} / {lesson.steps.length}
          </div>
          <div className="hidden items-center gap-2 rounded-full bg-primary-soft px-4 py-2 text-sm text-primary md:flex">
            <Keyboard className="h-4 w-4" />
            PCでは ← → キーでも移動できます
          </div>
        </div>
      </section>

      <div className="relative min-h-0 flex-1 overflow-hidden">
        {!isMobile ? (
          <>
            <button
              type="button"
              onClick={goPrev}
              disabled={!canGoPrev}
              className="button-secondary absolute left-2 top-1/2 z-20 hidden h-[52px] w-[52px] -translate-y-1/2 items-center justify-center md:flex disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={step.stepType === "question" && submitResult ? handleAdvance : goNext}
              disabled={step.stepType === "question" ? !submitResult : !canGoNext}
              className="button-secondary absolute right-2 top-1/2 z-20 hidden h-[52px] w-[52px] -translate-y-1/2 items-center justify-center md:flex disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        ) : null}

        <div className="mx-auto h-full w-full max-w-[min(1480px,100vw-16px)] overflow-hidden md:px-16">
          <div
            ref={viewportRef}
            className="relative h-full min-h-0 overflow-hidden"
          >
            <motion.div
              drag={isMobile && step.stepType === "slide" && !submitResult ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.06}
              dragMomentum={false}
              dragDirectionLock
              style={{ touchAction: isMobile ? "pan-y" : "auto", willChange: "transform" }}
              animate={{ x: -(viewportWidth * currentIndex) }}
              transition={{ x: transitionTiming }}
              onPointerDown={(event) => {
                pointerStartYRef.current = event.clientY;
              }}
              onPointerMove={(event) => {
                if (!isMobile || step.stepType !== "slide" || pointerStartYRef.current === null) {
                  return;
                }

                const deltaY = Math.abs(event.clientY - pointerStartYRef.current);
                if (deltaY > 18) {
                  event.currentTarget.releasePointerCapture?.(event.pointerId);
                }
              }}
              onDragEnd={(_, info) => {
                if (submitResult) {
                  return;
                }

                const threshold = Math.max(viewportWidth * 0.16, 96);
                const offset = info.offset.x;
                const velocity = info.velocity.x;
                const shouldGoNext = offset < -threshold || velocity < -540;
                const shouldGoPrev = offset > threshold || velocity > 540;

                if (shouldGoNext && canGoNext) {
                  goNext();
                } else if (shouldGoPrev && canGoPrev) {
                  goPrev();
                }
              }}
              className="flex h-full"
            >
              {lesson.steps.map((lessonStep, index) => (
                <div key={lessonStep.id} className="h-full min-w-full overflow-hidden">
                  <LessonStepRenderer
                    lesson={lesson}
                    step={lessonStep}
                    displayStepNumber={index + 1}
                    selectedChoiceId={currentIndex === index ? selectedChoiceId : null}
                    onSelectChoice={setSelectedChoiceId}
                    onSubmit={handleSubmit}
                    onPrev={goPrev}
                    onNext={handleAdvance}
                    canGoPrev={canGoPrev}
                    canGoNext={canGoNext}
                  />
                </div>
              ))}
            </motion.div>
            <FeedbackModal
              open={Boolean(submitResult)}
              isCorrect={submitResult?.isCorrect ?? false}
              explanation={submitResult?.explanation ?? ""}
              xpEarned={submitResult?.xpEarned ?? 0}
              totalXp={xpTotal}
              previousTotalXp={feedbackXpStart}
              actionsDisabled={Boolean(submitResult?.isCorrect && pendingLevel)}
              onPrimary={submitResult?.isCorrect ? handleAdvance : handleReturnToSlide}
              onSecondary={submitResult?.isCorrect ? handleReturnToSlide : handleRetryQuestion}
            />
          </div>
        </div>
      </div>

      <div className="z-30 flex flex-col items-center gap-2">
        {isMobile ? (
          <div className="inline-flex items-center gap-2 rounded-full bg-white/92 px-4 py-2 text-xs font-medium text-text-muted shadow-[var(--shadow-soft)]">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            説明スライドは左右にスワイプできます
          </div>
        ) : null}
        <div className="w-full rounded-full bg-white/92 px-4 py-2 shadow-[var(--shadow-soft)]">
          <div className="mx-auto flex max-w-5xl items-center gap-3">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200/80">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-primary to-mint"
                animate={{ width: `${progressPercent}%` }}
                transition={transitionTiming}
              />
            </div>
            <span className="min-w-fit text-xs font-medium text-text-muted">
              {currentIndex + 1} / {lesson.steps.length}
            </span>
          </div>
        </div>
      </div>

      <LevelUpModal
        open={isLevelUpOpen}
        level={currentLevel}
        onClose={() => {
          setIsLevelUpOpen(false);
          void continueAfterFeedback();
        }}
      />
    </div>
  );
}
