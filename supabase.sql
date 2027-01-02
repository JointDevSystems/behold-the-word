-- Replace the email, then run once in the Supabase SQL editor. Keep "Confirm email" switched on.
create table public.live(id int primary key check(id=1), video text not null default '');
insert into public.live values(1,'');
create function public.is_pastor() returns boolean language sql stable as $$ select coalesce(auth.jwt()->>'email'='pastor@example.com',false) $$;
alter table public.live enable row level security;
create policy read_live on public.live for select to authenticated using(true);
create policy pastor_live on public.live for update to authenticated using(public.is_pastor()) with check(public.is_pastor());
