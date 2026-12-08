/**
 * Rutas traducidas.
 *
 * Cada sección del sitio tiene una URL propia en cada idioma
 * (/hoteles, /en/hotels, /fr/hotels). Este archivo es la única fuente de
 * verdad: los enlaces, el selector de idioma y las etiquetas hreflang salen de
 * aquí. Al crear una página nueva en src/pages, registra su ruta en `rutas`.
 */
import { idiomas, type Idioma } from "./idiomas";

/** Nombre interno de cada sección del sitio. */
export type SeccionSitio = "inicio" | "hoteles" | "promociones" | "conoceZihuatanejo";

/** URL base de cada sección en cada idioma (siempre con barra final). */
export const rutas: Record<SeccionSitio, Record<Idioma, string>> = {
  inicio: {
    es: "/",
    en: "/en/",
    fr: "/fr/",
  },
  hoteles: {
    es: "/hoteles/",
    en: "/en/hotels/",
    fr: "/fr/hotels/",
  },
  promociones: {
    es: "/promociones/",
    en: "/en/promotions/",
    fr: "/fr/promotions/",
  },
  conoceZihuatanejo: {
    es: "/conoce-zihuatanejo/",
    en: "/en/discover-zihuatanejo/",
    fr: "/fr/decouvrir-zihuatanejo/",
  },
};

/**
 * URL de una sección en un idioma. Admite un segmento extra para páginas de
 * detalle (p. ej. la ficha de un hotel) y un ancla.
 *
 * @example rutaDe("hoteles", "en", { detalle: "real-de-la-palma" }) // "/en/hotels/real-de-la-palma/"
 * @example rutaDe("inicio", "es", { ancla: "eventos" })             // "/#eventos"
 */
export function rutaDe(
  seccion: SeccionSitio,
  idioma: Idioma,
  opciones: { detalle?: string; ancla?: string } = {},
): string {
  let url = rutas[seccion][idioma];
  if (opciones.detalle) url += `${opciones.detalle}/`;
  if (opciones.ancla) url += `#${opciones.ancla}`;
  return url;
}

/** Asegura que una ruta termine en barra para compararla con `rutas`. */
function normalizarRuta(ruta: string): string {
  return ruta.endsWith("/") ? ruta : `${ruta}/`;
}

/**
 * Identifica a qué sección pertenece una URL y qué parte sobra después de la
 * base (el detalle). Elige la base más larga que coincida para no confundir
 * "/" (inicio) con "/hoteles/".
 */
export function identificarRuta(
  ruta: string,
): { seccion: SeccionSitio; idioma: Idioma; detalle: string } | undefined {
  const rutaNormalizada = normalizarRuta(ruta);
  let mejorCoincidencia: { seccion: SeccionSitio; idioma: Idioma; base: string } | undefined;

  for (const [seccion, porIdioma] of Object.entries(rutas) as [SeccionSitio, Record<Idioma, string>][]) {
    for (const idioma of idiomas) {
      const base = porIdioma[idioma];
      const coincide = rutaNormalizada.startsWith(base);
      if (coincide && (!mejorCoincidencia || base.length > mejorCoincidencia.base.length)) {
        mejorCoincidencia = { seccion, idioma, base };
      }
    }
  }

  if (!mejorCoincidencia) return undefined;
  const detalle = rutaNormalizada.slice(mejorCoincidencia.base.length).replace(/\/$/, "");
  return { seccion: mejorCoincidencia.seccion, idioma: mejorCoincidencia.idioma, detalle };
}

/**
 * Traduce la URL actual al idioma indicado. Lo usan el selector de idioma y
 * las etiquetas hreflang para llevar a la misma página en otro idioma.
 * Si la URL no se reconoce, devuelve la página de inicio de ese idioma.
 */
export function rutaEquivalente(rutaActual: string, idiomaDestino: Idioma, idiomasPagina?: readonly Idioma[]): string {
  const ruta = identificarRuta(rutaActual);
  if (!ruta) return rutas.inicio[idiomaDestino];
  // La página no existe en ese idioma: se lleva a la sección (p. ej. el listado de promociones).
  if (idiomasPagina && !idiomasPagina.includes(idiomaDestino)) return rutaDe(ruta.seccion, idiomaDestino);
  return rutaDe(ruta.seccion, idiomaDestino, { detalle: ruta.detalle || undefined });
}
