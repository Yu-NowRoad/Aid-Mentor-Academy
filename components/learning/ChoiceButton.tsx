import { QuestionChoice } from "@/types/learning";

export function ChoiceButton({
  choice,
  isSelected,
  onClick,
}: {
  choice: QuestionChoice;
  isSelected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-start gap-3 rounded-[22px] border px-4 py-4 text-left transition ${
        isSelected
          ? "border-primary bg-primary-soft text-text shadow-[var(--shadow-soft)]"
          : "border-border/80 bg-white hover:border-primary/40 hover:bg-primary-soft/30"
      }`}
    >
      <span
        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
          isSelected ? "bg-primary text-white" : "bg-slate-100 text-text-muted"
        }`}
      >
        {choice.sortOrder}
      </span>
      <span className="text-sm leading-7 text-text">{choice.label}</span>
    </button>
  );
}
