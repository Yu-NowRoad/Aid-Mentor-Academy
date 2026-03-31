export function DataStateCard({
  title,
  description,
  details,
}: {
  title: string;
  description: string;
  details?: string | null;
}) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <div className="card-base p-6 md:p-8">
        <p className="text-sm font-semibold text-primary">Setup Check</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-text md:text-3xl">{title}</h1>
        <p className="mt-4 text-sm leading-7 text-text-muted">{description}</p>
        {details ? (
          <div className="mt-5 rounded-[18px] bg-surface-soft px-4 py-3 text-xs leading-6 text-text-muted">
            {details}
          </div>
        ) : null}
        <ul className="mt-6 space-y-2 text-sm leading-7 text-text-muted">
          <li>1. Supabase に `0001_learning_mvp.sql` を適用する</li>
          <li>2. Supabase に `0002_auth_rls.sql` を適用する</li>
          <li>3. `seed.sql` を流して Chapter 1 データを入れる</li>
          <li>4. ログイン後にこの画面を再読み込みする</li>
        </ul>
      </div>
    </div>
  );
}
