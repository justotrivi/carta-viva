-- Dra. Mayra Carrillo como marca de la plataforma: GLOW POINTS (una sola tarjeta para Cartagena y Sincelejo),
-- recepción con PIN por sede y panel de la clínica con las solicitudes de cita de las dos sedes.
-- Reglas de puntos y catálogo de canje: PROVISIONALES hasta que la clínica las confirme.

insert into public.tenants (slug, name, code_prefix, config)
values ('mayra-glow', 'Dra. Mayra Carrillo', 'MC', jsonb_build_object(
  'program', 'puntos',
  'colors', jsonb_build_object('bg','#F5F5F5','fg','#3B322B','muted','#8A7D6E','line','#E6E2DA','accent','#988264'),
  'fonts', jsonb_build_object('title','Cormorant Garamond','body','Inter'),
  'logo_url', 'https://carta-viva-beta.vercel.app/mayra/logo.svg',
  'home_url', 'https://mayracarrillodermactg.vercel.app',
  'card_name', 'GLOW POINTS',
  'unit_singular', 'cita', 'unit_plural', 'citas',
  'min_amount', 0, 'double_days', '[]'::jsonb, 'birthday_bonus', false, 'referral_bonus', false,
  'dormant_days', 120,
  'address', 'Cartagena: CC La Plazuela, Local 19 · Sincelejo: Transversal 28B #25-38',
  'instagram', 'mayracarrillo.cartagena',
  'points', jsonb_build_object(
    'provisional', true,
    'per', 10000,
    'welcome', 100,
    'window_days', 365,
    'levels', jsonb_build_array(
      jsonb_build_object('name','GLOW','min',0,'color','#BDB4A1','benefits','[]'::jsonb),
      jsonb_build_object('name','RADIANCE','min',300,'color','#988264','benefits','[]'::jsonb),
      jsonb_build_object('name','LUMINANCE','min',800,'color','#3B322B','benefits','[]'::jsonb)),
    'catalog', jsonb_build_array(
      jsonb_build_object('id','bono-20','title','Bono de $20.000','cost',200,'desc','Para usar en tu próximo tratamiento'),
      jsonb_build_object('id','bono-60','title','Bono de $60.000','cost',500,'desc','Para usar en tu próximo tratamiento'),
      jsonb_build_object('id','bono-150','title','Bono de $150.000','cost',1000,'desc','Para usar en tu próximo tratamiento')))
))
on conflict (slug) do nothing;

update public.clients set tenant_id = (select id from public.tenants where slug = 'mayra-glow')
 where name in ('Dra. Mayra Carrillo · Cartagena', 'Dra. Mayra Carrillo · Sincelejo');

-- El correo del dueño (tenant_invites) y los PIN de recepción se cargan aparte, fuera del repositorio público.
