-- Reservas desde la carta de restaurantes (mismo registro que las citas de la clínica: booking_requests).
-- La marca activa el formulario con config.reservas = true; la reserva queda en la ficha del cliente enlazada a la marca.

create or replace function public.booking_create_slug(p_slug text, p jsonb) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_client uuid;
begin
  select c.id into v_client from clients c join tenants t on t.id = c.tenant_id
   where t.slug = lower(p_slug) and t.active and c.status <> 'retirado' order by c.created_at limit 1;
  if v_client is null then raise exception 'SEDE_INVALIDA'; end if;
  return booking_create(coalesce(p, '{}'::jsonb) || jsonb_build_object('client_id', v_client));
end $$;
grant execute on function public.booking_create_slug(text, jsonb) to anon, authenticated;

-- my_tenants también dice si la marca recibe reservas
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
            'program', coalesce(cfg(t)->>'program','sellos'),
            'reservas', coalesce((cfg(t)->>'reservas')::boolean, false)) order by t.name)
    from tenants t where is_tenant_admin(t.id)), '[]'::jsonb);
end $$;
grant execute on function public.my_tenants() to authenticated;
