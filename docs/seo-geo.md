# SEO y GEO de HCE 2027

Objetivo: posicionar Hoteles con Encanto en buscadores (Google, Bing) y en
agentes de IA (ChatGPT, Claude, Perplexity, Gemini, Copilot), para que citen el
sitio cuando alguien pregunte dónde hospedarse en Zihuatanejo o cómo es el
destino.

## Qué hay construido

| Pieza | Archivo | Para qué sirve |
| --- | --- | --- |
| Configuración central | `src/datos/seo.ts` | URL del sitio, secciones publicadas, datos de la organización y del destino, rastreadores de IA y nodos JSON-LD comunes. |
| `robots.txt` | `src/pages/robots.txt.ts` | Permite todo el sitio público. Invita de forma explícita a los rastreadores de IA (GPTBot, ClaudeBot, PerplexityBot, Google-Extended…). Bloquea `/keystatic` y `/api/` y anuncia el sitemap. |
| `sitemap.xml` | `src/pages/sitemap.xml.ts` | Sitemap multilingüe con `hreflang` (es-MX, en-US, fr-CA y x-default). El `lastmod` de la guía sale de Keystatic. |
| `llms.txt` | `src/pages/llms.txt.ts` | Resumen en Markdown para modelos de lenguaje, generado desde Keystatic: hoteles, datos del destino, cómo llegar, temporadas, clima, comida, lugares, experiencias y FAQ. |
| Etiquetas `<head>` | `src/layouts/LayoutBase.astro` | Título, descripción, canonical, hreflang, robots (index/noindex), Open Graph, Twitter Card con imagen JPG de 1200×630 y un grafo JSON-LD. |
| JSON-LD | `LayoutBase` + `src/datos/guia.ts` + `src/datos/hoteles.ts` | Organization, WebSite, City/TouristDestination (con atracciones), WebPage/CollectionPage (con `dateModified`), BreadcrumbList, FAQPage e ItemList de hoteles (cada uno como `Hotel` con categoría, coordenadas, foto y servicios clave). |
| Frescura | Keystatic › Guía › «Última revisión de la guía» | Alimenta `dateModified`, el `lastmod` del sitemap, llms.txt y el texto visible «Información revisada el…». |
| Redirecciones 301 | `src/datos/redirecciones.ts` | Las 153 URLs del sitio anterior apuntan a sus equivalentes nuevas. Netlify las recibe como `_redirects`, así no se pierde el posicionamiento ganado. |

## Principios

1. **Lo que dice el schema debe verse en la página.** Google penaliza los datos
   estructurados que no coinciden con el contenido visible.
2. **Hechos citables.** Las IA citan frases concretas: cifras, meses, tiempos de
   traslado, nombres. Conviene escribirlos claros y completos en Keystatic.
3. **Una sola fuente.** Todo sale de Keystatic. Si cambias un dato ahí, se
   actualizan la página, el JSON-LD, el sitemap y llms.txt en la siguiente
   compilación.
4. **No indexar lo provisional.** Las secciones fuera de `seccionesPublicadas`
   llevan `noindex, follow`.

## Al publicar una sección o página nueva

- [ ] Agregarla a `seccionesPublicadas` en `src/datos/seo.ts`. Eso la indexa y la mete al sitemap y a llms.txt.
- [ ] Pasar a `LayoutBase` `titulo` y `descripcion` propios en los tres idiomas (título de unos 60 caracteres y descripción de unos 155).
- [ ] Pasar `migas` y, si aplica, `imagen` y `altImagen` para redes sociales.
- [ ] Añadir `datosEstructurados` si la página lo amerita, por ejemplo:
  - `/hoteles`: ya publicado con `ItemList` de hoteles.
  - Fichas de hotel: `Hotel` / `LodgingBusiness` con dirección, geo, estrellas y servicios.
- [x] Fichas de hotel publicadas (`/hoteles/<slug>/` en los tres idiomas, `fichasHotelPublicadas = true`): nodo `Hotel` con dirección, teléfono, correo, fotos, geo, estrellas y todos sus servicios; el ItemList del listado enlaza a cada ficha. Las redirecciones del sitio anterior ya apuntan a ellas.
- [x] Promociones publicadas (`/promociones/`, `/en/promotions/`, `/fr/promotions/` y `/promociones/<slug>/`; antes «Ofertas», las URLs viejas redirigen aquí). Cuatro tipos: oferta de hotel, vuelos, evento o activación y promoción del destino. Listado con `ItemList`; cada página lleva un `Offer` (vigencia `validFrom`/`validThrough`; `offeredBy` apunta al nodo `Hotel` de cada ficha o, sin hoteles, a la asociación) o un `Event` si es un evento. Cada promoción se publica solo en los idiomas elegidos: el sitemap, el hreflang y el selector de idioma respetan eso. Las vigentes entran al sitemap y a llms.txt; las vencidas dejan de generarse al publicar de nuevo.
- [ ] Validar en <https://search.google.com/test/rich-results> y <https://validator.schema.org>.

## Al editar contenido

- Actualizar «Última revisión de la guía» en Keystatic cada vez que se revise la guía.
- Mantener las preguntas frecuentes en los tres idiomas: alimentan FAQPage y llms.txt.

## Pendientes antes del lanzamiento

- [ ] **Favicon** e icono cuadrado (512×512) de la marca.
- [ ] **Perfiles sociales** de la asociación (Facebook, Instagram, etc.) en `organizacion.perfiles`, que se publican como `sameAs`.
- [x] **Fichas de hotel**: publicadas; las redirecciones de las fichas antiguas ya llevan a páginas reales.
- [ ] Confirmar la equivalencia `hotel-riscal → posada-riscal` en `redirecciones.ts`.
- [ ] Dar de alta el sitio en **Google Search Console** y **Bing Webmaster Tools**, y enviar `sitemap.xml`. Bing también alimenta a Copilot y a ChatGPT Search.
- [ ] Revisar que `urlSitio` sea el dominio definitivo.
