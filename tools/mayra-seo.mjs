// Después de `vite build`: identidad propia para los dominios de la Dra. Mayra Carrillo.
// - dist/index.html (shell de la app) pasa a dist/app.html, para que la raíz de los dominios de clientes
//   no entregue primero la página de Carta Viva (vercel.json enruta todo lo demás a /app.html).
// - dist/mayra/index.html (Cartagena) y dist/mayra/sincelejo.html con título, descripción, Open Graph,
//   íconos y datos estructurados de cada sede.
// - dist/app-mayra.html: la app (GLOW POINTS, recepción) con la marca de la clínica en esos dominios.
// - robots y sitemap por dominio.
// Uso: node tools/mayra-seo.mjs [--src]   (--src actualiza el bloque en public/mayra/index.html)
import fs from "node:fs";

const SEDES = {
  cartagena: {
    host: "https://mayracarrillodermactg.vercel.app",
    ciudad: "Cartagena", region: "Bolívar",
    calle: "Multicentro La Plazuela, Local 19",
    tel: "+57 310 506 2066",
    desc: "Clínica de dermatología clínica y estética de la Dra. Mayra Carrillo en Cartagena (Multicentro La Plazuela). Tratamientos faciales, corporales y de rejuvenecimiento, con valoración. Mira precios y agenda tu cita.",
    horario: null,
  },
  sincelejo: {
    host: "https://mayracarrillodermasincelejo.vercel.app",
    ciudad: "Sincelejo", region: "Sucre",
    calle: "Transversal 28B #25-38, Barrio El Socorro",
    tel: "+57 301 534 4736",
    desc: "Clínica de dermatología clínica y estética de la Dra. Mayra Carrillo en Sincelejo (Barrio El Socorro). Tratamientos faciales, corporales y de rejuvenecimiento, con valoración. Mira precios y agenda tu cita.",
    horario: [
      { d: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], o: "08:00", c: "12:00" },
      { d: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], o: "14:00", c: "18:00" },
      { d: ["Saturday"], o: "08:00", c: "12:00" },
    ],
  },
};
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function head(id) {
  const s = SEDES[id];
  const title = `Dra. Mayra Carrillo | Dermatología y Medicina Estética en ${s.ciudad}`;
  const ogTitle = `Dra. Mayra Carrillo | Dermatología Clínica & Estética · ${s.ciudad}`;
  const img = `${s.host}/mayra/og-${id}.jpg`;
  const ld = {
    "@context": "https://schema.org",
    "@type": "MedicalClinic",
    name: `Dra. Mayra Carrillo · Dermatología Clínica & Estética · Sede ${s.ciudad}`,
    medicalSpecialty: "Dermatology",
    url: `${s.host}/`,
    image: img,
    logo: `${s.host}/mayra/icon-192.png`,
    telephone: s.tel,
    address: { "@type": "PostalAddress", streetAddress: s.calle, addressLocality: s.ciudad, addressRegion: s.region, addressCountry: "CO" },
    sameAs: ["https://www.instagram.com/mayracarrillo.cartagena/"],
    ...(s.horario ? { openingHoursSpecification: s.horario.map((h) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: h.d, opens: h.o, closes: h.c })) } : {}),
  };
  return `<!--SEO-->
<title>${esc(title)}</title>
<meta name="description" content="${esc(s.desc)}">
<link rel="canonical" href="${s.host}/">
<meta name="theme-color" content="#E6E2DA">
<link rel="icon" type="image/png" sizes="48x48" href="/mayra/favicon-48.png">
<link rel="icon" type="image/svg+xml" href="/mayra/marca.svg">
<link rel="apple-touch-icon" href="/mayra/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_CO">
<meta property="og:site_name" content="Dra. Mayra Carrillo">
<meta property="og:url" content="${s.host}/">
<meta property="og:title" content="${esc(ogTitle)}">
<meta property="og:description" content="${esc(s.desc)}">
<meta property="og:image" content="${img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Dra. Mayra Carrillo · Dermatología Clínica & Estética · Sede ${s.ciudad}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(ogTitle)}">
<meta name="twitter:description" content="${esc(s.desc)}">
<meta name="twitter:image" content="${img}">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<!--/SEO-->`;
}

const block = /<!--SEO-->[\s\S]*?<!--\/SEO-->/;

if (process.argv.includes("--src")) {
  const f = "public/mayra/index.html";
  fs.writeFileSync(f, fs.readFileSync(f, "utf8").replace(block, head("cartagena")));
  console.log("public/mayra/index.html actualizado");
  process.exit(0);
}

const D = "dist";
const mayra = fs.readFileSync(`${D}/mayra/index.html`, "utf8");
if (!block.test(mayra)) throw new Error("Falta el bloque <!--SEO--> en mayra/index.html");
fs.writeFileSync(`${D}/mayra/index.html`, mayra.replace(block, head("cartagena")));
fs.writeFileSync(`${D}/mayra/sincelejo.html`, mayra.replace(block, head("sincelejo")));

// Shell de la app: fuera de la raíz
const app = fs.readFileSync(`${D}/index.html`, "utf8");
fs.writeFileSync(`${D}/app.html`, app);
fs.rmSync(`${D}/index.html`);
fs.writeFileSync(`${D}/app-mayra.html`, app
  .replace(/<title>[^<]*<\/title>/, "<title>Dra. Mayra Carrillo · GLOW POINTS</title>")
  .replace(/<meta name="theme-color"[^>]*>/, '<meta name="theme-color" content="#F5F5F5" />')
  .replace(/<link rel="icon"[^>]*>/, '<link rel="icon" type="image/png" href="/mayra/favicon-48.png" />\n<link rel="apple-touch-icon" href="/mayra/apple-touch-icon.png" />\n<meta name="robots" content="noindex" />'));

for (const id of Object.keys(SEDES)) {
  const h = SEDES[id].host;
  fs.writeFileSync(`${D}/mayra/robots-${id}.txt`, `User-agent: *\nAllow: /\nDisallow: /mayra-glow/\nDisallow: /panel\nSitemap: ${h}/sitemap.xml\n`);
  fs.writeFileSync(`${D}/mayra/sitemap-${id}.xml`,
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${h}/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>\n</urlset>\n`);
}
console.log("Mayra: cabeceras por sede, app.html, app-mayra.html, robots y sitemap listos");
