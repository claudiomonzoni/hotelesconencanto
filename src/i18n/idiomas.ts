/**
 * Idiomas del sitio.
 *
 * El español de México es el idioma principal: sus páginas no llevan prefijo en
 * la URL. Inglés (EE. UU.) y francés (Canadá) viven bajo /en y /fr.
 * Debe coincidir con `i18n.locales` de astro.config.mjs.
 */

/** Identificador corto de idioma; es también el prefijo de la URL. */
export type Idioma = "es" | "en" | "fr";

/** Datos de presentación de cada idioma. */
export interface DatosIdioma {
  /** Código BCP 47 para `lang`, `hreflang` y formato de fechas. */
  codigo: string;
  /** Etiqueta breve para el selector (ES, EN, FR). */
  etiquetaCorta: string;
  /** Nombre del idioma escrito en ese mismo idioma. */
  nombre: string;
  /** Código para Open Graph (`og:locale`). */
  codigoOpenGraph: string;
}

export const idiomaPrincipal: Idioma = "es";

/** Orden en el que se muestran los idiomas en el selector. */
export const idiomas: Idioma[] = ["es", "en", "fr"];

export const datosIdiomas: Record<Idioma, DatosIdioma> = {
  es: { codigo: "es-MX", etiquetaCorta: "ES", nombre: "Español", codigoOpenGraph: "es_MX" },
  en: { codigo: "en-US", etiquetaCorta: "EN", nombre: "English", codigoOpenGraph: "en_US" },
  fr: { codigo: "fr-CA", etiquetaCorta: "FR", nombre: "Français", codigoOpenGraph: "fr_CA" },
};

/** Comprueba si un texto es un idioma válido del sitio. */
export function esIdioma(valor: unknown): valor is Idioma {
  return typeof valor === "string" && (idiomas as string[]).includes(valor);
}

/**
 * Devuelve el idioma de la página actual a partir de `Astro.currentLocale`.
 * Si no se reconoce, usa el idioma principal.
 */
export function idiomaDePagina(localeActual: string | undefined): Idioma {
  // Astro puede devolver el path ("en") o un código ("en-US"); nos quedamos con la parte inicial.
  const prefijo = localeActual?.split("-")[0];
  return esIdioma(prefijo) ? prefijo : idiomaPrincipal;
}
