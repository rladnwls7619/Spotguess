-- =============================================================================
-- SpotGuess — Supabase 스키마 (Step 5)
-- 사진 위치 추리 게임: profiles / spots / guesses / reports + 사진 저장소
--
-- 핵심 원칙
--  1) 정답 좌표(answer_lat/lng)와 정답 번호(answer_index), 정답 지역명은
--     브라우저(SELECT *)로 절대 내려가지 않는다.
--     → 테이블 SELECT 권한을 안전한 컬럼에만 부여(column-level GRANT).
--  2) 채점은 서버(Postgres 함수 submit_guess)에서만 한다.
--     → F12 개발자도구로 정답을 훔쳐볼 수 없다.
--  3) 한 문제는 유저당 1회만 점수 인정(UNIQUE 제약).
--  4) 사진은 public 스토리지 버킷(spot-images)에 올리고, 자기 폴더에만 쓰기 가능.
--
-- 실행: Supabase 대시보드 → SQL Editor 에서 이 파일 전체를 한 번만 실행.
--       (여러 번 실행해도 되도록 if not exists / drop policy if exists 사용)
-- =============================================================================

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- 0. 공용 함수: 두 좌표의 대권 거리(km)
-- -----------------------------------------------------------------------------
create or replace function public.haversine_km(
  lat1 double precision,
  lng1 double precision,
  lat2 double precision,
  lng2 double precision
) returns double precision
language sql
immutable
as $$
  select 2 * 6371 * asin(
    sqrt(
      power(sin(radians(lat2 - lat1) / 2), 2) +
      cos(radians(lat1)) * cos(radians(lat2)) *
      power(sin(radians(lng2 - lng1) / 2), 2)
    )
  );
$$;

-- -----------------------------------------------------------------------------
-- 1. profiles — 유저
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  nickname    text not null check (char_length(nickname) between 2 and 20),
  score       integer not null default 0 check (score >= 0),
  level       text not null default 'traveler'
              check (level in ('traveler', 'explorer', 'master')),
  lang        text not null default 'ko' check (lang in ('ko', 'en')),
  created_at  timestamptz not null default now()
);

comment on table public.profiles is '유저 프로필. auth.users 와 1:1.';

