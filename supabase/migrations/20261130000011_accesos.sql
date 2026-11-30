-- Accesos: dónde se entra a cada software que usa Carta Viva, con qué cuenta y quién tiene acceso.
-- NUNCA guarda contraseñas: las claves viven en el gestor de contraseñas (Bitwarden) y cada persona usa su propia cuenta.

create table if not exists public.access_registry (
  id          uuid primary key default gen_random_uuid(),
  service     text not null,
  purpose     text not null default '',
  login_url   text not null default '',
  account     text not null default '',      -- correo o usuario dueño de la cuenta (no la clave)
  who         text not null default '',      -- quiénes tienen acceso con su propia cuenta
  secret_at   text not null default 'Bitwarden · bóveda SOCIAL',
  plan        text not null default '',
  status      text not null default 'activo' check (status in ('activo','por_configurar','pausado')),
  client_id   uuid references public.clients(id) on delete set null,
  notes       text not null default '',
  owners_only boolean not null default false,
  sort        int not null default 100,
  archived    boolean not null default false,   -- se archiva, no se borra
  updated_at  timestamptz not null default now()
);
alter table public.access_registry enable row level security;
revoke all on public.access_registry from anon, authenticated;

create or replace function public.center_access() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v_super boolean := is_super_admin();
begin
  if not is_social_team() then raise exception 'NO_AUTORIZADO'; end if;
  return coalesce((select jsonb_agg(to_jsonb(a) || jsonb_build_object('client_name', c.name) order by a.client_id nulls first, a.sort, a.service)
    from access_registry a left join clients c on c.id = a.client_id where not a.archived and (v_super or not a.owners_only)), '[]'::jsonb);
end $$;

create or replace function public.center_save_access(p jsonb) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_id uuid := nullif(p->>'id','')::uuid; v_txt text;
begin
  if not is_super_admin() then raise exception 'NO_AUTORIZADO'; end if;
  v_txt := lower(coalesce(p->>'notes','') || ' ' || coalesce(p->>'account','') || ' ' || coalesce(p->>'who',''));
  if v_txt ~ '(contrase(ñ|n)a|password|clave)\s*[:=]' then raise exception 'NO_GUARDES_CLAVES'; end if;
  if v_id is null then
    insert into access_registry (service, purpose, login_url, account, who, secret_at, plan, status, client_id, notes, owners_only)
    values (p->>'service', coalesce(p->>'purpose',''), coalesce(p->>'login_url',''), coalesce(p->>'account',''), coalesce(p->>'who',''),
      coalesce(nullif(p->>'secret_at',''),'Bitwarden · bóveda SOCIAL'), coalesce(p->>'plan',''), coalesce(nullif(p->>'status',''),'activo'),
      nullif(p->>'client_id','')::uuid, coalesce(p->>'notes',''), coalesce((p->>'owners_only')::boolean,false))
    returning id into v_id;
  else
    update access_registry set service = p->>'service', purpose = coalesce(p->>'purpose',''), login_url = coalesce(p->>'login_url',''),
      account = coalesce(p->>'account',''), who = coalesce(p->>'who',''), secret_at = coalesce(nullif(p->>'secret_at',''),'Bitwarden · bóveda SOCIAL'),
      plan = coalesce(p->>'plan',''), status = coalesce(nullif(p->>'status',''),'activo'), client_id = nullif(p->>'client_id','')::uuid,
      notes = coalesce(p->>'notes',''), owners_only = coalesce((p->>'owners_only')::boolean,false),
      archived = coalesce((p->>'archived')::boolean,false), updated_at = now()
    where id = v_id;
  end if;
  return v_id;
end $$;

grant execute on function public.center_access(), public.center_save_access(jsonb) to authenticated;

insert into public.access_registry (service, purpose, login_url, account, who, plan, status, notes, owners_only, sort) values
 ('Carta Viva (panel)','La app: Centro de control, Biblioteca y panel de cada marca.','https://carta-viva-beta.vercel.app/panel','trivinodesign10@gmail.com (dueño)','Justo y Stephy (dueños). Equipo: cada uno con su correo.','', 'activo','Para dar acceso: Centro de control → Socios o Equipo, con el correo de la persona.',false,1),
 ('Supabase','Base de datos, usuarios y archivos privados (proyecto onhjkqcioduagxrawael, org SOCIAL).','https://supabase.com/dashboard/project/onhjkqcioduagxrawael','Por confirmar','Justo. Conectado a Claude para los agentes.','Free → pasar a Pro (US$25/mes) antes del 3.er cliente al aire','activo','Activar copias diarias al pasar a Pro.',true,2),
 ('Vercel','Publica la app en internet (proyecto carta-viva).','https://vercel.com/dashboard','Por confirmar','Justo','Hobby → Pro (US$20/mes): Hobby no permite uso comercial','activo','',true,3),
 ('GitHub','Código de la app (justotrivi/carta-viva).','https://github.com/justotrivi/carta-viva','justotrivi','Justo','Gratis','activo','',true,4),
 ('Claude (Team)','Agentes: vigilante, correo, contador y gerente de producto.','https://claude.ai','Por confirmar','Justo, Stephy','US$25 por persona al mes','activo','Las tareas programadas están en claude.ai → Tareas programadas.',true,5),
 ('Bitwarden (Teams)','Gestor de contraseñas del equipo: aquí viven TODAS las claves.','https://vault.bitwarden.com','Por crear','Justo, Stephy y quien ustedes agreguen','US$4 por persona al mes','por_configurar','Crear la bóveda "SOCIAL" y una colección por cliente.',false,6),
 ('Gmail de SOCIAL','Correo que revisa el agente de recepción (solo deja borradores).','https://mail.google.com','Por confirmar','Justo','','activo','',true,7),
 ('UptimeRobot','Avisa si la app se cae.','https://uptimerobot.com','Por crear','Justo','Gratis (o ~US$10/mes)','por_configurar','Monitorear /panel y la carta de cada cliente.',false,8),
 ('WhatsApp Cloud API (Meta)','Mensajes del asistente y campañas de cada cliente.','https://business.facebook.com','A nombre de cada cliente','SOCIAL como socio o administrador invitado','Marketing ~US$0,0144 por mensaje; utilidad ~US$0,0009','por_configurar','Cada cliente tiene su propio Meta Business. Nunca pedir su clave: que invite a SOCIAL.',false,9),
 ('Perfil de Google de cada negocio','Reseñas y mapa.','https://business.google.com','A nombre de cada cliente','SOCIAL como administrador invitado','Gratis','por_configurar','Se pide en el formulario de alta.',false,10);

insert into public.access_registry (service, purpose, login_url, account, who, status, client_id, notes, sort)
select s.service, s.purpose, s.url, 'A nombre del cliente', 'SOCIAL invitado como administrador', 'por_configurar', c.id, s.notes, s.sort
from clients c cross join (values
  ('Meta Business del cliente','WhatsApp del asistente, Instagram y anuncios.','https://business.facebook.com','Pedir invitación desde el formulario de alta.',20),
  ('Perfil de Google del cliente','Reseñas y mapa.','https://business.google.com','Pedir invitación desde el formulario de alta.',21)
) s(service, purpose, url, notes, sort)
where c.status <> 'retirado' and c.name <> 'Baluarte San Francisco Javier';
