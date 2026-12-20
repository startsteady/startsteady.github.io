-- =====================================================================================================
-- Start Steady: before-and-after check (run once in the Supabase SQL editor, project "trading-room")
-- Written 20 Dec 2026.
--
-- What it adds
--   * public.learning_checks   one row per person who CHOSE to share their check answers. No name, email, account id,
--                              IP address or exact time: just right/wrong per topic, confidence 1-5, which of the five
--                              levels they had passed, and the dates.
--
-- How it stays safe
--   * Row-level security is ON with no policies, and all table rights are revoked, so nobody can read or change the
--     table from the website. Only you can see it, in the Supabase dashboard.
--   * Visitors can only call the three functions below. Each needs the row's random code (a UUID), which is made in
--     the visitor's browser and stays there, so nobody can change or delete someone else's row.
--   * None of the functions return any data. Answers can't be changed once saved, only deleted.
--   * Limit: 500 new rows a day in total, so nobody can fill the database.
--   * Topic order in every list: spreading risk, big falls, compounding, fees, scams.
-- =====================================================================================================

create table public.learning_checks (
  id                 uuid primary key,
  first_set          text not null check (first_set in ('A', 'B')),
  before_correct     boolean[] not null check (cardinality(before_correct) = 5 and array_position(before_correct, null) is null),
  before_confidence  smallint not null check (before_confidence between 1 and 5),
  before_levels      boolean[] not null check (cardinality(before_levels) = 5 and array_position(before_levels, null) is null),
  before_on          date not null default current_date,
  after_correct      boolean[] check (cardinality(after_correct) = 5 and array_position(after_correct, null) is null),
  after_confidence   smallint check (after_confidence between 1 and 5),
  after_levels       boolean[] check (cardinality(after_levels) = 5 and array_position(after_levels, null) is null),
  after_on           date,
  -- the "after" half is either all there or not there at all
  check (num_nulls(after_correct, after_confidence, after_levels, after_on) in (0, 4))
);
create index learning_checks_before_on_idx on public.learning_checks (before_on);

alter table public.learning_checks enable row level security;
revoke all on public.learning_checks from public, anon, authenticated;


-- ---------- Save the first check ----------
create or replace function public.save_check_before(
  p_id uuid, p_first_set text, p_correct boolean[], p_confidence int, p_levels boolean[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.learning_checks c where c.before_on = current_date) >= 500 then
    raise exception 'Too many answers today. Please try again tomorrow.';
  end if;
  insert into public.learning_checks (id, first_set, before_correct, before_confidence, before_levels)
  values (p_id, p_first_set, p_correct, p_confidence, p_levels)
  on conflict (id) do nothing;   -- sent twice (e.g. bad connection): keep the first
end;
$$;

-- ---------- Save the second check (once) ----------
create or replace function public.save_check_after(
  p_id uuid, p_correct boolean[], p_confidence int, p_levels boolean[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.learning_checks c
     set after_correct = p_correct, after_confidence = p_confidence, after_levels = p_levels, after_on = current_date
   where c.id = p_id and c.after_on is null;
end;
$$;

-- ---------- Stop sharing: delete the row ----------
create or replace function public.delete_check(p_id uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.learning_checks c where c.id = p_id;
$$;

-- ---------- Who can call what ----------
revoke all on function public.save_check_before(uuid, text, boolean[], int, boolean[]),
  public.save_check_after(uuid, boolean[], int, boolean[]), public.delete_check(uuid) from public;
grant execute on function public.save_check_before(uuid, text, boolean[], int, boolean[]),
  public.save_check_after(uuid, boolean[], int, boolean[]), public.delete_check(uuid) to anon, authenticated;


-- =====================================================================================================
-- To see the results later, run these on their own (they change nothing). Always report "started" next to
-- "finished_both": people who stop halfway aren't in the averages. This has no comparison group, so it can show
-- that scores changed, not prove that the site caused it.
-- =====================================================================================================
-- Overall:
-- select count(*) as started, count(after_on) as finished_both,
--        round(avg(cardinality(array_positions(before_correct, true))) filter (where after_on is not null), 2) as before_out_of_5,
--        round(avg(cardinality(array_positions(after_correct, true))), 2) as after_out_of_5,
--        round(avg(before_confidence) filter (where after_on is not null), 2) as confidence_before,
--        round(avg(after_confidence), 2) as confidence_after
-- from public.learning_checks;
--
-- By topic, only for people who passed that topic's level in between:
-- select t.topic, count(*) as people,
--        round(100.0 * avg(before_correct[t.n]::int)) as pct_right_before,
--        round(100.0 * avg(after_correct[t.n]::int)) as pct_right_after
-- from public.learning_checks,
--      (values (1, 'Spreading risk'), (2, 'Big falls'), (3, 'Compounding'), (4, 'Fees'), (5, 'Scams')) as t(n, topic)
-- where after_on is not null and after_levels[t.n] and not before_levels[t.n]
-- group by t.n, t.topic order by t.n;
