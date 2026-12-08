// @ts-check
/**
 * Configuración principal de Astro para Hoteles con Encanto 2027.
 *
 * - Páginas públicas estáticas; solo el panel de Keystatic corre en servidor (Netlify).
 * - Tres idiomas: español de México (principal, sin prefijo), inglés de EE. UU. (/en) y francés de Canadá (/fr).
 * - Las rutas traducidas (/hoteles, /en/hotels, /fr/hotels) se definen en src/i18n/rutas.ts.
 */
import { defineConfig, fontProviders } from "astro/config";
import netlify from "@astrojs/netlify";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import keystatic from "@keystatic/astro";
import { redireccionesSitioAnterior } from "./src/datos/redirecciones";

export default defineConfig({
  // Dominio público; se usa para URLs absolutas, hreflang y canonical.
  site: "https://hotelesconencanto.com.mx",

  // Netlify sirve las funciones que necesita Keystatic en modo GitHub.
  // En desarrollo no emulamos Edge Functions: el proyecto no las usa y el
  // emulador necesita Deno instalado (si no, `astro dev` muestra un error).
  adapter: netlify({
    devFeatures: { edgeFunctions: false, images: true, environmentVariables: false },
  }),

  // Redirecciones 301 de las URLs del sitio anterior (conservan el
  // posicionamiento ganado). Netlify las recibe en su archivo _redirects.
  redirects: redireccionesSitioAnterior(),

  // Imágenes remotas que Astro puede optimizar: las del calendario oficial de
  // eventos de Ixtapa Zihuatanejo (CDN de Elfsight).
  image: { domains: ["files.elfsightcdn.com"] },

  // Precarga de páginas: al pasar el cursor (o tocar) un enlace interno, la
  // página siguiente se descarga antes del clic. En Chrome y Edge, además, se
  // prepara completa con Speculation Rules (ver LayoutBase.astro).
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },

  // React solo lo usa el panel de Keystatic.
  integrations: [react(), mdx(), keystatic()],

  /**
   * Fuentes con la API nativa de Astro. Astro genera los @font-face, sirve los
   * archivos desde el propio sitio, crea fuentes de respaldo ajustadas para
   * evitar saltos de diseño y expone cada familia como variable CSS.
   * Se insertan en el <head> con el componente <Font /> (ver LayoutBase.astro).
   */
  fonts: [
    {
      // Títulos y encabezados. Fuente con licencia, archivos en src/assets/fuentes.
      provider: fontProviders.local(),
      name: "Hurme Geometric Sans 4",
      cssVariable: "--fuente-titulos",
      fallbacks: ["Trebuchet MS", "sans-serif"],
      options: {
        variants: [
          { src: ["./src/assets/fuentes/HurmeGeometricSans4-Regular.ttf"], weight: 400, style: "normal" },
          { src: ["./src/assets/fuentes/HurmeGeometricSans4-SemiBold.ttf"], weight: 600, style: "normal" },
          { src: ["./src/assets/fuentes/HurmeGeometricSans4-Bold.ttf"], weight: 700, style: "normal" },
          { src: ["./src/assets/fuentes/HurmeGeometricSans4-Black.ttf"], weight: 900, style: "normal" },
        ],
      },
    },
    {
      // Texto corrido. Astro la descarga de Google Fonts al compilar y la sirve desde el sitio.
      provider: fontProviders.google(),
      name: "ABeeZee",
      cssVariable: "--fuente-texto",
      weights: [400],
      styles: ["normal", "italic"],
      subsets: ["latin"],
      fallbacks: ["system-ui", "sans-serif"],
    },
  ],

  i18n: {
    defaultLocale: "es",
    locales: [
      { path: "es", codes: ["es-MX", "es"] },
      { path: "en", codes: ["en-US", "en"] },
      { path: "fr", codes: ["fr-CA", "fr"] },
    ],
    routing: {
      // El español es el idioma principal y no lleva prefijo en la URL.
      prefixDefaultLocale: false,
    },
  },

  vite: {
    // Leaflet se importa de forma diferida (solo cuando el mapa se ve); se
    // preempaqueta para que el servidor de desarrollo no lo invalide al vuelo.
    optimizeDeps: {
      include: ["leaflet"],
    },
    css: {
      preprocessorOptions: {
        scss: {
          // Hace disponibles en cada componente las variables, funciones y mixins de diseño.
          additionalData: `@use "/src/estilos/herramientas" as *;\n`,
        },
      },
    },
  },
});
