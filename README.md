# Aid Mentor Academy

Aid Mentor Academy の MVP 実装です。  
現在は `Next.js App Router + TypeScript + Tailwind CSS + Framer Motion + Supabase` で、`ABA基礎編 Chapter 1` を DB から取得して進捗保存できる土台を入れています。

## セットアップ

```bash
npm install
npm run dev
```

## 環境変数

以下を設定してください。

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

Supabase Auth を前提に動作します。未認証状態で `/home` などへアクセスすると `/login` にリダイレクトされます。

## DB反映

Supabase に以下を適用してください。

```bash
supabase db reset
```

または `supabase/migrations/0001_learning_mvp.sql` と `supabase/seed.sql` を順に流してください。

RLS を含める場合は、`/Users/imamichiyutaro/Desktop/Aid Mentor Academy/supabase/migrations/0002_auth_rls.sql:1` まで適用してください。

## Auth確認

- Supabase Dashboard で Email/Password を有効化
- `/login` から新規登録または既存アカウントでログイン
- ログイン後に `/home` へ遷移し、Chapter 1 の学習を開始
- 回答、XP、再開導線が自分のアカウントに紐づいて保存されることを確認

## 収録範囲

- ホーム
- コース一覧
- コース詳細
- 学習画面
- XPバー / レベルアップモーダル
- Supabase migration 初版
- Chapter 1 完成版 seed
- DBベースの進捗 / XP 保存
- Supabase Auth + RLS
