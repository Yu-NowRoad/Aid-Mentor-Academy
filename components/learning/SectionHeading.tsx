export function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold text-primary">{eyebrow}</p>
      <h2 className="text-3xl font-semibold tracking-tight text-text">{title}</h2>
      <p className="max-w-3xl text-sm leading-7 text-text-muted">{description}</p>
    </div>
  );
}
