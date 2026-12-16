/**
 * Promociones
 * -----------------------------------------------------------------------------
 * Lee la colección `promociones` de Keystatic (src/content/promociones/<slug>.yaml)
 * en compilación. Hay cuatro tipos: oferta de hotel, vuelos, evento o
 * activación y promoción del destino.
 *
 * Hoteles que participan:
 *   - "Participan todos los hoteles": todos los de la colección, así que uno
 *     agregado después entra solo.
 *   - Si no, los elegidos en la lista; los que ya no existen se descartan.
 *   - Una oferta de hotel sin ningún hotel válido no se publica. Los demás
 *     tipos pueden no tener hoteles.
 *
 * Cada promoción se publica solo en los idiomas marcados en "Se publica en".
 * Solo se entregan las vigentes o próximas (su fecha final no ha pasado),
 * primero las que ya están vigentes y luego por fecha de inicio.
 */
import { createReader } from "@keystatic/core/reader";
import type { ImageMetadata } from "astro";
import configuracionKeystatic from "../../keystatic.config";
import type { Idioma } from "../i18n/idiomas";
import type { TipoPromocion } from "./catalogos";
import { leerHoteles, type FotoHotel, type Hotel } from "./hoteles";
import { idsSchema } from "./seo";

const lector = createReader(".", configuracionKeystatic);

/** Icono de cada tipo de promoción (insignias de tarjeta y página). */
export const iconoTipoPromocion = {
  hotel: "etiqueta",
  vuelos: "avion",
  evento: "calendario",
  destino: "ubicacion",
} as const satisfies Record<TipoPromocion, string>;

/** Imágenes de promociones, indexadas por su nombre de archivo. */
const archivosImagenes = import.meta.glob<{ default: ImageMetadata }>("../assets/promociones/**/*.{jpg,jpeg,png,webp,avif}", {
  eager: true,
});
const imagenesPorArchivo = new Map(
  Object.entries(archivosImagenes).map(([ruta, modulo]) => [ruta.replace("../assets/promociones/", ""), modulo.default]),
);

export interface Promocion {
  slug: string;
  tipo: TipoPromocion;
  /** Idiomas en que se publica (las páginas de los demás no se generan). */
  idiomas: Idioma[];
  /** Inicio de la vigencia (AAAA-MM-DD). */
  desde: string;
  /** Fin de la vigencia (AAAA-MM-DD). */
  hasta: string;
  /** ¿Ya empezó? (las próximas se muestran, pero esto permite distinguirlas). */
  vigente: boolean;
  /** Marcada en Keystatic como "Mostrar siempre primero". */
  fijada: boolean;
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
  /** Línea corta bajo el título ("Exclusivo para viajeros de Canadá"), o "". */
  publico: string;
  /** Botón a un enlace externo (vuelos, registro…), o null. */
  accion: { texto: string; enlace: string } | null;
}

/** Hoy en Zihuatanejo (AAAA-MM-DD), para no depender de la zona del servidor. */
function hoyEnZihuatanejo(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City" }).format(new Date());
}

/**
 * Texto del idioma pedido. Si falta, el primero que exista (español, inglés,
 * francés): así una promoción publicada solo en francés no necesita los demás.
 */
function enIdioma(texto: { es: string; en: string; fr: string }, idioma: Idioma): string {
  return (texto[idioma] || texto.es || texto.en || texto.fr || "").trim();
}

/** Promociones vigentes y próximas, con sus hoteles y textos en `idioma`. */
export async function leerPromociones(idioma: Idioma): Promise<Promocion[]> {
  const hoy = hoyEnZihuatanejo();
  const [entradas, hoteles] = await Promise.all([lector.collections.promociones.all(), leerHoteles(idioma)]);
  const hotelesPorSlug = new Map(hoteles.map((hotel) => [hotel.slug, hotel]));

  const promociones: Promocion[] = [];
  for (const { slug, entry } of entradas) {
    if (entry.borrador) continue;
    if (!entry.desde || !entry.hasta || entry.hasta < hoy) continue;
    if (!(entry.idiomas as readonly string[]).includes(idioma)) continue;
    const titulo = enIdioma(entry.titulo, idioma);
    if (!titulo) continue;

    // Hoteles: todos, o los elegidos que sigan existiendo (sin repetidos).
    const participantes = entry.todosLosHoteles
      ? hoteles
      : [...new Set(entry.hoteles.filter((s): s is string => Boolean(s)))]
          .map((s) => hotelesPorSlug.get(s))
          .filter((hotel): hotel is Hotel => Boolean(hotel))
          .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    if (entry.tipo === "hotel" && participantes.length === 0) continue;

    const imagenesPropias = entry.imagenes
      .map((foto): FotoHotel | undefined => {
        const archivo = foto.imagen?.split("assets/promociones/")[1];
        const imagen = archivo ? imagenesPorArchivo.get(archivo) : undefined;
        return imagen ? { imagen, alt: foto.textoAlternativo || titulo, completa: foto.completa } : undefined;
      })
      .filter((foto): foto is FotoHotel => Boolean(foto));
    const portadaHotel = participantes.find((hotel) => hotel.fotos.length > 0)?.fotos[0];

    promociones.push({
      slug,
      tipo: entry.tipo,
      idiomas: [...entry.idiomas] as Idioma[],
      desde: entry.desde,
      hasta: entry.hasta,
      vigente: entry.desde <= hoy,
      fijada: entry.fijada,
      todosLosHoteles: entry.todosLosHoteles,
      hoteles: participantes,
      titulo,
      resumen: enIdioma(entry.resumen, idioma),
      parrafos: enIdioma(entry.descripcion, idioma)
        .split(/\n\s*\n/)
        .map((parrafo) => parrafo.trim())
        .filter(Boolean),
      condiciones: entry.condiciones.map((condicion) => enIdioma(condicion, idioma)).filter(Boolean),
      imagenes: imagenesPropias.length > 0 ? imagenesPropias : portadaHotel ? [portadaHotel] : [],
      publico: enIdioma(entry.publico, idioma),
      accion: entry.accion.enlace
        ? { texto: enIdioma(entry.accion.texto, idioma), enlace: entry.accion.enlace }
        : null,
    });
  }

  // Primero las fijadas; luego las que ya empezaron y, entre iguales, por fecha.
  return promociones.sort(
    (a, b) =>
      Number(b.fijada) - Number(a.fijada) ||
      Number(b.vigente) - Number(a.vigente) || a.desde.localeCompare(b.desde) || a.hasta.localeCompare(b.hasta),
  );
}

