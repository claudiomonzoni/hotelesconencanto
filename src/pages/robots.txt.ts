/**
 * /robots.txt
 * -----------------------------------------------------------------------------
 * Permite el rastreo de todo el sitio público a buscadores y a rastreadores de
 * IA (GEO), bloquea el panel de Keystatic y anuncia el sitemap y llms.txt.
 * Los datos salen de src/datos/seo.ts.
 */
import type { APIRoute } from "astro";
import { rastreadoresIA, rutasPrivadas, urlSitio } from "../datos/seo";

export const GET: APIRoute = () => {
  const bloqueos = rutasPrivadas.map((ruta) => `Disallow: ${ruta}`).join("\n");

  const texto = [
    "# Hoteles con Encanto · hoteles de la asociación de Zihuatanejo, México",
    "# Resumen para modelos de lenguaje: " + `${urlSitio}/llms.txt`,
    "",
    "User-agent: *",
    "Allow: /",
    bloqueos,
    "",
    "# Rastreadores de IA: bienvenidos (mismas reglas que el resto).",
    ...rastreadoresIA.map((rastreador) => `User-agent: ${rastreador}`),
    "Allow: /",
    bloqueos,
    "",
    `Sitemap: ${urlSitio}/sitemap.xml`,
    "",
  ].join("\n");

  return new Response(texto, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
