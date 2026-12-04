/**
 * Acceso a los textos de interfaz traducidos.
 *
 * Uso en un componente:
 *   const idioma = idiomaDePagina(Astro.currentLocale);
 *   const t = traductor(idioma);
 *   t("navegacion.hoteles"); // "Hoteles" | "Hotels" | "Hôtels"
 */
import type { Idioma } from "./idiomas";
import { textosEs, type ClaveTexto, type TextosIdioma } from "./textos/es";
import { textosEn } from "./textos/en";
import { textosFr } from "./textos/fr";

const textosPorIdioma: Record<Idioma, TextosIdioma> = {
  es: textosEs,
  en: textosEn,
  fr: textosFr,
};

/** Devuelve una función que traduce claves de texto al idioma indicado. */
export function traductor(idioma: Idioma) {
  const textos = textosPorIdioma[idioma];
  return (clave: ClaveTexto): string => textos[clave] ?? textosEs[clave];
}

export type FuncionTraducir = ReturnType<typeof traductor>;
