import { ReactNode } from "react";

export function StatsCard({
  icon,
  title,
  body,
  subtitle,
  accent,
}: {
  icon: ReactNode;
  title: string;
  body: string;
  subtitle: string;
  accent: "primary" | "mint" | "accent";
}) {
  const accentClass =
    accent === "primary"
      ? "bg-primary-soft text-primary"
      : accent === "mint"
        ? "bg-emerald-100 text-emerald-600"
        : "bg-blue-100 text-blue-600";

  return (
    <article className="card-base p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-text-muted">{subtitle}</p>
          <p className="mt-2 text-2xl font-semibold text-text">{title}</p>
          <p className="mt-1 text-sm text-text-muted">{body}</p>
        </div>
        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${accentClass}`}>
          {icon}
        </div>
      </div>
    </article>
  );
}
