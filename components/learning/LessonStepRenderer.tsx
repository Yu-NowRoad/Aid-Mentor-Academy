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
    <div className="card-base flex h-full min-h-0 flex-col overflow-y-auto overflow-x-hidden bg-white/95 md:overflow-hidden">
      <div
        className={`grid h-full min-h-0 flex-1 gap-0 ${isQuestion ? "md:grid-cols-[0.92fr_1.08fr]" : "md:grid-cols-1"}`}
      >
        <section className="mobile-landscape-step-shell relative z-10 flex min-h-0 flex-col border-b border-border/50 px-4 py-4 md:border-b-0 md:px-8 md:py-7">
          <div className="mobile-landscape-step-stack space-y-3 md:space-y-4">
            <div className="mobile-landscape-step-pill inline-flex rounded-full bg-primary-soft px-3 py-1 text-sm font-medium text-primary">
              Step {displayStepNumber}
            </div>
            <div className="mobile-landscape-step-stack space-y-2.5 md:space-y-3">
              <p className="mobile-landscape-chapter-label text-sm font-medium text-text-muted">{chapterLabel}</p>
              <h2 className="mobile-landscape-tight-title max-w-[44rem] text-balance text-[1.9rem] font-semibold tracking-tight text-text leading-[1.18] md:w-[calc(100%+32rem)] md:max-w-none md:whitespace-nowrap md:text-[2.15rem] md:leading-[1.08]">
                {step.title}
              </h2>
              <div className="mobile-landscape-body-card max-w-[42rem] rounded-[28px] bg-linear-to-br from-primary-soft/75 to-white px-5 py-4 shadow-[var(--shadow-soft)] md:px-7 md:py-6">
                <p className="mobile-landscape-body-text max-w-[34rem] text-[0.98rem] leading-[1.88] text-text-muted md:text-[1.12rem] md:leading-[2]">
                  {step.body}
                </p>
              </div>
            </div>
          </div>

          <div className="mobile-landscape-actions mt-5 flex flex-wrap items-center gap-3 pt-1 md:mt-auto md:pt-8">
            <button
              type="button"
              onClick={onPrev}
              disabled={!canGoPrev}
              className="mobile-landscape-button button-secondary inline-flex h-11 items-center gap-2 px-4 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40 md:h-12 md:px-5"
            >
              <ArrowLeft className="h-4 w-4" />
              戻る
            </button>
            {!isQuestion ? (
              <button
                type="button"
                onClick={onNext}
                disabled={!canGoNext}
                className="mobile-landscape-button button-primary inline-flex h-11 items-center gap-2 px-4 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40 md:h-12 md:px-5"
              >
                次へ
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        </section>

        <section className={`mobile-landscape-question-block flex min-h-0 flex-1 flex-col justify-between px-4 py-4 md:px-8 md:py-7 ${isQuestion ? "" : "hidden"}`}>
          {question ? (
            <>
              <div className="mobile-landscape-question-stack space-y-4 md:space-y-5">
                <div>
                  <p className="mobile-landscape-question-title mb-2 text-sm font-medium text-primary">確認問題</p>
                  <h3 className="mobile-landscape-question-prompt text-[1.55rem] font-semibold tracking-tight text-text md:text-[2rem] md:leading-[1.25]">
                    {question.prompt}
                  </h3>
                </div>
                <div className="mobile-landscape-question-stack space-y-2.5 md:space-y-3">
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
              <div className="mobile-landscape-actions mt-4 flex flex-wrap items-center gap-3 md:mt-5">
                <button
                  type="button"
                  onClick={onSubmit}
                  disabled={!selectedChoiceId}
                  className="mobile-landscape-button button-primary inline-flex h-11 items-center justify-center gap-2 px-5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40 md:h-12 md:px-6"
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
