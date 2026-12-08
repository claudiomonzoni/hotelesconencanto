/**
 * Redirecciones 301 desde el sitio anterior
 * -----------------------------------------------------------------------------
 * El sitio anterior (mismo dominio) tiene 153 URLs indexadas, según su
 * sitemap-0.xml del 4 de diciembre de 2026. Si se pierden, se pierde el
 * posicionamiento que ya ganaron. Cada URL vieja se redirige con 301 a su
 * equivalente nueva:
 *
 *   - Fichas de hotel: /hoteles/<slug-viejo>/ → /hoteles/<slug-nuevo>/
 *     (en inglés y francés la sección también cambia: /en/hoteles → /en/hotels)
 *   - Hoteles que ya no están en la guía → listado de hoteles.
 *   - Ofertas viejas (2022–2024, ya vencidas) y /ofertas → listado de
 *     promociones del idioma (la sección cambió de nombre).
 *
 * astro.config.mjs las convierte en reglas de Netlify (_redirects).
 */

/**
 * Slug viejo → slug nuevo de Keystatic (src/content/hoteles/<slug>).
 * `null` = el hotel ya no forma parte de la guía: se envía al listado.
 */
const hotelesAnteriores: Record<string, string | null> = {
  "arecas_suites": "arecas-suites",
  "arecas-suites": "arecas-suites",
  "b_zihuatanejo-centro": "zihuatanejo-centro",
  "hotel-zihua-centro": "zihuatanejo-centro",
  "bungalows-el-milagro": "aparthotel-bungalows-el-milagro",
  "z_el-milagro": "aparthotel-bungalows-el-milagro",
  "casa-nancy": "casa-nancy",
  "z_casa_nancy": "casa-nancy",
  "corona": "corona-zihua",
  "hotel-corona": "corona-zihua",
  "el-tradicional": "el-tradicional-vv-centro",
  "hotel-el-tradicional-vv": "el-tradicional-vv-centro",
  "hotel-la-luna": "la-luna",
  "z_hotel-laluna": "la-luna",
  "hotel-la-quinta-de-don-andres": "la-quinta-de-don-andres",
  "la-quinta-de-don-andres": "la-quinta-de-don-andres",
  "hotel-manglar-zihuatanejo": "manglar-zihuatanejo",
  "manglar-zihuatanejo": "manglar-zihuatanejo",
  "hotel-real-de-palma": "real-de-la-palma",
  "real_de_la_palma": "real-de-la-palma",
  "hotel-riscal": "posada-riscal",
  "hotelriscal": "posada-riscal",
  "hotel-rosimar": "rosimar",
  "z_hotel_rosymar": "rosimar",
  "las_escolleras": "la-escollera-suites",
  "las-escolleras-suites": "la-escollera-suites",
  "solimar-inn-suites": "solimar-inn-suites",
  "solimar-inn": "solimar-inn-suites",
  "villas_el_morro": "villas-el-morro",
  "villas-el-morro": "villas-el-morro",
  "villas-amarillas": "villas-amarillas",
  "villasamarillas": "villas-amarillas",
  // Ya no forman parte de la guía (padrón de marzo de 2026).
  "bungalows-las-urracas": null,
  "las-urracas": null,
  "c_zihua-express": null,
  "hotel-zihua-express": null,
  "solana-boutique": null,
  "solanaboutique": null,
  "villas-tres-puertas": null,
  "villatrespuertas": null,
};

/**
 * Ofertas del sitio anterior (todas vencidas). Se listan una por una en vez de
 * usar un comodín para no chocar con las fichas de ofertas nuevas.
 */
const ofertasAnteriores = [
  "0-ofertas-buenfin-2024",
  "0-ofertas-hoteles-2024",
  "0-zihua-centro-descuentos",
  "1-buenfin2022",
  "1-ofertasverano",
  "2-ofertasolimar",
  "3-ofertaZihuaCentro",
  "buen-fin-2022",
  "buen-fin-zihuatanejo-2024",
  "estadias-largas-zihuatanejo-2024",
  "estadias-largas-zihuatanejo",
  "ofertas-invierno-2022",
  "ofertas-verano-2022",
  "ofertas-Zihuatanejo-centro-2022",
];

/** Prefijo de idioma del sitio anterior y del nuevo (las secciones cambian de nombre). */
const idiomasAnteriores = [
  { anterior: "", hoteles: "/hoteles/", promociones: "/promociones/" },
  { anterior: "/en", hoteles: "/en/hotels/", promociones: "/en/promotions/" },
  { anterior: "/fr", hoteles: "/fr/hotels/", promociones: "/fr/promotions/" },
];

/** Reglas { origen: destino } para la opción `redirects` de Astro. */
export function redireccionesSitioAnterior(): Record<string, { status: 301; destination: string }> {
  const reglas: Record<string, { status: 301; destination: string }> = {};

  for (const idioma of idiomasAnteriores) {
    for (const [slugViejo, slugNuevo] of Object.entries(hotelesAnteriores)) {
      const origen = `${idioma.anterior}/hoteles/${slugViejo}`;
      const destino = slugNuevo ? `${idioma.hoteles}${slugNuevo}/` : idioma.hoteles;
      // En español algunas URLs no cambian: no se redirige una página a sí misma.
      if (`${origen}/` !== destino) reglas[origen] = { status: 301, destination: destino };
    }

    // La sección "Ofertas" ahora es "Promociones". Todas las ofertas anteriores
    // ya vencieron: van al listado de promociones del idioma.
    reglas[`${idioma.anterior}/ofertas`] = { status: 301, destination: idioma.promociones };
    for (const oferta of ofertasAnteriores) {
      reglas[`${idioma.anterior}/ofertas/${oferta}`] = { status: 301, destination: idioma.promociones };
    }
  }

  // Sitemaps del sitio anterior (Google los tiene registrados) → sitemap nuevo.
  reglas["/sitemap-index.xml"] = { status: 301, destination: "/sitemap.xml" };
  reglas["/sitemap-0.xml"] = { status: 301, destination: "/sitemap.xml" };

  return reglas;
}
