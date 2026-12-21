-- Информатика ЕНТ: учётные записи учеников и учителя.
-- Вставьте весь этот файл в Supabase → SQL Editor → New query и нажмите Run.
-- Файл можно запускать повторно: он ничего не удаляет.
-- Первый зарегистрированный на сайте пользователь автоматически становится учителем (admin).

create extension if not exists pgcrypto with schema extensions;   -- для смены пароля учителем (в Supabase уже включено)

create table if not exists public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  login      text unique not null,
  full_name  text not null default '',
  grp        text not null default '',
  role       text not null default 'student' check (role in ('student', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.progress (
  user_id    uuid primary key references public.profiles(id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  summary    jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.progress enable row level security;

-- Является ли текущий пользователь учителем
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Профиль и пустой прогресс создаются автоматически при регистрации
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, login, full_name, grp, role)
  values (
    new.id,
    lower(coalesce(nullif(new.raw_user_meta_data->>'login', ''), split_part(new.email, '@', 1))),
    left(coalesce(new.raw_user_meta_data->>'full_name', ''), 80),
    left(coalesce(new.raw_user_meta_data->>'grp', ''), 20),
    case when exists (select 1 from public.profiles where role = 'admin') then 'student' else 'admin' end
  );
  insert into public.progress (user_id) values (new.id);
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Ученик не может сам себе поменять роль или логин
-- (запросы из SQL Editor идут без пользователя, auth.uid() пустой, им можно всё)
create or replace function public.protect_profile() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    new.role := old.role;
    new.login := old.login;
  end if;
  new.id := old.id;
  return new;
end $$;

drop trigger if exists protect_profile on public.profiles;
create trigger protect_profile before update on public.profiles
  for each row execute function public.protect_profile();

-- Права доступа
drop policy if exists profiles_select on public.profiles;
drop policy if exists profiles_update on public.profiles;
drop policy if exists profiles_delete on public.profiles;
create policy profiles_select on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());
create policy profiles_update on public.profiles for update to authenticated using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());
create policy profiles_delete on public.profiles for delete to authenticated using (public.is_admin() and id <> auth.uid());

drop policy if exists progress_select on public.progress;
drop policy if exists progress_insert on public.progress;
drop policy if exists progress_update on public.progress;
create policy progress_select on public.progress for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy progress_insert on public.progress for insert to authenticated with check (user_id = auth.uid());
create policy progress_update on public.progress for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

grant usage on schema public to authenticated;
revoke all on public.profiles, public.progress from anon;
grant select, update, delete on public.profiles to authenticated;
grant select, insert, update on public.progress to authenticated;
grant execute on function public.is_admin() to authenticated;

-- Учитель удаляет учётную запись ученика целиком (вместе с входом и прогрессом)
create or replace function public.admin_delete_user(uid uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'only admin'; end if;
  if uid = auth.uid() then raise exception 'cannot delete yourself'; end if;
  delete from auth.users where id = uid;
end $$;

-- Учитель задаёт ученику новый пароль (если ученик его забыл)
create or replace function public.admin_set_password(uid uuid, new_password text) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.is_admin() then raise exception 'only admin'; end if;
  if length(coalesce(new_password, '')) < 6 then raise exception 'password should be at least 6 characters'; end if;
  update auth.users set encrypted_password = extensions.crypt(new_password, extensions.gen_salt('bf')), updated_at = now() where id = uid;
end $$;

revoke all on function public.admin_delete_user(uuid), public.admin_set_password(uuid, text) from public, anon;
grant execute on function public.admin_delete_user(uuid), public.admin_set_password(uuid, text) to authenticated;
