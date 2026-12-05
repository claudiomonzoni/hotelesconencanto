/**
 * Ofertas de temporada
 * -----------------------------------------------------------------------------
 * Lee la colección `ofertas` de Keystatic (src/content/ofertas/<slug>.yaml) en
 * compilación y resuelve qué hoteles participan:
 *   - "Participan todos los hoteles": todos los hoteles de la colección, así
 *     que uno agregado después entra solo.
 *   - Si no, los hoteles elegidos en la lista. Los identificadores que ya no
 *     existen (hotel borrado) se descartan; una oferta sin ningún hotel válido
 *     no se publica.
 *
 * Solo se entregan ofertas vigentes o próximas (su fecha final no ha pasado),
 * primero las que ya están vigentes y luego por fecha de inicio.
 */
import { createReader } from "@keystatic/core/reader";
import type { ImageMetadata } from "astro";
import configuracionKeystatic from "../../keystatic.config";
import type { Idioma } from "../i18n/idiomas";
import { leerHoteles, type FotoHotel, type Hotel } from "./hoteles";

const lector = createReader(".", configuracionKeystatic);

/** Imágenes de ofertas, indexadas por su nombre de archivo. */
const archivosImagenes = import.meta.glob<{ default: ImageMetadata }>("../assets/ofertas/**/*.{jpg,jpeg,png,webp,avif}", {
  eager: true,
});
const imagenesPorArchivo = new Map(
  Object.entries(archivosImagenes).map(([ruta, modulo]) => [ruta.replace("../assets/ofertas/", ""), modulo.default]),
);

export interface Oferta {
  slug: string;
  /** Inicio de la vigencia (AAAA-MM-DD). */
  desde: string;
  /** Fin de la vigencia (AAAA-MM-DD). */
  hasta: string;
  /** ¿Ya empezó? (las próximas se muestran, pero esto permite distinguirlas). */
  vigente: boolean;
  todosLosHoteles: boolean;
  /** Hoteles que participan, ya resueltos y ordenados por nombre. */
  hoteles: Hotel[];
  titulo: string;
  resumen: string;
  /** Párrafos de "Sobre la promoción". */
  parrafos: string[];
  condiciones: string[];
  /** Imágenes propias; si no tiene, la portada del primer hotel con fotos. */
  imagenes: FotoHotel[];
}

/** Hoy en Zihuatanejo (AAAA-MM-DD), para no depender de la zona del servidor. */
function hoyEnZihuatanejo(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City" }).format(new Date());
}

/** Texto del idioma pedido, o el español si falta la traducción. */
function enIdioma(texto: { es: string; en: string; fr: string }, idioma: Idioma): string {
  return (texto[idioma] || texto.es).trim();
}

/** Ofertas vigentes y próximas, con sus hoteles y textos en `idioma`. */
export async function leerOfertas(idioma: Idioma): Promise<Oferta[]> {
  const hoy = hoyEnZihuatanejo();
  const [entradas, hoteles] = await Promise.all([lector.collections.ofertas.all(), leerHoteles(idioma)]);
  const hotelesPorSlug = new Map(hoteles.map((hotel) => [hotel.slug, hotel]));

  const ofertas: Oferta[] = [];
  for (const { slug, entry } of entradas) {
    if (!entry.desde || !entry.hasta || entry.hasta < hoy) continue;

    // Hoteles: todos, o los elegidos que sigan existiendo (sin repetidos).
    const participantes = entry.todosLosHoteles
      ? hoteles
      : [...new Set(entry.hoteles.filter((s): s is string => Boolean(s)))]
          .map((s) => hotelesPorSlug.get(s))
          .filter((hotel): hotel is Hotel => Boolean(hotel))
          .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    if (participantes.length === 0) continue;

    const imagenesPropias = entry.imagenes
      .map((foto) => {
        const archivo = foto.imagen?.split("assets/ofertas/")[1];
        const imagen = archivo ? imagenesPorArchivo.get(archivo) : undefined;
        return imagen ? { imagen, alt: foto.textoAlternativo || enIdioma(entry.titulo, idioma) } : undefined;
      })
      .filter((foto): foto is FotoHotel => Boolean(foto));
    const portadaHotel = participantes.find((hotel) => hotel.fotos.length > 0)?.fotos[0];

    ofertas.push({
      slug,
      desde: entry.desde,
      hasta: entry.hasta,
      vigente: entry.desde <= hoy,
      todosLosHoteles: entry.todosLosHoteles,
      hoteles: participantes,
      titulo: enIdioma(entry.titulo, idioma),
      resumen: enIdioma(entry.resumen, idioma),
      parrafos: enIdioma(entry.descripcion, idioma)
        .split(/\n\s*\n/)
        .map((parrafo) => parrafo.trim())
        .filter(Boolean),
      condiciones: entry.condiciones.map((condicion) => enIdioma(condicion, idioma)).filter(Boolean),
      imagenes: imagenesPropias.length > 0 ? imagenesPropias : portadaHotel ? [portadaHotel] : [],
    });
  }

  return ofertas.sort(
    (a, b) => Number(b.vigente) - Number(a.vigente) || a.desde.localeCompare(b.desde) || a.hasta.localeCompare(b.hasta),
  );
}

