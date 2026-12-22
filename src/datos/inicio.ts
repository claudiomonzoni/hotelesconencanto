/**
 * Datos editables de la portada
 * -----------------------------------------------------------------------------
 * Lee las imágenes del hero desde el singleton `inicio` de Keystatic y las
 * relaciona con los archivos de src/assets/home para que Astro las optimice.
 */
import { createReader } from "@keystatic/core/reader";
import type { ImageMetadata } from "astro";
import configuracionKeystatic from "../../keystatic.config";

const lector = createReader(".", configuracionKeystatic);

const archivosImagenes = import.meta.glob<{ default: ImageMetadata }>("../assets/home/**/*.{jpg,jpeg,png,webp,avif}", {
  eager: true,
});
const imagenesPorArchivo = new Map(
  Object.entries(archivosImagenes).map(([ruta, modulo]) => [ruta.replace("../assets/home/", ""), modulo.default]),
);

function imagenDeRuta(ruta: string | undefined): ImageMetadata | undefined {
  const relativa = ruta?.split("assets/home/")[1];
  return relativa ? imagenesPorArchivo.get(relativa) : undefined;
}

export async function leerImagenHero() {
  const inicio = await lector.singletons.inicio.readOrThrow();
  const escritorio = imagenDeRuta(inicio.portada.escritorio);
  if (!escritorio) {
    throw new Error(`No se encontró la imagen de escritorio del hero: ${inicio.portada.escritorio}`);
  }

  const celular = imagenDeRuta(inicio.portada.celular ?? undefined);
  if (inicio.portada.celular && !celular) {
    throw new Error(`No se encontró la imagen de celular del hero: ${inicio.portada.celular}`);
  }

  return { escritorio, celular };
}
