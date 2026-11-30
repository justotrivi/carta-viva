-- Carta Viva · Centro de control SOCIAL (30 nov 2026)
-- Roles:
--   dueño SOCIAL  = super_admins  (todo: clientes, pagos, equipo, marcas)
--   equipo SOCIAL = social_team   (ve el Centro de control sin plata; edita las marcas que se le asignen)
--   cliente       = tenant_admins (solo su marca)
-- Todo el Centro de control se lee y se escribe con funciones: las tablas no se tocan directo.

create table if not exists public.social_team (
  user_id  uuid primary key references auth.users(id) on delete cascade,
  name     text not null default '',
  added_at timestamptz not null default now()
);

create table if not exists public.clients (
  id                 uuid primary key default gen_random_uuid(),
  name               text not null,
  city               text not null default 'Cartagena',
  sector             text not null default 'restaurante',   -- restaurante, hotel, bar, club de playa, salud, otro
  plan               text not null default 'Pro',            -- Carta Viva, Fidelización, Pro, Hotel
  status             text not null default 'montaje' check (status in ('prospecto','montaje','al_aire','pausado','retirado')),
  contact_name       text not null default '',
  contact_whatsapp   text not null default '',
  contact_email      text not null default '',
  responsable        text not null default '',               -- quién del equipo lo lleva
  link_url           text not null default '',
  tenant_id          uuid references public.tenants(id) on delete set null,
  start_date         date,
  launch_date        date,
  content_updated_at date,                                   -- última actualización de promos/eventos
  notes              text not null default '',
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create table if not exists public.client_billing (
  client_id    uuid primary key references public.clients(id) on delete cascade,
  setup_list   int,            -- precio de lista de la implementación (COP sin IVA)
  setup_pct    int,            -- descuento en %
  setup_total  int,            -- valor final de la implementación
  monthly_fee  int,            -- mensualidad (COP sin IVA)
  price_frozen_until date,     -- mensualidad congelada hasta
  paid_until   date,           -- mensualidad pagada hasta (incluido)
  notes        text not null default ''
);

create table if not exists public.payments (
  id         uuid primary key default gen_random_uuid(),
  client_id  uuid not null references public.clients(id) on delete cascade,
  paid_on    date not null default (now() at time zone 'America/Bogota')::date,
  amount     int not null check (amount > 0),
  concept    text not null check (concept in ('implementacion','mensualidad','extra')),
  note       text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists payments_client on public.payments(client_id, paid_on desc);

create table if not exists public.client_tasks (
  id         uuid primary key default gen_random_uuid(),
  client_id  uuid not null references public.clients(id) on delete cascade,
  title      text not null,
  assignee   text not null default '',
  due_on     date,
  done       boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists tasks_client on public.client_tasks(client_id, done);

alter table public.social_team    enable row level security;
alter table public.clients        enable row level security;
alter table public.client_billing enable row level security;
alter table public.payments       enable row level security;
alter table public.client_tasks   enable row level security;
revoke all on public.social_team, public.clients, public.client_billing, public.payments, public.client_tasks from anon, authenticated;

create or replace function public.is_social_team() returns boolean
language sql stable security definer set search_path = public as $$
  select is_super_admin() or exists(select 1 from social_team where user_id = auth.uid())
$$;

create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as $$
  select case when is_super_admin() then 'dueno'
              when exists(select 1 from social_team where user_id = auth.uid()) then 'equipo'
              when exists(select 1 from tenant_admins where user_id = auth.uid()) then 'cliente'
              else 'ninguno' end
$$;

-- Tablero: una fila por cliente. La plata solo la ve el dueño.
create or replace function public.center_overview() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare sup boolean := is_super_admin(); hoy date := (now() at time zone 'America/Bogota')::date;
begin
  if not is_social_team() then raise exception 'NO_AUTORIZADO'; end if;
  return jsonb_build_object(
    'role', my_role(),
    'today', hoy,
    'clients', coalesce((select jsonb_agg(row order by row->>'name') from (
      select jsonb_build_object(
        'id', c.id, 'name', c.name, 'city', c.city, 'sector', c.sector, 'plan', c.plan, 'status', c.status,
        'contact_name', c.contact_name, 'contact_whatsapp', c.contact_whatsapp, 'contact_email', c.contact_email,
        'responsable', c.responsable, 'link_url', c.link_url, 'tenant_id', c.tenant_id,
        'tenant_slug', (select slug from tenants where id = c.tenant_id),
        'start_date', c.start_date, 'launch_date', c.launch_date, 'content_updated_at', c.content_updated_at, 'notes', c.notes,
        'tasks', coalesce((select jsonb_agg(jsonb_build_object('id',k.id,'title',k.title,'assignee',k.assignee,'due_on',k.due_on,'done',k.done) order by k.done, k.due_on nulls last, k.created_at)
                  from client_tasks k where k.client_id = c.id and (not k.done or k.created_at > now() - interval '14 days')), '[]'::jsonb),
        'week', case when c.tenant_id is null then null else jsonb_build_object(
                  'members_new', (select count(*) from members m where m.tenant_id = c.tenant_id and m.created_at > now() - interval '7 days'),
                  'members_total', (select count(*) from members m where m.tenant_id = c.tenant_id),
                  'visits', (select count(*) from visits v where v.tenant_id = c.tenant_id and v.created_at > now() - interval '7 days'),
                  'ratings', (select count(*) from feedback f where f.tenant_id = c.tenant_id and f.created_at > now() - interval '7 days'),
                  'avg', (select round(avg(stars)::numeric,1) from feedback f where f.tenant_id = c.tenant_id and f.created_at > now() - interval '30 days')) end,
        'billing', case when sup then (select jsonb_build_object('setup_list',b.setup_list,'setup_pct',b.setup_pct,'setup_total',b.setup_total,
                    'monthly_fee',b.monthly_fee,'price_frozen_until',b.price_frozen_until,'paid_until',b.paid_until,'notes',b.notes,
                    'setup_paid', (select coalesce(sum(amount),0) from payments p where p.client_id = c.id and p.concept = 'implementacion'),
                    'payments', coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'paid_on',p.paid_on,'amount',p.amount,'concept',p.concept,'note',p.note) order by p.paid_on desc)
                                 from (select * from payments p where p.client_id = c.id order by paid_on desc limit 12) p), '[]'::jsonb))
                   from client_billing b where b.client_id = c.id) else null end
      ) as row from clients c where c.status <> 'retirado') q), '[]'::jsonb),
    'team', case when sup then coalesce((select jsonb_agg(jsonb_build_object('user_id',s.user_id,'name',s.name,'email',u.email) order by s.name)
                  from social_team s join auth.users u on u.id = s.user_id), '[]'::jsonb) else null end
  );