/** Ofertas en las que participa un hotel. */
export function ofertasDeHotel(ofertas: Oferta[], slugHotel: string): Oferta[] {
  return ofertas.filter((oferta) => oferta.hoteles.some((hotel) => hotel.slug === slugHotel));
}

/** Slugs de los hoteles con al menos una oferta (para la etiqueta "Oferta"). */
export function hotelesConOferta(ofertas: Oferta[]): Set<string> {
  return new Set(ofertas.flatMap((oferta) => oferta.hoteles.map((hotel) => hotel.slug)));
}

/**
 * Vigencia legible: "Del 1 al 30 de junio de 2027", "Del 15 de dic. al 10 de
 * ene. de 2028". Usa la plantilla `rango` ("Del {a} al {b}") del idioma.
 */
export function textoVigencia(oferta: Pick<Oferta, "desde" | "hasta">, idioma: Idioma, rango: string): string {
  const local = { es: "es-MX", en: "en-US", fr: "fr-CA" }[idioma];
  const fecha = (iso: string) => new Date(`${iso}T12:00:00`);
  const inicio = fecha(oferta.desde);
  const fin = fecha(oferta.hasta);
  const mismoAnio = inicio.getFullYear() === fin.getFullYear();
  const formatoInicio: Intl.DateTimeFormatOptions = mismoAnio
    ? { day: "numeric", month: "long" }
    : { day: "numeric", month: "long", year: "numeric" };
  const a = new Intl.DateTimeFormat(local, formatoInicio).format(inicio);
  const b = new Intl.DateTimeFormat(local, { day: "numeric", month: "long", year: "numeric" }).format(fin);
  return rango.replace("{a}", a).replace("{b}", b);
}

// -----------------------------------------------------------------------------
// Datos estructurados (schema.org)
// -----------------------------------------------------------------------------

/**
 * Nodo Offer de una oferta: vigencia, imagen y hoteles que la ofrecen (cada
 * uno apunta al nodo Hotel de su ficha). Ayuda a buscadores e IA a responder
 * "¿qué promociones hay en hoteles de Zihuatanejo?".
 */
function nodoOferta(oferta: Oferta, urlOferta: string, urlFicha: (slug: string) => string, imagenes: string[]) {
  return {
    "@type": "Offer",
    "@id": `${urlOferta}#oferta`,
    name: oferta.titulo,
    description: oferta.resumen || oferta.parrafos[0] || undefined,
    url: urlOferta,
    image: imagenes.length > 0 ? imagenes : undefined,
    validFrom: oferta.desde,
    validThrough: oferta.hasta,
    offeredBy: oferta.hoteles.map((hotel) => ({
      "@type": "Hotel",
      "@id": `${urlFicha(hotel.slug)}#hotel`,
      name: hotel.nombre,
      url: urlFicha(hotel.slug),
    })),
  };
}

/** JSON-LD de la página de una oferta. */
export function datosEstructuradosOferta(
  oferta: Oferta,
  urlOferta: string,
  urlFicha: (slug: string) => string,
  imagenes: string[],
) {
  return [nodoOferta(oferta, urlOferta, urlFicha, imagenes)];
}

/** JSON-LD del listado de ofertas: un ItemList de nodos Offer. */
export function datosEstructuradosListadoOfertas(
  ofertas: Oferta[],
  urlPagina: string,
  urlOferta: (slug: string) => string,
  urlFicha: (slug: string) => string,
) {
  return [
    {
      "@type": "ItemList",
      "@id": `${urlPagina}#ofertas`,
      numberOfItems: ofertas.length,
      itemListElement: ofertas.map((oferta, posicion) => ({
        "@type": "ListItem",
        position: posicion + 1,
        item: nodoOferta(oferta, urlOferta(oferta.slug), urlFicha, []),
      })),
    },
  ];
}
