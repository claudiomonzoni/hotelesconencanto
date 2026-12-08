/**
 * SEO y GEO (optimización para buscadores y para motores de IA)
 * -----------------------------------------------------------------------------
 * Fuente única de los datos que usan:
 *   - LayoutBase: metadatos, Open Graph y datos estructurados (JSON-LD).
 *   - /robots.txt, /sitemap.xml y /llms.txt (src/pages/*.ts).
 *
 * Estrategia completa y lista de comprobación: docs/seo-geo.md
 */
import type { Idioma } from "../i18n/idiomas";
import { rutas, type SeccionSitio } from "../i18n/rutas";

/** Dominio de producción (debe coincidir con `site` en astro.config.mjs). */
export const urlSitio = "https://hotelesconencanto.com.mx";

/**
 * Secciones terminadas y listas para indexarse. Las que no aparecen aquí
 * (páginas en construcción) llevan `noindex` y no entran al sitemap ni a
 * llms.txt, para no posicionar contenido provisional.
 *
 * Al terminar una sección (p. ej. /hoteles), agrégala a esta lista.
 */
export const seccionesPublicadas: SeccionSitio[] = ["inicio", "hoteles", "promociones", "conoceZihuatanejo"];

/** ¿Ya están publicadas las fichas individuales de hotel (/hoteles/<slug>/)? */
export const fichasHotelPublicadas = true;

/** Datos de la organización que publica el sitio. */
export const organizacion = {
  nombre: "Hoteles con Encanto",
  nombreAsociacion: "Asociación Mexicana de Hoteles y Moteles de Zihuatanejo (AMHMZ)",
  logo: "/imagenes/marca/logo-hce.svg",
  /**
   * Perfiles oficiales (Facebook, Instagram, Google Business…). Ayudan a
   * buscadores e IA a confirmar la identidad de la marca. Pendiente: llenar.
   */
  perfiles: [] as string[],
};

/** El destino: Zihuatanejo, Guerrero, México. */
export const destino = {
  nombre: "Zihuatanejo",
  region: "Guerrero",
  pais: "México",
  codigoPais: "MX",
  latitud: 17.6417,
  longitud: -101.5517,
};

/**
 * Rastreadores de buscadores y de IA a los que se da la bienvenida
 * explícitamente (GEO). Se permiten todos; nombrarlos deja clara la intención
 * y evita que una regla general futura los bloquee por accidente.
 */
export const rastreadoresIA = [
  "GPTBot", // OpenAI: entrenamiento
  "OAI-SearchBot", // OpenAI: búsqueda de ChatGPT
  "ChatGPT-User", // OpenAI: visitas pedidas por usuarios
  "ClaudeBot", // Anthropic
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot", // Perplexity
  "Perplexity-User",
  "Google-Extended", // Gemini / IA de Google
  "Applebot-Extended", // Apple Intelligence
  "Bingbot", // Bing y Copilot
  "DuckAssistBot",
  "Meta-ExternalAgent",
  "MistralAI-User",
  "CCBot", // Common Crawl (fuente de muchos modelos)
];

/** Rutas que nunca deben rastrearse (panel del CMS y APIs internas). */
export const rutasPrivadas = ["/keystatic", "/api/"];

/** ¿La sección de esta URL ya se puede indexar? */
export function seccionIndexable(seccion: SeccionSitio | undefined): boolean {
  return seccion !== undefined && seccionesPublicadas.includes(seccion);
}

/** URL absoluta a partir de una ruta del sitio. */
export function urlAbsoluta(ruta: string): string {
  return new URL(ruta, urlSitio).href;
}

/** Versiones de una sección en cada idioma, como URLs absolutas. */
export function versionesDeSeccion(seccion: SeccionSitio): Record<Idioma, string> {
  const porIdioma = rutas[seccion];
  return {
    es: urlAbsoluta(porIdioma.es),
    en: urlAbsoluta(porIdioma.en),
    fr: urlAbsoluta(porIdioma.fr),
  };
}

// -----------------------------------------------------------------------------
// Datos estructurados (schema.org) comunes
// -----------------------------------------------------------------------------

/** Identificadores estables para enlazar nodos JSON-LD entre sí. */
export const idsSchema = {
  organizacion: `${urlSitio}/#organizacion`,
  sitio: `${urlSitio}/#sitio`,
  destino: `${urlSitio}/#zihuatanejo`,
};

/** Organización que publica el sitio. */
export function schemaOrganizacion() {
  return {
    "@type": "Organization",
    "@id": idsSchema.organizacion,
    name: organizacion.nombre,
    alternateName: organizacion.nombreAsociacion,
    url: `${urlSitio}/`,
    logo: urlAbsoluta(organizacion.logo),
    areaServed: { "@id": idsSchema.destino },
    knowsLanguage: ["es-MX", "en-US", "fr-CA"],
    ...(organizacion.perfiles.length > 0 && { sameAs: organizacion.perfiles }),
  };
}

/** El sitio web (una sola entidad para los tres idiomas). */
export function schemaSitioWeb() {
  return {
    "@type": "WebSite",
    "@id": idsSchema.sitio,
    url: `${urlSitio}/`,
    name: organizacion.nombre,
    inLanguage: ["es-MX", "en-US", "fr-CA"],
    publisher: { "@id": idsSchema.organizacion },
  };
}

/** Zihuatanejo como lugar, para enlazarlo desde la organización y la guía. */
export function schemaDestino() {
  return {
    "@type": "City",
    "@id": idsSchema.destino,
    name: destino.nombre,
    geo: { "@type": "GeoCoordinates", latitude: destino.latitud, longitude: destino.longitud },
    containedInPlace: {
      "@type": "AdministrativeArea",
      name: destino.region,
      containedInPlace: { "@type": "Country", name: destino.pais, identifier: destino.codigoPais },
    },
  };
}

/** Migas de pan (BreadcrumbList) a partir de pares nombre/ruta. */
export function schemaMigas(migas: { nombre: string; ruta: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: migas.map((miga, posicion) => ({
      "@type": "ListItem",
      position: posicion + 1,
      name: miga.nombre,
      item: urlAbsoluta(miga.ruta),
    })),
  };
}
