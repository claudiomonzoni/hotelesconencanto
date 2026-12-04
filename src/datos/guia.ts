/**
 * Datos de la guía "Conoce Zihuatanejo"
 * -----------------------------------------------------------------------------
 * Lee el singleton `guia` de Keystatic (src/content/guia/index.yaml) durante la
 * compilación y lo entrega ya resuelto al idioma de la página: cada texto
 * { es, en, fr } se convierte en una cadena simple.
 *
 * Así los componentes de la guía no saben nada de Keystatic ni de idiomas; solo
 * reciben textos listos para pintar.
 */
import { createReader } from "@keystatic/core/reader";
import configuracionKeystatic from "../../keystatic.config";
import type { Idioma } from "../i18n/idiomas";
import { idsSchema } from "./seo";
import { mesesDelAnio, type IconoGuia, type Mes, type TonoTemporada } from "./catalogos";

/** Texto capturado en los tres idiomas. */
type TextoTrilingue = Record<Idioma, string>;

/** Lector del contenido local del repositorio (en compilación; "." = raíz del proyecto). */
const lector = createReader(".", configuracionKeystatic);

/**
 * Convierte recursivamente los objetos { es, en, fr } en el texto del idioma
 * pedido. Si falta la traducción, usa el español para no dejar huecos.
 */
function resolverIdioma<T>(valor: T, idioma: Idioma): EnIdioma<T> {
  if (Array.isArray(valor)) {
    return valor.map((elemento) => resolverIdioma(elemento, idioma)) as EnIdioma<T>;
  }
  if (valor && typeof valor === "object") {
    const objeto = valor as Record<string, unknown>;
    if (esTextoTrilingue(objeto)) {
      return (objeto[idioma] || objeto.es) as EnIdioma<T>;
    }
    return Object.fromEntries(
      Object.entries(objeto).map(([clave, contenido]) => [clave, resolverIdioma(contenido, idioma)]),
    ) as EnIdioma<T>;
  }
  return valor as EnIdioma<T>;
}

/** ¿Es un objeto con exactamente las claves es, en y fr? */
function esTextoTrilingue(objeto: Record<string, unknown>): objeto is TextoTrilingue {
  const claves = Object.keys(objeto);
  return claves.length === 3 && ["es", "en", "fr"].every((clave) => typeof objeto[clave] === "string");
}

/** Tipo resultante de resolver un valor de Keystatic a un idioma. */
type EnIdioma<T> = T extends readonly (infer Elemento)[]
  ? EnIdioma<Elemento>[]
  : T extends TextoTrilingue
    ? string
    : T extends object
      ? { [Clave in keyof T]: EnIdioma<T[Clave]> }
      : T;

/** Un mes con su clima, listo para la gráfica. */
export interface ClimaMes {
  mes: Mes;
  /** Índice 0–11, para formatear el nombre del mes con Intl. */
  indice: number;
  temperaturaMaxima: number;
  lluviaMm: number;
}

/**
 * Lee la guía y la devuelve en el idioma indicado.
 * El clima se entrega como lista ordenada de enero a diciembre.
 */
export async function leerGuia(idioma: Idioma) {
  const guia = await lector.singletons.guia.readOrThrow();
  const resuelta = resolverIdioma(guia, idioma);

  const climaMensual: ClimaMes[] = mesesDelAnio.map((mes, indice) => ({
    mes,
    indice,
    temperaturaMaxima: guia.cuandoVenir.clima[mes].temperaturaMaxima ?? 0,
    lluviaMm: guia.cuandoVenir.clima[mes].lluviaMm ?? 0,
  }));

  return { ...resuelta, climaMensual };
}

export type Guia = Awaited<ReturnType<typeof leerGuia>>;
export type { IconoGuia, TonoTemporada };

/**
 * Datos estructurados (JSON-LD) propios de la guía: amplía el nodo del destino
 * (mismo @id que schemaDestino en seo.ts) como TouristDestination, con sus
 * lugares como atracciones. Solo usa lo que la página muestra, como pide Google.
 */
export function datosEstructuradosGuia(guia: Guia, urlPagina: string) {
  return [
    {
      "@type": ["City", "TouristDestination"],
      "@id": idsSchema.destino,
      subjectOf: { "@id": `${urlPagina}#pagina` },
      touristType: guia.experiencias.map((experiencia) => experiencia.nombre),
      includesAttraction: guia.lugares.map((lugar) => ({
        "@type": "TouristAttraction",
        name: lugar.nombre,
        description: lugar.descripcion,
        address: lugar.ubicacion,
      })),
    },
  ];
}