-- 회원가입 시 프로필 자동 생성
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, nickname)
  values (
    new.id,
    case
      when char_length(coalesce(new.raw_user_meta_data ->> 'nickname', '')) between 2 and 20
        then new.raw_user_meta_data ->> 'nickname'
      when char_length(coalesce(new.raw_user_meta_data ->> 'full_name', '')) between 2 and 20
        then new.raw_user_meta_data ->> 'full_name'
      when char_length(coalesce(new.raw_user_meta_data ->> 'name', '')) between 2 and 20
        then new.raw_user_meta_data ->> 'name'
      else 'traveler_' || left(new.id::text, 6)
    end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- -----------------------------------------------------------------------------
-- 2. spots — 사진 문제 (정답 컬럼은 비공개)
-- -----------------------------------------------------------------------------
create table if not exists public.spots (
  id              uuid primary key default gen_random_uuid(),
  author_id       uuid not null references public.profiles (id) on delete cascade,
  image_url       text not null,
  title_ko        text not null default '',
  title_en        text not null default '',
  teaser_ko       text not null,              -- 피드에 보이는 힌트(정답 아님)
  teaser_en       text not null,
  choices_json    jsonb not null,             -- 4지선다 보기(정답 번호 미포함). 문자열 또는 {ko,en} 객체 배열
  difficulty      text not null default 'normal'
                  check (difficulty in ('easy', 'normal', 'hard')),
  play_count      integer not null default 0,
  is_published    boolean not null default true,

  -- ▼ 비공개(서버 전용) 컬럼 ▼
  answer_name_ko  text not null,
  answer_name_en  text not null,
  answer_index    smallint not null check (answer_index between 0 and 3),
  answer_lat      double precision not null,
  answer_lng      double precision not null,

  created_at      timestamptz not null default now(),
  constraint choices_len check (jsonb_typeof(choices_json) = 'array' and jsonb_array_length(choices_json) = 4),
  constraint lat_range check (answer_lat between -90 and 90),
  constraint lng_range check (answer_lng between -180 and 180)
);

comment on column public.spots.answer_index is '정답 번호(0~3). 클라이언트에 절대 노출 금지.';
comment on column public.spots.answer_lat is '정답 위도. submit_guess() 에서만 읽는다.';

-- Step 4 에서 만든 기존 테이블에도 제목 컬럼을 더한다.
alter table public.spots add column if not exists title_ko text not null default '';
alter table public.spots add column if not exists title_en text not null default '';

create index if not exists spots_created_at_idx on public.spots (created_at desc);
create index if not exists spots_play_count_idx on public.spots (play_count desc);
create index if not exists spots_author_idx on public.spots (author_id);

-- -----------------------------------------------------------------------------
-- 3. guesses — 풀이 기록 (한 문제당 유저별 1회)
-- -----------------------------------------------------------------------------
create table if not exists public.guesses (
  id            uuid primary key default gen_random_uuid(),
  spot_id       uuid not null references public.spots (id) on delete cascade,
  user_id       uuid not null references public.profiles (id) on delete cascade,
  mode          text not null check (mode in ('choice', 'map')),
  choice_index  smallint,
  guess_lat     double precision,
  guess_lng     double precision,
  distance_km   double precision,
  earned_score  integer not null default 0,
  is_correct    boolean not null default false,
  created_at    timestamptz not null default now(),
  unique (spot_id, user_id)
);

comment on constraint guesses_spot_id_user_id_key on public.guesses is '같은 문제를 두 번 풀어도 점수는 1회만.';

create index if not exists guesses_user_idx on public.guesses (user_id, created_at desc);

-- -----------------------------------------------------------------------------
-- 4. reports — 신고
-- -----------------------------------------------------------------------------
create table if not exists public.reports (
  id            uuid primary key default gen_random_uuid(),
  spot_id       uuid not null references public.spots (id) on delete cascade,
  reporter_id   uuid not null references public.profiles (id) on delete cascade,
  reason        text not null check (reason in ('private', 'wrong_answer', 'inappropriate', 'spam', 'other')),
  detail        text,
  status        text not null default 'open' check (status in ('open', 'reviewing', 'resolved')),
  created_at    timestamptz not null default now(),
  unique (spot_id, reporter_id)
);

-- -----------------------------------------------------------------------------
-- 5. 채점 RPC — 정답은 여기서만 읽는다
-- -----------------------------------------------------------------------------
create or replace function public.submit_guess(
  p_spot_id      uuid,
  p_mode         text,
  p_choice_index smallint default null,
  p_lat          double precision default null,
  p_lng          double precision default null
)
returns table (
  is_correct     boolean,
  distance_km    double precision,
  earned_score   integer,
  answer_name_ko text,
  answer_name_en text,
  answer_lat     double precision,
  answer_lng     double precision
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid     uuid := auth.uid();
  v_spot    public.spots%rowtype;
  v_dist    double precision;
  v_score   integer := 0;
  v_correct boolean := false;
begin
  if v_uid is null then
    raise exception 'auth_required' using errcode = 'P0001';
  end if;

  if p_mode not in ('choice', 'map') then
    raise exception 'invalid_mode' using errcode = 'P0001';
  end if;

  select * into v_spot from public.spots where id = p_spot_id and is_published;
  if not found then
    raise exception 'spot_not_found' using errcode = 'P0001';
  end if;

  if exists (select 1 from public.guesses g where g.spot_id = p_spot_id and g.user_id = v_uid) then
    raise exception 'already_played' using errcode = 'P0001';
  end if;

  if p_mode = 'choice' then
    if p_choice_index is null or p_choice_index not between 0 and 3 then
      raise exception 'invalid_choice' using errcode = 'P0001';
    end if;
    v_correct := (p_choice_index = v_spot.answer_index);
    v_score   := case when v_correct then 100 else 0 end;
  else
    if p_lat is null or p_lng is null then
      raise exception 'pin_required' using errcode = 'P0001';
    end if;
    v_dist    := public.haversine_km(p_lat, p_lng, v_spot.answer_lat, v_spot.answer_lng);
    -- 0.15km 이내 만점, 거리에 따라 지수 감쇠 (최대 1,000점)
    v_score   := case
                   when v_dist <= 0.15 then 1000
                   else greatest(0, round(1000 * exp(-v_dist / 600.0))::integer)
                 end;
    v_correct := (v_dist <= 0.15);
  end if;

  insert into public.guesses (spot_id, user_id, mode, choice_index, guess_lat, guess_lng, distance_km, earned_score, is_correct)
  values (p_spot_id, v_uid, p_mode, p_choice_index, p_lat, p_lng, v_dist, v_score, v_correct);

  update public.profiles
     set score = score + v_score,
         level = case
                   when score + v_score >= 10000 then 'master'
                   when score + v_score >= 3000  then 'explorer'
                   else 'traveler'
                 end
   where id = v_uid;

  update public.spots set play_count = play_count + 1 where id = p_spot_id;

  return query
    select v_correct, v_dist, v_score,
           v_spot.answer_name_ko, v_spot.answer_name_en,
           v_spot.answer_lat, v_spot.answer_lng;
end;
$$;

revoke all on function public.submit_guess(uuid, text, smallint, double precision, double precision) from public, anon;
grant execute on function public.submit_guess(uuid, text, smallint, double precision, double precision) to authenticated;

-- -----------------------------------------------------------------------------
-- 5b. 비로그인 체험 채점 RPC — 기록/점수는 저장하지 않는다
--     - 라이트(4지선다)만 체험 가능: 지도 거리·정답 좌표는 로그인 후에만 공개
--     - 정답 이름/좌표는 항상 NULL 로 돌려주어 로그인 전 정답 유출을 막는다
-- -----------------------------------------------------------------------------
create or replace function public.preview_guess(
  p_spot_id      uuid,
  p_mode         text,
  p_choice_index smallint default null,
  p_lat          double precision default null,
  p_lng          double precision default null
)
returns table (
  is_correct     boolean,
  distance_km    double precision,
  earned_score   integer,
  answer_name_ko text,
  answer_name_en text,
  answer_lat     double precision,
  answer_lng     double precision
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_spot    public.spots%rowtype;
  v_dist    double precision;
  v_score   integer := 0;
  v_correct boolean := false;
begin
  if p_mode <> 'choice' then
    raise exception 'auth_required' using errcode = 'P0001';
  end if;

  select * into v_spot from public.spots where id = p_spot_id and is_published;
  if not found then
    raise exception 'spot_not_found' using errcode = 'P0001';
  end if;

  if p_choice_index is null or p_choice_index not between 0 and 3 then
    raise exception 'invalid_choice' using errcode = 'P0001';
  end if;
  v_correct := (p_choice_index = v_spot.answer_index);
  v_score   := case when v_correct then 100 else 0 end;

  return query
    select v_correct, v_dist, v_score,
           null::text, null::text,
           null::double precision, null::double precision;
end;
$$;

revoke all on function public.preview_guess(uuid, text, smallint, double precision, double precision) from public;
grant execute on function public.preview_guess(uuid, text, smallint, double precision, double precision) to anon, authenticated;

-- -----------------------------------------------------------------------------
-- 6. 주간 랭킹 뷰 (정답·좌표 노출 없음)
-- -----------------------------------------------------------------------------
-- 주의: 이 뷰는 소유자(postgres) 권한으로 실행되어 RLS 를 우회한다.
--       노출되는 것은 집계값(닉네임·점수·정답 수)뿐이며 정답/좌표는 포함하지 않는다.
create or replace view public.weekly_leaderboard as
select
  g.user_id,
  p.nickname,
  p.level,
  sum(g.earned_score)::integer as score,
  count(*) filter (where g.is_correct)::integer as solved,
  rank() over (order by sum(g.earned_score) desc) as rank_position
from public.guesses g
join public.profiles p on p.id = g.user_id
where g.created_at >= now() - interval '7 days'
group by g.user_id, p.nickname, p.level;

-- 전체 기간 랭킹 (같은 집계, 기간 제한만 없음)
create or replace view public.all_time_leaderboard as
select
  g.user_id,
  p.nickname,
  p.level,
  sum(g.earned_score)::integer as score,
  count(*) filter (where g.is_correct)::integer as solved,
  rank() over (order by sum(g.earned_score) desc) as rank_position
from public.guesses g
join public.profiles p on p.id = g.user_id
group by g.user_id, p.nickname, p.level;

-- -----------------------------------------------------------------------------
-- 7. RLS 활성화
-- -----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.spots     enable row level security;
alter table public.guesses   enable row level security;
alter table public.reports   enable row level security;

-- profiles: 닉네임/점수는 공개, 수정은 본인만
drop policy if exists "profiles_select_all" on public.profiles;
create policy "profiles_select_all"
  on public.profiles for select
  using (true);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- schema 실행 전에 가입한 유저도 앱에서 자기 프로필을 만들 수 있게
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

-- spots: 게시된 문제만 읽기, 작성/수정은 본인만
drop policy if exists "spots_select_published" on public.spots;
create policy "spots_select_published"
  on public.spots for select
  using (is_published = true or auth.uid() = author_id);

drop policy if exists "spots_insert_own" on public.spots;
create policy "spots_insert_own"
  on public.spots for insert
  to authenticated
  with check (auth.uid() = author_id);

drop policy if exists "spots_update_own" on public.spots;
create policy "spots_update_own"
  on public.spots for update
  to authenticated
  using (auth.uid() = author_id)
  with check (auth.uid() = author_id);

drop policy if exists "spots_delete_own" on public.spots;
create policy "spots_delete_own"
  on public.spots for delete
  to authenticated
  using (auth.uid() = author_id);

-- guesses: 내 기록만 조회. INSERT 는 submit_guess() 로만 가능.
drop policy if exists "guesses_select_own" on public.guesses;
create policy "guesses_select_own"
  on public.guesses for select
  to authenticated
  using (auth.uid() = user_id);

-- reports: 로그인 유저가 1회 신고, 본인 신고만 조회
drop policy if exists "reports_insert_own" on public.reports;
create policy "reports_insert_own"
  on public.reports for insert
  to authenticated
  with check (auth.uid() = reporter_id);

drop policy if exists "reports_select_own" on public.reports;
create policy "reports_select_own"
  on public.reports for select
  to authenticated
  using (auth.uid() = reporter_id);

-- -----------------------------------------------------------------------------
-- 8. 컬럼 권한 — 정답 컬럼은 클라이언트에서 아예 조회 불가
--    (RLS 는 행 단위, 컬럼 단위는 GRANT 로 막는다)
-- -----------------------------------------------------------------------------
revoke all on public.spots    from anon, authenticated;
revoke all on public.guesses  from anon, authenticated;
revoke all on public.reports  from anon, authenticated;
revoke all on public.profiles from anon, authenticated;

-- 공개 컬럼만 SELECT 허용 (answer_* / answer_index 제외)
grant select (
  id, author_id, image_url, title_ko, title_en, teaser_ko, teaser_en, choices_json,
  difficulty, play_count, is_published, created_at
) on public.spots to anon, authenticated;

-- 문제 등록 시에는 정답 컬럼도 본인 행에 한해 INSERT 가능
grant insert (
  author_id, image_url, title_ko, title_en, teaser_ko, teaser_en, choices_json, difficulty,
  answer_name_ko, answer_name_en, answer_index, answer_lat, answer_lng, is_published
) on public.spots to authenticated;

grant update (
  image_url, title_ko, title_en, teaser_ko, teaser_en, choices_json, difficulty,
  answer_name_ko, answer_name_en, answer_index, answer_lat, answer_lng, is_published
) on public.spots to authenticated;

grant delete on public.spots to authenticated;

grant select on public.profiles to authenticated;
grant insert (id, nickname, lang) on public.profiles to authenticated;
grant update (nickname, lang) on public.profiles to authenticated;
grant select on public.profiles to anon;

grant select on public.guesses to authenticated;
grant select, insert on public.reports to authenticated;

grant select on public.weekly_leaderboard to anon, authenticated;
grant select on public.all_time_leaderboard to anon, authenticated;

-- -----------------------------------------------------------------------------
-- 9. Storage: 사진 버킷 + 정책 (SQL Editor 한 번 실행으로 같이 생성)
--    - spot-images: public 버킷 (누구나 이미지 읽기)
--    - 쓰기/삭제: 로그인 유저가 자기 uid 폴더에만
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'spot-images',
  'spot-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set public = excluded.public;

drop policy if exists "spot_images_read" on storage.objects;
create policy "spot_images_read"
  on storage.objects for select
  using (bucket_id = 'spot-images');

drop policy if exists "spot_images_insert_own" on storage.objects;
create policy "spot_images_insert_own"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'spot-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "spot_images_update_own" on storage.objects;
create policy "spot_images_update_own"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'spot-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'spot-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "spot_images_delete_own" on storage.objects;
create policy "spot_images_delete_own"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'spot-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
