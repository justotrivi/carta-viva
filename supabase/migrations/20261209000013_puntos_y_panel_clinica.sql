-- Programa de puntos (GLOW POINTS de la Dra. Mayra Carrillo y futuros clientes de salud y estética)
-- y panel del cliente con sus solicitudes de cita.
-- Se activa por marca con config.program = 'puntos'. Las marcas de sellos no cambian.

alter table public.members add column if not exists points int not null default 0 check (points >= 0);

create table if not exists public.point_moves (
  id         uuid primary key default gen_random_uuid(),
  tenant_id  uuid not null references public.tenants(id) on delete cascade,
  member_id  uuid not null references public.members(id) on delete cascade,
  staff_id   uuid references public.staff(id) on delete set null,
  kind       text not null check (kind in ('bienvenida','compra','canje','ajuste')),
  points     int not null,              -- positivo suma, negativo resta
  amount     int,                       -- valor pagado (solo compras)
  concept    text not null default '',
  local_date date not null default (now() at time zone 'America/Bogota')::date,
  created_at timestamptz not null default now()
);
create index if not exists point_moves_member_idx on public.point_moves(member_id, created_at desc);
create index if not exists point_moves_tenant_idx on public.point_moves(tenant_id, created_at desc);
alter table public.point_moves enable row level security;
drop policy if exists admin_point_moves on public.point_moves;
create policy admin_point_moves on public.point_moves for select to authenticated using (is_tenant_admin(tenant_id));

-- Invitaciones por correo: el dueño entra a su marca apenas crea su cuenta con ese correo
create table if not exists public.tenant_invites (
  email     text not null,
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (email, tenant_id)
);
alter table public.tenant_invites enable row level security;
revoke all on public.tenant_invites from anon, authenticated;

-- ---------- reglas del programa ----------
create or replace function public.points_cfg(c jsonb) returns jsonb
language sql immutable as $$
  select jsonb_build_object('per', 10000, 'welcome', 100, 'window_days', 365, 'levels', '[]'::jsonb, 'catalog', '[]'::jsonb)
         || coalesce(c->'points', '{}'::jsonb)
$$;

create or replace function public.points_json(mid uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare m members; c jsonb; p jsonb; earned int; lv jsonb; best jsonb := null; nxt jsonb := null; cat jsonb := '[]'::jsonb; it jsonb; hist jsonb;
begin
  select * into m from members where id = mid;
  select points_cfg(cfg(t)) into p from tenants t where t.id = m.tenant_id;
  select coalesce(sum(points),0) into earned from point_moves
   where member_id = mid and points > 0 and created_at > now() - make_interval(days => (p->>'window_days')::int);
  for lv in select * from jsonb_array_elements(p->'levels') order by (value->>'min')::int loop
    if (lv->>'min')::int <= earned then best := lv; elsif nxt is null then nxt := lv; end if;
  end loop;
  for it in select * from jsonb_array_elements(p->'catalog') order by (value->>'cost')::int loop
    cat := cat || (it || jsonb_build_object('can', m.points >= (it->>'cost')::int));
  end loop;
  select coalesce(jsonb_agg(jsonb_build_object('at', pm.created_at, 'kind', pm.kind, 'points', pm.points, 'amount', pm.amount,
            'concept', pm.concept, 'staff', st.name) order by pm.created_at desc), '[]')
    into hist from (select * from point_moves where member_id = mid order by created_at desc limit 40) pm
    left join staff st on st.id = pm.staff_id;
  return jsonb_build_object('balance', m.points, 'earned_window', earned, 'level', best, 'next', nxt,
    'per', (p->>'per')::int, 'welcome', (p->>'welcome')::int, 'levels', p->'levels', 'catalog', cat, 'history', hist,
    'provisional', coalesce((p->>'provisional')::boolean, false));
end $$;

create or replace function public.is_points_tenant(tid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select cfg(t)->>'program' = 'puntos' from tenants t where t.id = tid), false)
$$;

-- Puntos de bienvenida al inscribirse
create or replace function public.points_welcome() returns trigger
language plpgsql security definer set search_path = public as $$
declare w int;
begin
  if is_points_tenant(new.tenant_id) then
    select (points_cfg(cfg(t))->>'welcome')::int into w from tenants t where t.id = new.tenant_id;
    if coalesce(w,0) > 0 then
      insert into point_moves(tenant_id, member_id, kind, points, concept) values (new.tenant_id, new.id, 'bienvenida', w, 'Puntos de bienvenida');
      update members set points = points + w where id = new.id;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists members_points_welcome on public.members;