/** Promociones en las que participa un hotel. */
export function promocionesDeHotel(promociones: Promocion[], slugHotel: string): Promocion[] {
  return promociones.filter((promocion) => promocion.hoteles.some((hotel) => hotel.slug === slugHotel));
}

/** Slugs de los hoteles con al menos una promoción (para la etiqueta "Promoción"). */
export function hotelesConPromocion(promociones: Promocion[]): Set<string> {
  return new Set(promociones.flatMap((promocion) => promocion.hoteles.map((hotel) => hotel.slug)));
}

/**
 * Vigencia legible: "Del 1 al 30 de junio de 2027", "Del 15 de dic. al 10 de
 * ene. de 2028". Usa la plantilla `rango` ("Del {a} al {b}") del idioma.
 */
export function textoVigencia(promocion: Pick<Promocion, "desde" | "hasta">, idioma: Idioma, rango: string): string {
  const local = { es: "es-MX", en: "en-US", fr: "fr-CA" }[idioma];
  const fecha = (iso: string) => new Date(`${iso}T12:00:00`);
  const inicio = fecha(promocion.desde);
  const fin = fecha(promocion.hasta);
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
 * Nodo schema.org de una promoción:
 *   - Evento o activación → Event (fechas, lugar y organizador).
 *   - Los demás → Offer con vigencia; la ofrecen los hoteles participantes
 *     (cada uno apunta al nodo Hotel de su ficha) o, si no hay, la asociación.
 * Ayuda a buscadores e IA a responder "¿qué promociones hay en Zihuatanejo?".
 */
function nodoPromocion(promocion: Promocion, urlPromocion: string, urlFicha: (slug: string) => string, imagenes: string[]) {
  const comunes = {
    name: promocion.titulo,
    description: promocion.resumen || promocion.parrafos[0] || undefined,
    url: urlPromocion,
    image: imagenes.length > 0 ? imagenes : undefined,
  };
  if (promocion.tipo === "evento") {
    return {
      "@type": "Event",
      "@id": `${urlPromocion}#evento`,
      ...comunes,
      startDate: promocion.desde,
      endDate: promocion.hasta,
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      location: { "@type": "Place", name: promocion.publico || "Zihuatanejo" },
      organizer: { "@id": idsSchema.organizacion },
    };
  }
  return {
    "@type": "Offer",
    "@id": `${urlPromocion}#promocion`,
    ...comunes,
    validFrom: promocion.desde,
    validThrough: promocion.hasta,
    offeredBy:
      promocion.hoteles.length > 0
        ? promocion.hoteles.map((hotel) => ({
            "@type": "Hotel",
            "@id": `${urlFicha(hotel.slug)}#hotel`,
            name: hotel.nombre,
            url: urlFicha(hotel.slug),
          }))
        : { "@id": idsSchema.organizacion },
  };
}

/** JSON-LD de la página de una promoción. */
export function datosEstructuradosPromocion(
  promocion: Promocion,
  urlPromocion: string,
  urlFicha: (slug: string) => string,
  imagenes: string[],
) {
  return [nodoPromocion(promocion, urlPromocion, urlFicha, imagenes)];
}

/** JSON-LD del listado de promociones: un ItemList de nodos Offer. */
export function datosEstructuradosListadoPromociones(
  promociones: Promocion[],
  urlPagina: string,
  urlPromocion: (slug: string) => string,
  urlFicha: (slug: string) => string,
) {
  return [
    {
      "@type": "ItemList",
      "@id": `${urlPagina}#promociones`,
      numberOfItems: promociones.length,
      itemListElement: promociones.map((promocion, posicion) => ({
        "@type": "ListItem",
        position: posicion + 1,
        item: nodoPromocion(promocion, urlPromocion(promocion.slug), urlFicha, []),
      })),
    },
  ];
}
