/**
 * Enlaces de la navegación principal.
 *
 * Los comparten la cabecera, el menú móvil y el pie de página para que siempre
 * muestren las mismas secciones en el mismo orden.
 */
import type { Idioma } from "../../i18n/idiomas";
import { identificarRuta, rutaDe, type SeccionSitio } from "../../i18n/rutas";
import type { ClaveTexto } from "../../i18n/textos/es";

export interface EnlaceNavegacion {
  /** Clave del texto visible. */
  claveTexto: ClaveTexto;
  /** URL en el idioma actual. */
  url: string;
  /** Sección a la que pertenece (para marcar la página actual). */
  seccion: SeccionSitio;
  /** Verdadero si el enlace apunta a un ancla, no a una página. */
  esAncla: boolean;
}

/** Devuelve los enlaces principales en el idioma indicado. */
export function enlacesPrincipales(idioma: Idioma): EnlaceNavegacion[] {
  return [
    { claveTexto: "navegacion.hoteles", url: rutaDe("hoteles", idioma), seccion: "hoteles", esAncla: false },
    {
      claveTexto: "navegacion.conoceZihuatanejo",
      url: rutaDe("conoceZihuatanejo", idioma),
      seccion: "conoceZihuatanejo",
      esAncla: false,
    },
    { claveTexto: "navegacion.promociones", url: rutaDe("promociones", idioma), seccion: "promociones", esAncla: false },
    {
      claveTexto: "navegacion.eventos",
      url: rutaDe("inicio", idioma, { ancla: "eventos" }),
      seccion: "inicio",
      esAncla: true,
    },
  ];
}

/**
 * Indica si un enlace corresponde a la sección que se está viendo, para
 * marcarlo con aria-current. Los enlaces a anclas nunca se marcan.
 */
export function esSeccionActual(enlace: EnlaceNavegacion, rutaActual: string): boolean {
  if (enlace.esAncla) return false;
  return identificarRuta(rutaActual)?.seccion === enlace.seccion;
}
