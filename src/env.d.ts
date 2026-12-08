/// <reference types="astro/client" />

declare namespace App {
  interface Locals {
    /**
     * Idiomas en que existe la página actual. Lo fija una página que no está en
     * los tres idiomas (p. ej. una promoción solo en francés) para que el
     * selector de idioma y las etiquetas hreflang no apunten a páginas que no
     * existen. Si no se fija, la página existe en todos.
     */
    idiomasPagina?: import("./i18n/idiomas").Idioma[];
  }
}