end $$;

-- Crear o editar un cliente (equipo y dueño). p = {id?, name, city, sector, plan, status, ...}
create or replace function public.center_save_client(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare cid uuid := nullif(p->>'id','')::uuid;
begin
  if not is_social_team() then raise exception 'NO_AUTORIZADO'; end if;
  if coalesce(trim(p->>'name'),'') = '' then return jsonb_build_object('ok',false,'error','Falta el nombre del cliente.'); end if;
  if cid is null then
    insert into clients(name) values (trim(p->>'name')) returning id into cid;
  end if;
  update clients set
    name = trim(p->>'name'),
    city = coalesce(p->>'city', city), sector = coalesce(p->>'sector', sector), plan = coalesce(p->>'plan', plan),
    status = coalesce(p->>'status', status),
    contact_name = coalesce(p->>'contact_name', contact_name), contact_whatsapp = coalesce(p->>'contact_whatsapp', contact_whatsapp),
    contact_email = coalesce(p->>'contact_email', contact_email), responsable = coalesce(p->>'responsable', responsable),
    link_url = coalesce(p->>'link_url', link_url),
    tenant_id = case when p ? 'tenant_id' then nullif(p->>'tenant_id','')::uuid else tenant_id end,
    start_date = case when p ? 'start_date' then nullif(p->>'start_date','')::date else start_date end,
    launch_date = case when p ? 'launch_date' then nullif(p->>'launch_date','')::date else launch_date end,
    content_updated_at = case when p ? 'content_updated_at' then nullif(p->>'content_updated_at','')::date else content_updated_at end,
    notes = coalesce(p->>'notes', notes), updated_at = now()
  where id = cid;
  return jsonb_build_object('ok',true,'id',cid);
exception when check_violation then return jsonb_build_object('ok',false,'error','Estado no válido.');
end $$;

-- Plata del cliente (solo dueño)
create or replace function public.center_save_billing(p_client uuid, p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not is_super_admin() then raise exception 'NO_AUTORIZADO'; end if;
  insert into client_billing(client_id) values (p_client) on conflict do nothing;
  update client_billing set
    setup_list = case when p ? 'setup_list' then nullif(p->>'setup_list','')::int else setup_list end,
    setup_pct = case when p ? 'setup_pct' then nullif(p->>'setup_pct','')::int else setup_pct end,
    setup_total = case when p ? 'setup_total' then nullif(p->>'setup_total','')::int else setup_total end,
    monthly_fee = case when p ? 'monthly_fee' then nullif(p->>'monthly_fee','')::int else monthly_fee end,
    price_frozen_until = case when p ? 'price_frozen_until' then nullif(p->>'price_frozen_until','')::date else price_frozen_until end,
    paid_until = case when p ? 'paid_until' then nullif(p->>'paid_until','')::date else paid_until end,
    notes = coalesce(p->>'notes', notes)
  where client_id = p_client;
  return jsonb_build_object('ok',true);
end $$;

-- Registrar un pago (solo dueño). La mensualidad corre "pagado hasta" un mes.
create or replace function public.center_add_payment(p_client uuid, p_paid_on date, p_amount int, p_concept text, p_note text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare hasta date;
begin
  if not is_super_admin() then raise exception 'NO_AUTORIZADO'; end if;
  if coalesce(p_amount,0) <= 0 then return jsonb_build_object('ok',false,'error','Escribe el valor del pago.'); end if;
  insert into payments(client_id, paid_on, amount, concept, note) values (p_client, coalesce(p_paid_on, (now() at time zone 'America/Bogota')::date), p_amount, p_concept, coalesce(p_note,''));
  if p_concept = 'mensualidad' then
    insert into client_billing(client_id) values (p_client) on conflict do nothing;
    select paid_until into hasta from client_billing where client_id = p_client;
    update client_billing set paid_until = (coalesce(hasta, coalesce(p_paid_on, (now() at time zone 'America/Bogota')::date) - 1) + interval '1 month')::date
     where client_id = p_client;
  end if;
  return jsonb_build_object('ok',true);
exception when check_violation then return jsonb_build_object('ok',false,'error','Concepto no válido.');
end $$;

create or replace function public.center_delete_payment(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not is_super_admin() then raise exception 'NO_AUTORIZADO'; end if;
  delete from payments where id = p_id;
  return jsonb_build_object('ok',true);
end $$;

-- Pendientes (equipo y dueño)
create or replace function public.center_save_task(p_client uuid, p_title text, p_assignee text, p_due date) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not is_social_team() then raise exception 'NO_AUTORIZADO'; end if;
  if coalesce(trim(p_title),'') = '' then return jsonb_build_object('ok',false,'error','Escribe el pendiente.'); end if;
  insert into client_tasks(client_id, title, assignee, due_on) values (p_client, trim(p_title), coalesce(trim(p_assignee),''), p_due);
  return jsonb_build_object('ok',true);
end $$;

create or replace function public.center_toggle_task(p_id uuid, p_done boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not is_social_team() then raise exception 'NO_AUTORIZADO'; end if;
  update client_tasks set done = p_done where id = p_id;
  return jsonb_build_object('ok',true);
end $$;

-- Equipo (solo dueño). La persona primero crea su cuenta en /panel con su correo.
create or replace function public.team_add(p_email text, p_name text) returns jsonb
language plpgsql security definer set search_path = public, auth as $$
declare uid uuid;
begin
  if not is_super_admin() then raise exception 'NO_AUTORIZADO'; end if;
  select id into uid from auth.users where lower(email) = lower(trim(p_email));
  if uid is null then return jsonb_build_object('ok',false,'error','Esa persona primero debe crear su cuenta en /panel con ese correo.'); end if;
  insert into social_team(user_id, name) values (uid, coalesce(trim(p_name),'')) on conflict (user_id) do update set name = excluded.name;
  return jsonb_build_object('ok',true);
end $$;

create or replace function public.team_remove(p_user uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not is_super_admin() then raise exception 'NO_AUTORIZADO'; end if;
  delete from social_team where user_id = p_user;
  delete from tenant_admins where user_id = p_user;   -- también pierde las marcas asignadas
  return jsonb_build_object('ok',true);
end $$;

-- Quitar acceso de una persona a una marca (dueño)
create or replace function public.admin_remove_tenant_admin(p_tenant uuid, p_email text) returns jsonb
language plpgsql security definer set search_path = public, auth as $$
begin
  if not is_super_admin() then raise exception 'NO_AUTORIZADO'; end if;
  delete from tenant_admins where tenant_id = p_tenant and user_id in (select id from auth.users where lower(email) = lower(trim(p_email)));
  return jsonb_build_object('ok',true);
end $$;

-- Quién tiene acceso a una marca (dueño)
create or replace function public.admin_tenant_access(p_tenant uuid) returns jsonb
language sql stable security definer set search_path = public, auth as $$
  select case when is_super_admin() then coalesce((select jsonb_agg(jsonb_build_object('email',u.email,
           'equipo', exists(select 1 from social_team s where s.user_id = u.id)) order by u.email)
           from tenant_admins ta join auth.users u on u.id = ta.user_id where ta.tenant_id = p_tenant), '[]'::jsonb) else null end
$$;

revoke execute on function public.is_social_team(), public.my_role(), public.center_overview(), public.center_save_client(jsonb),
  public.center_save_billing(uuid,jsonb), public.center_add_payment(uuid,date,int,text,text), public.center_delete_payment(uuid),
  public.center_save_task(uuid,text,text,date), public.center_toggle_task(uuid,boolean), public.team_add(text,text), public.team_remove(uuid),
  public.admin_remove_tenant_admin(uuid,text), public.admin_tenant_access(uuid) from public, anon;
grant execute on function public.is_social_team(), public.my_role(), public.center_overview(), public.center_save_client(jsonb),
  public.center_save_billing(uuid,jsonb), public.center_add_payment(uuid,date,int,text,text), public.center_delete_payment(uuid),
  public.center_save_task(uuid,text,text,date), public.center_toggle_task(uuid,boolean), public.team_add(text,text), public.team_remove(uuid),
  public.admin_remove_tenant_admin(uuid,text), public.admin_tenant_access(uuid) to authenticated;

-- ============================================================
-- Clientes actuales (Pro) · 30 nov 2026
-- Los valores que no conocemos quedan vacíos: se llenan en el panel. No se inventa nada.
-- ============================================================
do $$
declare c uuid;
begin
  if exists(select 1 from clients) then return; end if;

  insert into clients(name, city, sector, plan, status, contact_name, link_url, tenant_id, notes)
  values ('La Única', 'Cartagena', 'restaurante', 'Pro', 'al_aire', 'Dino', 'https://carta-viva-beta.vercel.app/la-unica',
          (select id from tenants where slug = 'la-unica'), 'Primer cliente de Carta Viva. Mar y Tierra · Asador Mexicano.');

  insert into clients(name, city, sector, plan, status, link_url, notes)
  values ('El Baluarte San Francisco Javier', 'Cartagena', 'bar', 'Pro', 'montaje', 'https://carta-viva-beta.vercel.app/elbaluarte', 'Grupo Del Sol.');

  insert into clients(name, city, sector, plan, status, link_url, notes)
  values ('Época Café', 'Cartagena', 'restaurante', 'Pro', 'montaje', 'https://carta-viva-beta.vercel.app/epoca-cafe', 'Grupo Del Sol. All Day Café. Aún no tiene WhatsApp propio.');

  insert into clients(name, city, sector, plan, status, contact_name, contact_whatsapp, link_url, start_date, notes)
  values ('Dra. Mayra Carrillo · Cartagena', 'Cartagena', 'salud', 'Pro', 'montaje', 'Mayra Carrillo', '3105062066',
          'https://claude.ai/artifact/FsTdmncJvZyEHLE5LawcDH', '2026-11-27',
          'Clínica dermatológica estética. CC La Plazuela, Local 19. Asistente: Perla. GLOW POINTS. No diagnostica ni guarda datos de salud.')
  returning id into c;
  insert into client_billing(client_id, setup_list, setup_pct, setup_total, monthly_fee, notes)
  values (c, 2900000, 50, 1450000, 299000, 'Fundadora. Implementación 50% a la firma (725.000) y 50% al lanzamiento (725.000). Mensualidad congelada 12 meses desde el lanzamiento. Valores + IVA.');

  insert into clients(name, city, sector, plan, status, contact_name, notes)
  values ('Dra. Mayra Carrillo · Sincelejo', 'Sincelejo', 'salud', 'Pro', 'montaje', 'Mayra Carrillo', 'Segunda sede. Valores y fechas por confirmar.');
end $$;
