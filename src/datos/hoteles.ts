/**
 * Datos de hoteles
 * -----------------------------------------------------------------------------
 * Lee la colección `hoteles` de Keystatic (src/content/hoteles/<slug>/) en
 * compilación y entrega cada hotel con los textos del idioma pedido.
 *
 * La usan /llms.txt y el sitemap; la usarán también el listado /hoteles, el
 * mapa y las fichas de hotel.
 */
import { createReader } from "@keystatic/core/reader";
import configuracionKeystatic from "../../keystatic.config";
import type { Idioma } from "../i18n/idiomas";
import type { CercaniaPlaya, Servicio, Zona } from "./catalogos";

/** Lector del contenido local del repositorio ("." = raíz del proyecto). */
const lector = createReader(".", configuracionKeystatic);

/** Hotel listo para mostrar en un idioma. */
export interface Hotel {
  slug: string;
  nombre: string;
  /** Categoría de la asociación (1–5 estrellas). */
  estrellas: number;
  zona: Zona;
  cercaniaPlaya: CercaniaPlaya;
  direccion: string;
  codigoPostal: string;
  latitud: number | null;
  longitud: number | null;
  servicios: Servicio[];
  /** Total de habitaciones, suites, bungalows y villas. */
  totalUnidades: number;
  resumen: string;
}

/** Lee todos los hoteles, ordenados por nombre, con los textos de `idioma`. */
export async function leerHoteles(idioma: Idioma): Promise<Hotel[]> {
  const entradas = await lector.collections.hoteles.all();

  return entradas
    .map(({ slug, entry }) => {
      const unidades = Object.values(entry.unidades).reduce<number>((suma, valor) => suma + (valor ?? 0), 0);
      return {
        slug,
        nombre: entry.nombre,
        estrellas: Number(entry.categoria),
        zona: entry.zona as Zona,
        cercaniaPlaya: entry.cercaniaPlaya as CercaniaPlaya,
        direccion: entry.direccion,
        codigoPostal: entry.codigoPostal,
        latitud: entry.ubicacion.latitud ?? null,
        longitud: entry.ubicacion.longitud ?? null,
        servicios: [...entry.servicios] as Servicio[],
        totalUnidades: unidades,
        resumen: entry[idioma].resumen || entry.es.resumen,
      };
    })
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
}
