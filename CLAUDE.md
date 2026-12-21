# Carta Viva · Reglas para Claude

Carta Viva es una microapp de **social mind**, la marca de superinteligencia de SOCIAL, la agencia de Justo Triviño en Cartagena. Es una carta digital interactiva con fotos y videos que antojan, para restaurantes, hoteles, bares, beach clubs y negocios de estética.

## Cómo hablarle a Justo
- Español colombiano, directo y cercano.
- Simplicidad y acción: respuestas cortas y claras, sin listas largas ni exceso de información.
- Correcciones breves: él da instrucciones cortas; entiende la intención y ejecuta.

## Reglas de trabajo
1. **No cambies nada que no se haya pedido.** Lo que el cliente ya aprobó (textos, pestañas, botones, videos, logos) se respeta. Aplica solo las correcciones pedidas.
2. **Revisa la carta en vivo antes de decir "listo".** Después de cualquier cambio, abre la carta publicada y revísala con detalle en celular: textos, precios, imágenes, videos, botones y enlaces.
3. **Reconstruye completo en vez de parchar**, cuando se trate de rehacer algo.
4. **Nada de PDF como entregable.** Se entregan apps, páginas o proyectos para darle seguimiento.
5. **Imagen de social mind en todo**: minimalista, de alto nivel, con look de app de superinteligencia. No digas "IA"; di "superinteligencia".

## Módulos del producto
- Carta con fotos y videos.
- Promociones y eventos del mes, para provocar al cliente antes de llegar.
- Agentes de WhatsApp.
- CRM, si el negocio lo necesita.
- Tarjeta de fidelización digital para la recompra.

## Pedidos de cambios de clientes
Los clientes mandan sus pedidos de cambios a admin@socialmindapp.com.

## Precio
$490.000 COP al mes.

## Flujo de trabajo en este repo
- Cartas estáticas de cada marca en `public/<marca>/` (ej. `public/mayra/`, `public/marazao/`).
- Los links de cada marca se definen en `vercel.json` (rewrites). Al agregar una marca, agrega su ruta ahí.
- La app de la tarjeta, el mesero y el panel están en `src/` (React + Supabase). Las reglas de la tarjeta viven en `supabase/migrations`.
- Antes de subir, corre `npm run build` y confirma que no falla: cada push a `main` sale publicado solo en Vercel.
- Commits cortos y claros en español; por ejemplo: `La Única: cambia precio del ceviche`.
