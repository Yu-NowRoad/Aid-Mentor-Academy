alter table public.user_profiles
  drop constraint if exists user_profiles_current_level_check;

alter table public.user_profiles
  add constraint user_profiles_current_level_check check (current_level >= 0);

alter table public.level_definitions
  drop constraint if exists level_definitions_level_check;

alter table public.level_definitions
  add constraint level_definitions_level_check check (level >= 0);

delete from public.level_definitions;

insert into public.level_definitions (level, required_total_xp, title, unlock_message)
values
  (0, 0, 'スタート', '最初の1問から始めましょう。'),
  (1, 10, 'はじめの一歩', '最初の正解です。学習が動き始めました。'),
  (2, 30, '少し慣れてきた', '学習の流れに少しずつ慣れてきました。'),
  (3, 70, '基礎が見えてきた', 'ABAの見方が少しずつつながってきました。'),
  (4, 120, '整理が進んできた', '観察の視点がだんだん整理されてきました。'),
  (5, 180, '基礎力が育ってきた', '学んだことを現場に結びつけやすくなっています。'),
  (6, 250, '理解が安定してきた', '支援を考える土台が着実に育っています。'),
  (7, 340, '応用の入口', '基礎を使って考える余裕が出てきました。'),
  (8, 450, '実践の幅が広がる', '現場での見立てに深みが出てきています。'),
  (9, 580, 'かなり育ってきた', '一歩ずつ積み上げた理解が形になってきました。'),
  (10, 730, '次の景色が見える', '新しいコースも楽しめる力がついてきました。');
