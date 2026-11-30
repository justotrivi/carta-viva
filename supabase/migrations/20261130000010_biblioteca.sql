-- Biblioteca SOCIAL: el lugar donde descansa todo (contratos, propuestas, videos, formularios, manuales, demos y links).
-- Solo dueños y equipo. Lo marcado "solo dueños" (contratos, plata) solo lo ven los dueños.

create table if not exists public.resources (
  id          uuid primary key default gen_random_uuid(),
  category    text not null check (category in ('contratos','propuestas','videos','formularios','manuales','demos','marca','otros')),
  title       text not null,
  description text not null default '',
  kind        text not null check (kind in ('archivo','link')),
  path        text,          -- archivo en el bucket privado 'recursos'
  url         text,          -- link
  size        bigint,
  client_id   uuid references public.clients(id) on delete set null,
  owners_only boolean not null default false,
  sort        int not null default 100,
  created_by  uuid default auth.uid(),
  created_at  timestamptz not null default now(),
  check ((kind = 'archivo' and path is not null) or (kind = 'link' and url is not null))
);
alter table public.resources enable row level security;
revoke all on public.resources from anon, authenticated;

create or replace function public.center_resources() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v_super boolean := is_super_admin();
begin
  if not is_social_team() then raise exception 'NO_AUTORIZADO'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object(
      'id', r.id, 'category', r.category, 'title', r.title, 'description', r.description, 'kind', r.kind,
      'path', r.path, 'url', r.url, 'size', r.size, 'client_id', r.client_id, 'client_name', c.name,
      'owners_only', r.owners_only, 'created_at', r.created_at) order by r.category, r.sort, r.created_at desc)
    from resources r left join clients c on c.id = r.client_id
    where v_super or not r.owners_only), '[]'::jsonb);
end $$;

create or replace function public.center_save_resource(p jsonb) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_id uuid := nullif(p->>'id','')::uuid; v_only boolean := coalesce((p->>'owners_only')::boolean, false);
begin
  if not is_social_team() then raise exception 'NO_AUTORIZADO'; end if;
  if v_only and not is_super_admin() then raise exception 'NO_AUTORIZADO'; end if;
  if v_id is null then
    insert into resources (category, title, description, kind, path, url, size, client_id, owners_only)
    values (p->>'category', p->>'title', coalesce(p->>'description',''), p->>'kind', nullif(p->>'path',''), nullif(p->>'url',''),
            nullif(p->>'size','')::bigint, nullif(p->>'client_id','')::uuid, v_only)
    returning id into v_id;
  else
    if not is_super_admin() and exists(select 1 from resources where id = v_id and owners_only) then raise exception 'NO_AUTORIZADO'; end if;
    update resources set category = p->>'category', title = p->>'title', description = coalesce(p->>'description',''),
      url = coalesce(nullif(p->>'url',''), url), client_id = nullif(p->>'client_id','')::uuid, owners_only = v_only
    where id = v_id;
  end if;
  return v_id;
end $$;

-- Borrar: solo dueños. Devuelve el path para que la app borre el archivo del bucket.
create or replace function public.center_delete_resource(p_id uuid) returns text
language plpgsql security definer set search_path = public as $$
declare v_path text;
begin
  if not is_super_admin() then raise exception 'NO_AUTORIZADO'; end if;
  delete from resources where id = p_id returning path into v_path;
  return v_path;
end $$;

-- ¿Puede este usuario leer este archivo del bucket?
create or replace function public.resource_can_read(p_path text) returns boolean
language sql stable security definer set search_path = public as $$
  select is_social_team() and (is_super_admin() or not exists(select 1 from resources where path = p_path and owners_only));
$$;

grant execute on function public.center_resources(), public.center_save_resource(jsonb), public.center_delete_resource(uuid),
  public.resource_can_read(text) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit) values ('recursos', 'recursos', false, 52428800)
  on conflict (id) do update set public = false, file_size_limit = 52428800;
drop policy if exists recursos_read on storage.objects;
create policy recursos_read on storage.objects for select to authenticated
  using (bucket_id = 'recursos' and public.resource_can_read(name));
drop policy if exists recursos_upload on storage.objects;
create policy recursos_upload on storage.objects for insert to authenticated
  with check (bucket_id = 'recursos' and public.is_social_team());
drop policy if exists recursos_delete on storage.objects;
create policy recursos_delete on storage.objects for delete to authenticated
  using (bucket_id = 'recursos' and public.is_super_admin());

-- Links que ya existen
insert into public.resources (category, title, description, kind, url, sort, client_id) values
 ('demos','App Carta Viva (producción)','La app principal: carta de cada marca, panel y Centro de control.','link','https://carta-viva-beta.vercel.app/panel',1,null),
 ('demos','Página de venta de Carta Viva','Landing para mandar a prospectos.','link','https://carta-viva-beta.vercel.app/landing/',2,null),
 ('demos','La Única · carta en vivo','Primer cliente al aire.','link','https://carta-viva-beta.vercel.app/la-unica',3,(select id from clients where name='La Única')),
 ('demos','Demo Dra. Mayra Carrillo','Demo para salud y estética.','link','https://claude.ai/artifact/FsTdmncJvZyEHLE5LawcDH',10,(select id from clients where name='Dra. Mayra Carrillo · Cartagena')),
 ('demos','Demo El Baluarte San Francisco Javier','','link','https://claude.ai/artifact/W8FCKcGVdizvsFAbSKswuz',11,(select id from clients where name='El Baluarte San Francisco Javier')),
 ('demos','Demo La Única · comensal','','link','https://claude.ai/artifact/41aveNmuSZ7LHCbUbnS7Sa',12,(select id from clients where name='La Única')),
 ('demos','Demo La Única · panel del dueño','','link','https://claude.ai/artifact/UAyq1j2AAKaJBYLyiWXqUF',13,(select id from clients where name='La Única')),
 ('demos','Demo La Única · tarjeta de fidelización','','link','https://claude.ai/artifact/F6BvfT7XWzpmZifBsoxEsC',14,(select id from clients where name='La Única')),
 ('demos','Carta Viva · Portafolio','','link','https://claude.ai/artifact/1sBbfTBqpT9qiW5BLLnLxC',20,null),
 ('demos','Carta Viva · SOCIAL','','link','https://claude.ai/artifact/PqNG1NbE2asYKbPXV1iYMC',21,null),
 ('manuales','Documento central · Carta Viva Pro','Qué es, precios, hoja de ruta y pipeline.','link','https://claude.ai/artifact/HcHcHs1mXwvvUCDZ55c5QC',1,null),
 ('marca','Identidad SOCIAL 2027 (logo nuevo)','Ícono, wordmark social., colores y tipografías.','link','https://claude.ai/artifact/AZqvfAU6xdowqwsQw5igu5',1,null),
 ('marca','Página web #SOCIAL','','link','https://claude.ai/artifact/3AR8UAtX2JX5BuNZs4q76U',2,null),
 ('otros','Social OS','Espacio de trabajo de SOCIAL con cada marca.','link','https://claude.ai/artifact/WCF1syY1Msve5WHsoJ8DDa',1,null);