create trigger members_points_welcome after insert on public.members for each row execute function public.points_welcome();

-- La tarjeta, el detalle y la búsqueda devuelven también los puntos
create or replace function public.get_card(p_token text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare m members;
begin
  select * into m from members where token = p_token;
  if m.id is null then return null; end if;
  return card_json(m.id) || case when is_points_tenant(m.tenant_id) then jsonb_build_object('points', points_json(m.id)) else '{}'::jsonb end;
end $$;

create or replace function public.admin_member_detail(p_member uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare tid uuid;
begin
  select tenant_id into tid from members where id = p_member;
  if not is_tenant_admin(tid) then raise exception 'NO_AUTORIZADO'; end if;
  return card_json(p_member) || case when is_points_tenant(tid) then jsonb_build_object('points', points_json(p_member)) else '{}'::jsonb end;
end $$;

create or replace function public.staff_lookup(p_session text, p_query text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare s staff; m members;
begin
  s := staff_from_session(p_session);
  begin
    m := find_member(s.tenant_id, p_query);
  exception when others then
    if sqlerrm = 'QR_VENCIDO' then return jsonb_build_object('ok',false,'error','Ese código QR ya venció. Pídele al cliente que lo vuelva a mostrar.'); end if;
    raise;
  end;
  if m.id is null then return jsonb_build_object('ok',false,'error','No encontramos ese cliente.'); end if;
  return jsonb_build_object('ok',true,
    'card', card_json(m.id) || case when is_points_tenant(m.tenant_id) then jsonb_build_object('points', points_json(m.id)) else '{}'::jsonb end,
    'stamped_today', exists(select 1 from visits where member_id = m.id and local_date = bogota_now()::date));
end $$;

-- ---------- recepción (PIN) ----------
create or replace function public.staff_points_add(p_session text, p_member_code text, p_amount int, p_concept text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare s staff; m members; p jsonb; pts int; lv_before jsonb; lv_after jsonb; first_today boolean;
begin
  s := staff_from_session(p_session);
  if not is_points_tenant(s.tenant_id) then return jsonb_build_object('ok',false,'error','Esta marca no usa puntos.'); end if;
  select points_cfg(cfg(t)) into p from tenants t where t.id = s.tenant_id;
  select * into m from members where tenant_id = s.tenant_id and code = upper(trim(p_member_code)) for update;
  if m.id is null then return jsonb_build_object('ok',false,'error','Paciente no encontrada.'); end if;
  if coalesce(p_amount,0) <= 0 then return jsonb_build_object('ok',false,'error','Escribe el valor que pagó.'); end if;
  if length(trim(coalesce(p_concept,''))) < 2 then return jsonb_build_object('ok',false,'error','Escribe el tratamiento.'); end if;
  pts := floor(p_amount::numeric / (p->>'per')::int)::int;
  if pts < 1 then
    return jsonb_build_object('ok',false,'error', format('Con ese valor no alcanza a sumar puntos: es 1 punto por cada $%s.',
      replace(to_char((p->>'per')::int, 'FM999,999,999'), ',', '.')));
  end if;
  if exists(select 1 from point_moves where member_id = m.id and kind = 'compra' and amount = p_amount and created_at > now() - interval '10 minutes') then
    return jsonb_build_object('ok',false,'error','Ese mismo valor ya se registró hace unos minutos. Revisa el historial antes de repetirlo.');
  end if;
  lv_before := points_json(m.id)->'level';
  first_today := not exists(select 1 from point_moves where member_id = m.id and kind = 'compra' and local_date = bogota_now()::date);
  insert into point_moves(tenant_id, member_id, staff_id, kind, points, amount, concept, local_date)
    values (s.tenant_id, m.id, s.id, 'compra', pts, p_amount, left(trim(p_concept),120), bogota_now()::date);
  update members set points = points + pts,
         total_visits = total_visits + case when first_today then 1 else 0 end, last_visit_at = now() where id = m.id;
  lv_after := points_json(m.id)->'level';
  return jsonb_build_object('ok',true,'added',pts,'balance',m.points + pts,'name',m.name,
    'level_up', case when coalesce(lv_after->>'name','') <> coalesce(lv_before->>'name','') then lv_after->>'name' end);
end $$;

create or replace function public.staff_points_redeem(p_session text, p_member_code text, p_item text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare s staff; m members; p jsonb; it jsonb;
begin
  s := staff_from_session(p_session);
  select points_cfg(cfg(t)) into p from tenants t where t.id = s.tenant_id;
  select * into m from members where tenant_id = s.tenant_id and code = upper(trim(p_member_code)) for update;
  if m.id is null then return jsonb_build_object('ok',false,'error','Paciente no encontrada.'); end if;
  select value into it from jsonb_array_elements(p->'catalog') where value->>'id' = p_item;
  if it is null then return jsonb_build_object('ok',false,'error','Ese beneficio ya no existe.'); end if;
  if m.points < (it->>'cost')::int then return jsonb_build_object('ok',false,'error','No le alcanzan los puntos para ese beneficio.'); end if;
  insert into point_moves(tenant_id, member_id, staff_id, kind, points, concept)
    values (s.tenant_id, m.id, s.id, 'canje', -(it->>'cost')::int, it->>'title');
  update members set points = points - (it->>'cost')::int where id = m.id;
  return jsonb_build_object('ok',true,'title',it->>'title','balance',m.points - (it->>'cost')::int);
end $$;

create or replace function public.staff_points_recent(p_session text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare s staff;
begin
  s := staff_from_session(p_session);
  return coalesce((select jsonb_agg(x) from (
    select jsonb_build_object('at', pm.created_at, 'name', m.name, 'code', m.code, 'kind', pm.kind, 'points', pm.points,
                              'amount', pm.amount, 'concept', pm.concept, 'staff', st.name) x
      from point_moves pm join members m on m.id = pm.member_id left join staff st on st.id = pm.staff_id
     where pm.tenant_id = s.tenant_id and pm.kind in ('compra','canje') and pm.created_at > now() - interval '14 hours'
     order by pm.created_at desc limit 30) q), '[]'::jsonb);
end $$;

-- ---------- panel del dueño ----------
drop function if exists public.my_tenants();
create or replace function public.my_tenants() returns jsonb
language plpgsql security definer set search_path = public, auth as $$
declare em text;
begin
  if auth.uid() is not null then
    select lower(email) into em from auth.users where id = auth.uid();
    insert into tenant_admins(user_id, tenant_id)
      select auth.uid(), i.tenant_id from tenant_invites i where lower(i.email) = em
      on conflict do nothing;
  end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id',t.id,'slug',t.slug,'name',t.name,'active',t.active,
            'program', coalesce(cfg(t)->>'program','sellos')) order by t.name)
    from tenants t where is_tenant_admin(t.id)), '[]'::jsonb);
end $$;

create or replace function public.admin_points_stats(p_tenant uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare c jsonb; p jsonb; mstart timestamptz; r jsonb := '{}'::jsonb; levels jsonb := '[]'::jsonb;
begin
  if not is_tenant_admin(p_tenant) then raise exception 'NO_AUTORIZADO'; end if;
  select cfg(t) into c from tenants t where t.id = p_tenant;
  p := points_cfg(c);
  mstart := (date_trunc('month', bogota_now())) at time zone 'America/Bogota';
  r := jsonb_build_object(
    'members', (select count(*) from members where tenant_id = p_tenant),
    'new_members', (select count(*) from members where tenant_id = p_tenant and created_at >= mstart),
    'points_given', (select coalesce(sum(points),0) from point_moves where tenant_id = p_tenant and kind = 'compra' and created_at >= mstart),
    'billed', (select coalesce(sum(amount),0) from point_moves where tenant_id = p_tenant and kind = 'compra' and created_at >= mstart),
    'purchases', (select count(*) from point_moves where tenant_id = p_tenant and kind = 'compra' and created_at >= mstart),
    'returned', (select count(distinct member_id) from point_moves pm where pm.tenant_id = p_tenant and pm.kind = 'compra' and pm.created_at >= mstart
                  and exists(select 1 from point_moves p2 where p2.member_id = pm.member_id and p2.kind = 'compra' and p2.created_at < pm.created_at)),
    'points_redeemed', (select coalesce(-sum(points),0) from point_moves where tenant_id = p_tenant and kind = 'canje' and created_at >= mstart),
    'redeemed', (select coalesce(jsonb_agg(jsonb_build_object('title', concept, 'count', n) order by n desc), '[]') from (
        select concept, count(*) n from point_moves where tenant_id = p_tenant and kind = 'canje' and created_at >= mstart group by concept) q),
    'outstanding', (select coalesce(sum(points),0) from members where tenant_id = p_tenant),
    'recent', (select coalesce(jsonb_agg(x), '[]') from (
        select jsonb_build_object('at', pm.created_at, 'name', m.name, 'kind', pm.kind, 'points', pm.points, 'amount', pm.amount, 'concept', pm.concept, 'staff', st.name) x
          from point_moves pm join members m on m.id = pm.member_id left join staff st on st.id = pm.staff_id
         where pm.tenant_id = p_tenant order by pm.created_at desc limit 15) q));
  -- Pacientes por nivel (según puntos ganados en la ventana)
  with e as (
    select m.id, coalesce(sum(x.points) filter (where x.points > 0 and x.created_at > now() - make_interval(days => (p->>'window_days')::int)), 0) earned
      from members m left join point_moves x on x.member_id = m.id where m.tenant_id = p_tenant group by m.id),
  l as (
    select value v, (value->>'min')::int mn, lead((value->>'min')::int) over (order by (value->>'min')::int) nx
      from jsonb_array_elements(p->'levels'))
  select coalesce(jsonb_agg(jsonb_build_object('name', v->>'name', 'color', v->>'color', 'min', mn,
           'count', (select count(*) from e where earned >= mn and (nx is null or earned < nx))) order by mn), '[]')
    into levels from l;
  r := r || jsonb_build_object('levels', levels);
  return r || jsonb_build_object('config', c, 'points_cfg', p);
end $$;

-- Solicitudes de cita que ve el dueño de la marca (sus sedes enlazadas en el Centro de control)
create or replace function public.tenant_bookings(p_tenant uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not is_tenant_admin(p_tenant) then raise exception 'NO_AUTORIZADO'; end if;
  return coalesce((select jsonb_agg(to_jsonb(b) || jsonb_build_object('client_name', c.name, 'sede', coalesce(nullif(c.city,''), c.name)) order by b.created_at desc)
    from booking_requests b join clients c on c.id = b.client_id where c.tenant_id = p_tenant), '[]'::jsonb);
end $$;

create or replace function public.tenant_booking_status(p_id uuid, p_status text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare tid uuid;
begin
  select c.tenant_id into tid from booking_requests b join clients c on c.id = b.client_id where b.id = p_id;
  if tid is null or not is_tenant_admin(tid) then raise exception 'NO_AUTORIZADO'; end if;
  if p_status not in ('nueva','contactada','agendada','asistio','no_asistio','descartada') then raise exception 'ESTADO_INVALIDO'; end if;
  update booking_requests set status = p_status, updated_at = now() where id = p_id;
  return jsonb_build_object('ok', true);
end $$;

-- El equipo de SOCIAL invita a un dueño por correo (aunque aún no tenga cuenta)
create or replace function public.admin_invite_tenant_admin(p_tenant uuid, p_email text) returns jsonb
language plpgsql security definer set search_path = public, auth as $$
declare uid uuid;
begin
  if not is_super_admin() then raise exception 'NO_AUTORIZADO'; end if;
  insert into tenant_invites(email, tenant_id) values (lower(trim(p_email)), p_tenant) on conflict do nothing;
  select id into uid from auth.users where lower(email) = lower(trim(p_email));
  if uid is not null then insert into tenant_admins(user_id, tenant_id) values (uid, p_tenant) on conflict do nothing; end if;
  return jsonb_build_object('ok', true, 'has_account', uid is not null);
end $$;

revoke all on function public.points_json(uuid), public.points_welcome(), public.points_cfg(jsonb) from public, anon, authenticated;
grant execute on function public.staff_points_add(text,text,int,text), public.staff_points_redeem(text,text,text),
  public.staff_points_recent(text) to anon, authenticated;
grant execute on function public.admin_points_stats(uuid), public.tenant_bookings(uuid), public.tenant_booking_status(uuid,text),
  public.admin_invite_tenant_admin(uuid,text), public.my_tenants() to authenticated;
