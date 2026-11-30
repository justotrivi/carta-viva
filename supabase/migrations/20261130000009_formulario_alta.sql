-- Formulario de alta: lo que el cliente envía para montar Carta Viva (30 nov 2026)
-- El cliente entra con un link privado (/alta/TOKEN), sin cuenta. Guarda por partes y sube archivos.
-- SOCIAL (dueños y equipo) ve las respuestas y los archivos en el Centro de control.

create table if not exists public.onboarding (
  id           uuid primary key default gen_random_uuid(),
  client_id    uuid not null unique references public.clients(id) on delete cascade,
  token        text not null unique default encode(extensions.gen_random_bytes(16), 'hex'),
  status       text not null default 'pendiente' check (status in ('pendiente','en_progreso','recibido')),
  data         jsonb not null default '{}'::jsonb,
  files        jsonb not null default '[]'::jsonb,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  submitted_at timestamptz
);
alter table public.onboarding enable row level security;
revoke all on public.onboarding from anon, authenticated;

-- ¿El token es válido para subir archivos? (lo usa la política de Storage)
create or replace function public.onboarding_token_ok(p_token text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from onboarding where token = p_token)
$$;

-- SOCIAL: crear (o traer) el link del formulario de un cliente
create or replace function public.center_onboarding_link(p_client uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare o onboarding;
begin
  if not is_social_team() then raise exception 'NO_AUTORIZADO'; end if;
  insert into onboarding(client_id) values (p_client) on conflict (client_id) do nothing;
  select * into o from onboarding where client_id = p_client;
  return jsonb_build_object('ok',true,'token',o.token,'status',o.status);
end $$;

-- SOCIAL: estado del formulario de todos los clientes
create or replace function public.center_onboarding_all() returns jsonb
language sql stable security definer set search_path = public as $$
  select case when is_social_team() then coalesce((select jsonb_agg(jsonb_build_object('client_id',client_id,'token',token,'status',status,
    'updated_at',updated_at,'submitted_at',submitted_at,'files',jsonb_array_length(files))) from onboarding), '[]'::jsonb) else null end
$$;

-- SOCIAL: respuestas completas de un cliente
create or replace function public.center_onboarding(p_client uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select case when is_social_team() then (select jsonb_build_object('token',token,'status',status,'data',data,'files',files,
    'updated_at',updated_at,'submitted_at',submitted_at) from onboarding where client_id = p_client) else null end
$$;

-- Cliente: abrir su formulario con el link
create or replace function public.onboarding_get(p_token text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('client', c.name, 'sector', c.sector, 'status', o.status, 'data', o.data, 'files', o.files, 'submitted_at', o.submitted_at)
    from onboarding o join clients c on c.id = o.client_id where o.token = p_token
$$;

-- Cliente: guardar avance (y enviar al final)
create or replace function public.onboarding_save(p_token text, p_data jsonb, p_submit boolean default false) returns jsonb
language plpgsql security definer set search_path = public as $$
declare o onboarding;
begin
  select * into o from onboarding where token = p_token for update;
  if o.id is null then return jsonb_build_object('ok',false,'error','Este link no existe. Pídele uno nuevo a SOCIAL.'); end if;
  if jsonb_typeof(p_data) <> 'object' or length(p_data::text) > 200000 then return jsonb_build_object('ok',false,'error','Hay demasiado texto. Envía lo largo como archivo.'); end if;
  update onboarding set data = data || p_data, updated_at = now(),
    status = case when p_submit then 'recibido' when status = 'pendiente' then 'en_progreso' else status end,
    submitted_at = case when p_submit then now() else submitted_at end
  where id = o.id;
  return jsonb_build_object('ok',true);
end $$;

-- Cliente: registrar un archivo ya subido a Storage (carpeta = su token)
create or replace function public.onboarding_add_file(p_token text, p_field text, p_path text, p_name text, p_size bigint) returns jsonb
language plpgsql security definer set search_path = public as $$
declare o onboarding;
begin
  select * into o from onboarding where token = p_token for update;
  if o.id is null or split_part(p_path, '/', 1) <> p_token then return jsonb_build_object('ok',false,'error','Link no válido.'); end if;
  if jsonb_array_length(o.files) >= 200 then return jsonb_build_object('ok',false,'error','Llegaste al máximo de archivos. Envía el resto por un link de Drive.'); end if;
  update onboarding set files = files || jsonb_build_array(jsonb_build_object('field',left(p_field,60),'path',p_path,'name',left(p_name,200),'size',p_size,'at',now())),
    updated_at = now(), status = case when status = 'pendiente' then 'en_progreso' else status end
  where id = o.id;
  return jsonb_build_object('ok',true);
end $$;

create or replace function public.onboarding_remove_file(p_token text, p_path text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  update onboarding set files = coalesce((select jsonb_agg(f) from jsonb_array_elements(files) f where f->>'path' <> p_path), '[]'::jsonb), updated_at = now()
   where token = p_token;
  return jsonb_build_object('ok',true);
end $$;

revoke execute on function public.onboarding_token_ok(text), public.center_onboarding_link(uuid), public.center_onboarding_all(), public.center_onboarding(uuid),
  public.onboarding_get(text), public.onboarding_save(text,jsonb,boolean), public.onboarding_add_file(text,text,text,text,bigint), public.onboarding_remove_file(text,text) from public;
grant execute on function public.onboarding_get(text), public.onboarding_save(text,jsonb,boolean), public.onboarding_add_file(text,text,text,text,bigint),
  public.onboarding_remove_file(text,text), public.onboarding_token_ok(text) to anon, authenticated;
grant execute on function public.center_onboarding_link(uuid), public.center_onboarding_all(), public.center_onboarding(uuid) to authenticated;

-- Archivos: carpeta privada por token. El cliente solo puede subir a su carpeta; SOCIAL puede ver y bajar.
insert into storage.buckets (id, name, public, file_size_limit) values ('onboarding', 'onboarding', false, 52428800)
  on conflict (id) do update set public = false, file_size_limit = 52428800;
drop policy if exists onboarding_upload on storage.objects;
create policy onboarding_upload on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'onboarding' and public.onboarding_token_ok((storage.foldername(name))[1]));
drop policy if exists onboarding_read on storage.objects;
create policy onboarding_read on storage.objects for select to authenticated
  using (bucket_id = 'onboarding' and public.is_social_team());
