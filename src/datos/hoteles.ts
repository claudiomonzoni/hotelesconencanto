/**
 * Datos de hoteles
 * -----------------------------------------------------------------------------
 * Lee la colección `hoteles` de Keystatic (src/content/hoteles/<slug>/) en
 * compilación y entrega cada hotel con los textos del idioma pedido.
 *
 * La usan el listado /hoteles con su mapa, las fichas de hotel
 * (/hoteles/<slug>/), /llms.txt y el sitemap.
 *
 * Fotos: Keystatic guarda en el YAML la ruta relativa de cada imagen
 * (../../../assets/hoteles/<slug>/<archivo>). Aquí se cruzan con las imágenes
 * importadas por Vite para que Astro las optimice (AVIF/WebP, varios anchos).
 */
import { createReader } from "@keystatic/core/reader";
import configuracionKeystatic from "../../keystatic.config";
import type { ImageMetadata } from "astro";
import type { Idioma } from "../i18n/idiomas";
import { opcionesZonas, ordenServicios, serviciosFiltrables, type CercaniaPlaya, type Servicio, type Zona } from "./catalogos";

/** Lector del contenido local del repositorio ("." = raíz del proyecto). */
const lector = createReader(".", configuracionKeystatic);

/** Todas las fotos de hoteles, indexadas por su ruta dentro de src/assets/hoteles. */
const archivosFotos = import.meta.glob<{ default: ImageMetadata }>("../assets/hoteles/**/*.{jpg,jpeg,png,webp,avif}", {
  eager: true,
});
const fotosPorRuta = new Map(
  Object.entries(archivosFotos).map(([ruta, modulo]) => [ruta.replace("../assets/hoteles/", ""), modulo.default]),
);

/** Busca la imagen importada que corresponde a la ruta guardada por Keystatic. */
function imagenDeRuta(rutaKeystatic: string): ImageMetadata | undefined {
  const relativa = rutaKeystatic.split("assets/hoteles/")[1];
  return relativa ? fotosPorRuta.get(relativa) : undefined;
}

/** Foto de un hotel, lista para <ImagenAdaptable>. */
export interface FotoHotel {
  imagen: ImageMetadata;
  alt: string;
  /** Mostrar entera, sin recorte (avisos o carteles con texto). Solo promociones. */
  completa?: boolean;
}

/** Hotel listo para mostrar en un idioma. */
export interface Hotel {
  slug: string;
  nombre: string;
  /** Marcado en Keystatic para aparecer en la portada. */
  destacado: boolean;
  /** Categoría de la asociación (1–5 estrellas). */
  estrellas: number;
  zona: Zona;
  cercaniaPlaya: CercaniaPlaya;
  /** Minutos a pie hasta la playa, si se capturó. */
  distanciaPlaya: number | null;
  direccion: string;
  codigoPostal: string;
  latitud: number | null;
  longitud: number | null;
  servicios: Servicio[];
  /** Número de WhatsApp con lada de país (solo dígitos) o "" si no tiene. */
  whatsapp: string;
  telefonos: string[];
  correo: string;
  sitioWeb: string;
  /** Texto libre de redes sociales (puede incluir enlaces). */
  redes: string;
  /** Fotos en el orden de Keystatic; la primera es la portada. */
  fotos: FotoHotel[];
  /** Total de habitaciones, suites, bungalows y villas. */
  totalUnidades: number;
  resumen: string;
  /** Descripción larga de la ficha en Markdown/MDX ("" si aún no se escribe). */
  descripcion: string;
}

/** Entradas de Keystatic sin las marcadas como "Borrador". */
async function entradasPublicadas() {
  return (await lector.collections.hoteles.all()).filter(({ entry }) => !entry.borrador);
}

/** Lee todos los hoteles publicados, ordenados por nombre, con los textos de `idioma`. */
export async function leerHoteles(idioma: Idioma): Promise<Hotel[]> {
  const entradas = await entradasPublicadas();

  const hoteles = await Promise.all(
    entradas.map(async ({ slug, entry }) => {
      const unidades = Object.values(entry.unidades).reduce<number>((suma, valor) => suma + (valor ?? 0), 0);
      return {
        slug,
        nombre: entry.nombre,
        destacado: entry.destacado,
        estrellas: Number(entry.categoria),
        zona: entry.zona as Zona,
        cercaniaPlaya: entry.cercaniaPlaya as CercaniaPlaya,
        distanciaPlaya: entry.distanciaPlaya ?? null,
        direccion: entry.direccion,
        codigoPostal: entry.codigoPostal,
        latitud: entry.ubicacion.latitud ?? null,
        longitud: entry.ubicacion.longitud ?? null,
        servicios: ordenServicios.filter((servicio) => entry.servicios.includes(servicio)),
        whatsapp: entry.contacto.whatsapp,
        telefonos: entry.contacto.telefonos.filter(Boolean),
        correo: entry.contacto.correo,
        sitioWeb: entry.contacto.sitioWeb ?? "",
        redes: entry.contacto.redes,
        fotos: entry.fotos.flatMap((foto) => {
          const imagen = foto.imagen ? imagenDeRuta(foto.imagen) : undefined;
          return imagen ? [{ imagen, alt: foto.textoAlternativo || entry.nombre }] : [];
        }),
        totalUnidades: unidades,
        resumen: entry[idioma].resumen || entry.es.resumen,
        descripcion: ((await entry[idioma].descripcion()) || (await entry.es.descripcion()) || "").trim(),
      };
    }),
  );

  return hoteles.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
}

