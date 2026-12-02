-- Solicitudes de cita desde la carta (fase 1: sin integración directa con el software de agenda de la clínica).
-- Solo datos de contacto y tratamiento de interés. Nunca datos clínicos.
create table if not exists public.booking_requests (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id),
  name text not null, phone text not null,
  interests text[] not null default '{}', slot text not null default '', note text not null default '',
  source text not null default 'carta', consent boolean not null,
  status text not null default 'nueva' check (status in ('nueva','contactada','agendada','asistio','no_asistio','descartada')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
alter table public.booking_requests enable row level security;
revoke all on public.booking_requests from anon, authenticated;
create index if not exists booking_requests_client_idx on public.booking_requests(client_id, created_at desc);
-- booking_create(p jsonb): pública (anon). Valida sede activa, autorización de datos, celular y nombre; máx. 3 por celular por hora.
-- center_bookings(p_client) y center_booking_status(p_id, p_status): solo dueños y equipo SOCIAL.

create or replace function public.booking_create(p jsonb) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_client uuid; v_phone text; v_id uuid;
begin
  select id into v_client from clients where id = nullif(p->>'client_id','')::uuid and status <> 'retirado';
  if v_client is null then raise exception 'SEDE_INVALIDA'; end if;
  if coalesce((p->>'consent')::boolean,false) is not true then raise exception 'FALTA_AUTORIZACION'; end if;
  v_phone := regexp_replace(coalesce(p->>'phone',''), '\D', '', 'g');
  if length(v_phone) < 7 or length(v_phone) > 15 then raise exception 'CELULAR_INVALIDO'; end if;
  if length(trim(coalesce(p->>'name',''))) < 2 then raise exception 'FALTA_NOMBRE'; end if;
  if (select count(*) from booking_requests where phone = v_phone and created_at > now() - interval '1 hour') >= 3 then raise exception 'DEMASIADAS'; end if;
  insert into booking_requests (client_id, name, phone, interests, slot, note, source, consent)
  values (v_client, left(trim(p->>'name'),80), v_phone,
    coalesce((select array_agg(left(x,80)) from (select jsonb_array_elements_text(coalesce(p->'interests','[]'::jsonb)) x limit 8) t), '{}'),
    left(coalesce(p->>'slot',''),40), left(coalesce(p->>'note',''),300), left(coalesce(p->>'source','carta'),30), true)
  returning id into v_id;
  return v_id;
end $$;
grant execute on function public.booking_create(jsonb) to anon, authenticated;

create or replace function public.center_bookings(p_client uuid default null) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not is_social_team() then raise exception 'NO_AUTORIZADO'; end if;
  return coalesce((select jsonb_agg(to_jsonb(b) || jsonb_build_object('client_name', c.name) order by b.created_at desc)
    from booking_requests b join clients c on c.id = b.client_id where p_client is null or b.client_id = p_client), '[]'::jsonb);
end $$;
create or replace function public.center_booking_status(p_id uuid, p_status text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_social_team() then raise exception 'NO_AUTORIZADO'; end if;
  update booking_requests set status = p_status, updated_at = now() where id = p_id;
end $$;
grant execute on function public.center_bookings(uuid), public.center_booking_status(uuid,text) to authenticated;
