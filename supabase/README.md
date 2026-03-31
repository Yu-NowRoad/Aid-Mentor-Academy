# Supabase 運用メモ

## 新しい環境を最初から作るとき
1. `/Users/imamichiyutaro/Desktop/Aid Mentor Academy/supabase/migrations/0001_learning_mvp.sql`
2. `/Users/imamichiyutaro/Desktop/Aid Mentor Academy/supabase/migrations/0002_auth_rls.sql`
3. `/Users/imamichiyutaro/Desktop/Aid Mentor Academy/supabase/migrations/0003_level_curve.sql`
4. `/Users/imamichiyutaro/Desktop/Aid Mentor Academy/supabase/migrations/0012_learning_rpcs.sql`
5. `/Users/imamichiyutaro/Desktop/Aid Mentor Academy/supabase/seed.sql`

## 既存の環境へ段階的に反映するとき
- レベル定義を最新化  
  - `/Users/imamichiyutaro/Desktop/Aid Mentor Academy/supabase/migrations/0003_level_curve.sql`
- Chapter 1 完成版  
  - `/Users/imamichiyutaro/Desktop/Aid Mentor Academy/supabase/migrations/0005_chapter1_four_lessons.sql`
- Chapter 2 完成版  
  - `/Users/imamichiyutaro/Desktop/Aid Mentor Academy/supabase/migrations/0006_chapter2_four_lessons.sql`
- Chapter 2 の本文修正だけを安全に当て直す場合  
  - `/Users/imamichiyutaro/Desktop/Aid Mentor Academy/supabase/migrations/0011_fix_chapter2_reinforcement_content.sql`
- Chapter 3 完成版  
  - `/Users/imamichiyutaro/Desktop/Aid Mentor Academy/supabase/migrations/0007_chapter3_four_lessons.sql`
- Chapter 4 完成版  
  - `/Users/imamichiyutaro/Desktop/Aid Mentor Academy/supabase/migrations/0008_chapter4_four_lessons.sql`
- Chapter 5 完成版  
  - `/Users/imamichiyutaro/Desktop/Aid Mentor Academy/supabase/migrations/0009_chapter5_four_lessons.sql`
- Chapter 6 完成版  
  - `/Users/imamichiyutaro/Desktop/Aid Mentor Academy/supabase/migrations/0010_chapter6_four_lessons.sql`
- XP / 進捗の RPC 化  
  - `/Users/imamichiyutaro/Desktop/Aid Mentor Academy/supabase/migrations/0012_learning_rpcs.sql`

## 補足
- `/Users/imamichiyutaro/Desktop/Aid Mentor Academy/supabase/migrations/0004_chapter1_two_lessons.sql` は旧構成向けなので、今の完成版反映には使いません。
- `seed.sql` は現在の完成版コンテンツを最終状態として入れる用途です。途中経過の migration は残っていますが、新規環境では `seed.sql` を優先してください。
- 既存ユーザーがいる環境では、Chapter 単位 migration のほうが影響範囲を読みやすいです。
