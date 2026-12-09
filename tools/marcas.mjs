// Después de mayra-seo.mjs: una copia de la app (dist/app.html) por marca, con su propia identidad
// (título, descripción, Open Graph, íconos y datos estructurados). vercel.json enruta /<slug> y /<slug>/* a esa copia.
// Para sumar una marca: agrégala en MARCAS, pon og.jpg / favicon-48.png / apple-touch-icon.png / icon-192.png
// en public/marcas/<slug>/ y agrega sus dos rewrites en vercel.json.
import fs from "node:fs";

const BASE = "https://carta-viva-beta.vercel.app";
const MARCAS = [
  {
    slug: "epocacafe",
    theme: "#14213F",
    title: "Época Café | All Day Café en el Centro Histórico de Cartagena · Carta",
    ogTitle: "Época · All Day Café · Cartagena",
    desc: "Carta de Época All Day Café en el Centro Histórico de Cartagena: desayunos a cualquier hora, brunch, café de especialidad y cocteles. Reserva tu mesa y suma en la Tarjeta Época.",
    ld: {
      "@type": "CafeOrCoffeeShop",
      name: "Época Café",
      servesCuisine: ["Café de especialidad", "Desayunos", "Brunch"],
      acceptsReservations: true,
      priceRange: "$$",
      address: { "@type": "PostalAddress", streetAddress: "Calle del Arzobispado, Cra. 5 #34-52, Centro Histórico", addressLocality: "Cartagena", addressRegion: "Bolívar", addressCountry: "CO" },
      sameAs: ["https://www.instagram.com/epocacafe/"],
    },
  },
];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const app = fs.readFileSync("dist/app.html", "utf8");

for (const m of MARCAS) {
  const url = `${BASE}/${m.slug}`, a = `/marcas/${m.slug}`;
  const ld = { "@context": "https://schema.org", ...m.ld, url, hasMenu: url, image: `${BASE}${a}/og.jpg`, logo: `${BASE}${a}/icon-192.png` };
  const head = `<title>${esc(m.title)}</title>
<meta name="description" content="${esc(m.desc)}" />
<link rel="canonical" href="${url}" />
<link rel="icon" type="image/png" sizes="48x48" href="${a}/favicon-48.png" />
<link rel="apple-touch-icon" href="${a}/apple-touch-icon.png" />
<meta property="og:type" content="website" />
<meta property="og:locale" content="es_CO" />
<meta property="og:site_name" content="${esc(m.ld.name)}" />
<meta property="og:url" content="${url}" />
<meta property="og:title" content="${esc(m.ogTitle)}" />
<meta property="og:description" content="${esc(m.desc)}" />
<meta property="og:image" content="${BASE}${a}/og.jpg" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${esc(m.ogTitle)}" />
<meta name="twitter:description" content="${esc(m.desc)}" />
<meta name="twitter:image" content="${BASE}${a}/og.jpg" />
<script type="application/ld+json">${JSON.stringify(ld)}</script>`;
  const out = app
    .replace(/<title>[^<]*<\/title>/, head)
    .replace(/<meta name="theme-color"[^>]*>/, `<meta name="theme-color" content="${m.theme}" />`)
    .replace(/<link rel="icon"[^>]*>/, "");
  if (out === app) throw new Error(`No se pudo marcar ${m.slug}`);
  fs.writeFileSync(`dist/app-${m.slug}.html`, out);
}
console.log(`Marcas con identidad propia: ${MARCAS.map((m) => m.slug).join(", ")}`);
