"use client";

import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";

import { LearningLesson, LearningStep } from "@/types/learning";

import { ChoiceButton } from "./ChoiceButton";

type LessonStepRendererProps = {
  lesson: LearningLesson;
  step: LearningStep;
  displayStepNumber: number;
  selectedChoiceId: string | null;
  onSelectChoice: (choiceId: string) => void;
  onSubmit: () => void;
  onPrev: () => void;
  onNext: () => void;
  canGoPrev: boolean;
  canGoNext: boolean;
};

export function LessonStepRenderer({
  lesson,
  step,
  displayStepNumber,
  selectedChoiceId,
  onSelectChoice,
  onSubmit,
  onPrev,
  onNext,
  canGoPrev,
  canGoNext,
}: LessonStepRendererProps) {
  const isQuestion = step.stepType === "question" && step.question;
  const question = isQuestion ? step.question : null;
  const chapterLabel = lesson.chapterTitle.includes("／")
    ? lesson.chapterTitle.split("／")[0]
    : lesson.chapterTitle;

  return (
    <div className="card-base flex h-full min-h-0 flex-col overflow-hidden bg-white/95">
      <div
        className={`grid h-full min-h-0 flex-1 gap-0 ${isQuestion ? "md:grid-cols-[0.92fr_1.08fr]" : "md:grid-cols-1"}`}
      >
        <section className="relative z-10 flex min-h-0 flex-col border-b border-border/50 px-5 py-5 md:border-b-0 md:px-8 md:py-7">
          <div className="space-y-4">
            <div className="inline-flex rounded-full bg-primary-soft px-3 py-1 text-sm font-medium text-primary">
              Step {displayStepNumber}
            </div>
            <div className="space-y-3">
              <p className="text-sm font-medium text-text-muted">{chapterLabel}</p>
              <h2 className="max-w-[42rem] text-balance text-[2.05rem] font-semibold tracking-tight text-text leading-[1.14] md:w-[calc(100%+32rem)] md:max-w-none md:whitespace-nowrap md:text-[2.15rem] md:leading-[1.08]">
                {step.title}
              </h2>
              <div className="max-w-[38rem] rounded-[28px] bg-linear-to-br from-primary-soft/75 to-white px-6 py-5 shadow-[var(--shadow-soft)] md:px-7 md:py-6">
                <p className="max-w-[32rem] text-[1rem] leading-[1.95] text-text-muted md:text-[1.12rem] md:leading-[2]">
                  {step.body}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-auto pt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onPrev}
              disabled={!canGoPrev}
              className="button-secondary inline-flex h-12 items-center gap-2 px-5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" />
              戻る
            </button>
            {!isQuestion ? (
              <button
                type="button"
                onClick={onNext}
                disabled={!canGoNext}
                className="button-primary inline-flex h-12 items-center gap-2 px-5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40"
              >
                次へ
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        </section>

        <section className={`flex min-h-0 flex-1 flex-col justify-between px-5 py-5 md:px-8 md:py-7 ${isQuestion ? "" : "hidden"}`}>
          {question ? (
            <>
              <div className="space-y-5">
                <div>
                  <p className="mb-2 text-sm font-medium text-primary">確認問題</p>
                  <h3 className="text-2xl font-semibold tracking-tight text-text md:text-[2rem] md:leading-[1.25]">
                    {question.prompt}
                  </h3>
                </div>
                <div className="space-y-3">
                  {question.choices.map((choice) => (
                    <ChoiceButton
                      key={choice.id}
                      choice={choice}
                      isSelected={choice.id === selectedChoiceId}
                      onClick={() => onSelectChoice(choice.id)}
                    />
                  ))}
                </div>
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onSubmit}
                  disabled={!selectedChoiceId}
                  className="button-primary inline-flex h-12 items-center justify-center gap-2 px-6 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  回答する
                </button>
              </div>
            </>
          ) : (
            <div className="hidden md:block" />
          )}
        </section>
      </div>
    </div>
  );
}
