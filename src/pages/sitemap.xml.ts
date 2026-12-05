/**
 * /sitemap.xml
 * -----------------------------------------------------------------------------
 * Sitemap multilingüe: cada página aparece en sus tres idiomas y cada URL
 * declara sus equivalentes con <xhtml:link hreflang> (más x-default en
 * español). Así Google relaciona /conoce-zihuatanejo con
 * /en/discover-zihuatanejo aunque las URLs estén traducidas.
 *
 * Solo incluye secciones publicadas (src/datos/seo.ts › seccionesPublicadas)
 * y, cuando existan, las fichas de hotel.
 */
import type { APIRoute } from "astro";
import { leerGuia } from "../datos/guia";
import { leerHoteles } from "../datos/hoteles";
import { leerOfertas } from "../datos/ofertas";
import { fichasHotelPublicadas, seccionesPublicadas, urlAbsoluta, versionesDeSeccion } from "../datos/seo";
import { datosIdiomas, idiomas, type Idioma } from "../i18n/idiomas";
import { rutaDe, type SeccionSitio } from "../i18n/rutas";

/** Una página con sus versiones por idioma y fecha de última modificación. */
interface PaginaSitemap {
  versiones: Record<Idioma, string>;
  ultimaModificacion?: string;
}

/** Bloque <url> de una versión, con los enlaces a las demás. */
function bloqueUrl(pagina: PaginaSitemap, idioma: Idioma): string {
  const alternativas = idiomas
    .map((otro) => `    <xhtml:link rel="alternate" hreflang="${datosIdiomas[otro].codigo}" href="${pagina.versiones[otro]}"/>`)
    .join("\n");
  return [
    "  <url>",
    `    <loc>${pagina.versiones[idioma]}</loc>`,
    pagina.ultimaModificacion ? `    <lastmod>${pagina.ultimaModificacion}</lastmod>` : "",
    alternativas,
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${pagina.versiones.es}"/>`,
    "  </url>",
  ]
    .filter(Boolean)
    .join("\n");
}

export const GET: APIRoute = async () => {
  const guia = await leerGuia("es");

  /** Fecha real de modificación por sección, cuando se conoce. */
  const fechas: Partial<Record<SeccionSitio, string>> = {
    conoceZihuatanejo: guia.fechaActualizacion,
  };

  const paginas: PaginaSitemap[] = seccionesPublicadas.map((seccion) => ({
    versiones: versionesDeSeccion(seccion),
    ultimaModificacion: fechas[seccion],
  }));

  if (fichasHotelPublicadas) {
    for (const hotel of await leerHoteles("es")) {
      paginas.push({
        versiones: {
          es: urlAbsoluta(rutaDe("hoteles", "es", { detalle: hotel.slug })),
          en: urlAbsoluta(rutaDe("hoteles", "en", { detalle: hotel.slug })),
          fr: urlAbsoluta(rutaDe("hoteles", "fr", { detalle: hotel.slug })),
        },
      });
    }
  }

  // Páginas de ofertas vigentes o próximas (las vencidas salen solas).
  for (const oferta of await leerOfertas("es")) {
    paginas.push({
      versiones: {
        es: urlAbsoluta(rutaDe("ofertas", "es", { detalle: oferta.slug })),
        en: urlAbsoluta(rutaDe("ofertas", "en", { detalle: oferta.slug })),
        fr: urlAbsoluta(rutaDe("ofertas", "fr", { detalle: oferta.slug })),
      },
    });
  }

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...paginas.flatMap((pagina) => idiomas.map((idioma) => bloqueUrl(pagina, idioma))),
    "</urlset>",
    "",
  ].join("\n");

  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
