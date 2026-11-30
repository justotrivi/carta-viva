-- Socios con acceso total (dueños). Solo un dueño puede agregar o quitar a otro. Nunca se puede quitar al último dueño.
create or replace function public.owner_add(p_email text) returns jsonb
language plpgsql security definer set search_path = public, auth as $$
declare uid uuid;
begin
  if not is_super_admin() then raise exception 'NO_AUTORIZADO'; end if;
  select id into uid from auth.users where lower(email) = lower(trim(p_email));
  if uid is null then return jsonb_build_object('ok',false,'error','Esa persona primero debe crear su cuenta en /panel con ese correo.'); end if;
  insert into super_admins(user_id) values (uid) on conflict do nothing;
  delete from social_team where user_id = uid;
  return jsonb_build_object('ok',true);
end $$;

create or replace function public.owner_remove(p_user uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not is_super_admin() then raise exception 'NO_AUTORIZADO'; end if;
  if (select count(*) from super_admins) <= 1 then return jsonb_build_object('ok',false,'error','Debe quedar al menos un dueño.'); end if;
  if p_user = auth.uid() then return jsonb_build_object('ok',false,'error','No puedes quitarte a ti mismo.'); end if;
  delete from super_admins where user_id = p_user;
  return jsonb_build_object('ok',true);
end $$;

create or replace function public.owners_list() returns jsonb
language sql stable security definer set search_path = public, auth as $$
  select case when is_super_admin() then coalesce((select jsonb_agg(jsonb_build_object('user_id',u.id,'email',u.email,'yo',u.id = auth.uid()) order by u.created_at)
    from super_admins s join auth.users u on u.id = s.user_id), '[]'::jsonb) else null end
$$;

revoke execute on function public.owner_add(text), public.owner_remove(uuid), public.owners_list() from public, anon;
grant execute on function public.owner_add(text), public.owner_remove(uuid), public.owners_list() to authenticated;
-- (En producción se dio acceso total a la socia de SOCIAL el 30 nov 2026.)