/** Datos mínimos de un hotel que necesita el mapa en el navegador. */
export interface PinMapa {
  slug: string;
  nombre: string;
  latitud: number;
  longitud: number;
  /** URL de la ficha del hotel (el pin lleva a ella). */
  url: string;
}

/** Nodo schema.org Hotel común al listado y a la ficha. */
function nodoHotel(
  hotel: Hotel,
  urlFicha: string,
  imagenes: string[],
  nombreServicio: (servicio: Servicio) => string,
  servicios: readonly Servicio[],
) {
  return {
    "@type": "Hotel",
    "@id": `${urlFicha}#hotel`,
    name: hotel.nombre,
    description: hotel.resumen,
    url: urlFicha,
    starRating: { "@type": "Rating", ratingValue: hotel.estrellas },
    ...(imagenes.length > 0 && { image: imagenes.length === 1 ? imagenes[0] : imagenes }),
    ...(hotel.latitud !== null &&
      hotel.longitud !== null && {
        geo: { "@type": "GeoCoordinates", latitude: hotel.latitud, longitude: hotel.longitud },
      }),
    address: {
      "@type": "PostalAddress",
      ...(hotel.direccion && { streetAddress: hotel.direccion }),
      ...(hotel.codigoPostal && { postalCode: hotel.codigoPostal }),
      addressLocality: "Zihuatanejo",
      addressRegion: "Guerrero",
      addressCountry: "MX",
    },
    amenityFeature: servicios
      .filter((servicio) => hotel.servicios.includes(servicio))
      .map((servicio) => ({ "@type": "LocationFeatureSpecification", name: nombreServicio(servicio), value: true })),
  };
}

/**
 * Datos estructurados del listado: un ItemList con cada hotel como nodo Hotel
 * (nombre, categoría, ubicación, foto y servicios clave) que apunta a su
 * ficha. Ayuda a buscadores e IA a entender que la página es un directorio de
 * hoteles de Zihuatanejo.
 */
export function datosEstructuradosListado(
  hoteles: Hotel[],
  urlPagina: string,
  urlFicha: (slug: string) => string,
  fotosAbsolutas: Map<string, string>,
  nombreServicio: (servicio: Servicio) => string,
) {
  return [
    {
      "@type": "ItemList",
      "@id": `${urlPagina}#hoteles`,
      numberOfItems: hoteles.length,
      itemListElement: hoteles.map((hotel, posicion) => {
        const portada = fotosAbsolutas.get(hotel.slug);
        return {
          "@type": "ListItem",
          position: posicion + 1,
          // En el listado solo los servicios clave (los de los filtros).
          item: nodoHotel(hotel, urlFicha(hotel.slug), portada ? [portada] : [], nombreServicio, serviciosFiltrables),
        };
      }),
    },
  ];
}

/**
 * Datos estructurados de la ficha: el hotel completo (dirección, teléfono,
 * correo, fotos, todos sus servicios y enlaces oficiales).
 */
export function datosEstructuradosHotel(
  hotel: Hotel,
  urlFicha: string,
  fotosAbsolutas: string[],
  nombreServicio: (servicio: Servicio) => string,
) {
  const enlacesOficiales = [hotel.sitioWeb, hotel.redes].filter((enlace) => /^(https?:\/\/|www\.)/i.test(enlace));
  return [
    {
      ...nodoHotel(hotel, urlFicha, fotosAbsolutas, nombreServicio, hotel.servicios),
      ...(hotel.telefonos[0] && { telephone: hotel.telefonos[0] }),
      ...(hotel.correo && { email: hotel.correo }),
      ...(enlacesOficiales.length > 0 && {
        sameAs: enlacesOficiales.map((enlace) => (enlace.startsWith("http") ? enlace : `https://${enlace}`)),
      }),
      ...(hotel.totalUnidades > 0 && { numberOfRooms: hotel.totalUnidades }),
      containedInPlace: { "@type": "City", name: "Zihuatanejo" },
    },
  ];
}

/**
 * Hoteles candidatos para la portada. Los marcados como "Destacar en el
 * inicio" en Keystatic van primero y se muestran siempre; los demás (todos los
 * que tienen fotos) se reparten al azar los lugares que queden en cada visita
 * (ver HotelesDestacados), para que ningún hotel se quede fuera.
 */
export function hotelesParaPortada(hoteles: Hotel[]): { fijos: Hotel[]; rotativos: Hotel[] } {
  const conFotos = hoteles.filter((hotel) => hotel.fotos.length > 0);
  return {
    fijos: conFotos.filter((hotel) => hotel.destacado),
    rotativos: conFotos.filter((hotel) => !hotel.destacado),
  };
}

/**
 * Zonas que tienen al menos un hotel, en el orden del catálogo. Los filtros
 * solo ofrecen estas: una zona sin hoteles (p. ej. Playa Las Gatas) no aparece
 * hasta que se le asigne uno en Keystatic.
 */
export async function zonasConHoteles(): Promise<(typeof opcionesZonas)[number][]> {
  const entradas = await entradasPublicadas();
  const usadas = new Set(entradas.map(({ entry }) => entry.zona));
  return opcionesZonas.filter((zona) => usadas.has(zona.value));
}
