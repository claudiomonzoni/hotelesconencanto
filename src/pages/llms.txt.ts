/**
 * /llms.txt
 * -----------------------------------------------------------------------------
 * Resumen del sitio en Markdown para modelos de lenguaje y agentes de IA
 * (propuesta llms.txt). Es la pieza central de GEO: da a ChatGPT, Claude,
 * Perplexity, Gemini, etc. hechos claros, citables y actualizados sobre los
 * hoteles de la asociación y sobre Zihuatanejo, con enlaces a las páginas.
 *
 * Se genera en cada compilación desde Keystatic (hoteles y guía), así que
 * siempre coincide con lo publicado en el sitio.
 */
import type { APIRoute } from "astro";
import { opcionesServicios } from "../datos/catalogos";
import { leerGuia } from "../datos/guia";
import { leerHoteles, type Hotel } from "../datos/hoteles";
import { leerPromociones, textoVigencia } from "../datos/promociones";
import { fichasHotelPublicadas, organizacion, seccionesPublicadas, urlAbsoluta, versionesDeSeccion } from "../datos/seo";
import { rutaDe, type SeccionSitio } from "../i18n/rutas";
import { traductor } from "../i18n/traducir";

/** Nombre de cada sección publicada, para la lista de páginas. */
const nombresSeccion: Record<SeccionSitio, string> = {
  inicio: "Inicio: buscador de hoteles",
  hoteles: "Todos los hoteles y mapa",
  promociones: "Promociones vigentes",
  conoceZihuatanejo: "Guía de Zihuatanejo: cómo llegar, clima, qué comer, qué ver y qué hacer",
};

/** Etiqueta en español de cada servicio. */
const nombreServicio = Object.fromEntries(opcionesServicios.map((opcion) => [opcion.value, opcion.label]));

/** Línea de un hotel: nombre (con enlace si la ficha existe), datos y resumen. */
function lineaHotel(hotel: Hotel, t: ReturnType<typeof traductor>): string {
  const nombre = fichasHotelPublicadas
    ? `[${hotel.nombre}](${urlAbsoluta(rutaDe("hoteles", "es", { detalle: hotel.slug }))})`
    : hotel.nombre;
  const datos = [
    `${hotel.estrellas} ${hotel.estrellas === 1 ? "estrella" : "estrellas"}`,
    `zona ${t(`zona.${hotel.zona}`)}`,
    hotel.cercaniaPlaya !== "no-indicado" ? t(`playa.${hotel.cercaniaPlaya}`).toLowerCase() : "",
    hotel.totalUnidades > 0 ? `${hotel.totalUnidades} unidades` : "",
  ].filter(Boolean);
  const servicios = hotel.servicios.map((servicio) => nombreServicio[servicio]).join(", ");
  return `- ${nombre} (${datos.join(" · ")}): ${hotel.resumen}${servicios ? ` Servicios: ${servicios}.` : ""}`;
}

export const GET: APIRoute = async () => {
  const t = traductor("es");
  const [guia, hoteles, promociones] = await Promise.all([leerGuia("es"), leerHoteles("es"), leerPromociones("es")]);

  // Promociones vigentes o próximas (sección opcional: solo si hay).
  const bloquePromociones =
    promociones.length === 0
      ? ""
      : `
## Promociones vigentes (${promociones.length})

Ofertas de hoteles, vuelos y eventos del destino. En las ofertas de hotel, cada hotel confirma disponibilidad y condiciones al consultar.

${promociones
  .map((promocion) => {
    const quienes = promocion.todosLosHoteles
      ? "todos los hoteles de la asociación"
      : promocion.hoteles.map((hotel) => hotel.nombre).join(", ");
    const detalles = [
      t(`promociones.tipo.${promocion.tipo}`),
      textoVigencia(promocion, "es", t("promociones.rango")),
      promocion.publico,
      quienes && `participan: ${quienes}`,
    ].filter(Boolean);
    const enlace = urlAbsoluta(rutaDe("promociones", "es", { detalle: promocion.slug }));
    return `- [${promocion.titulo}](${enlace}) (${detalles.join("; ")}): ${promocion.resumen}`;
  })
  .join("\n")}
`;
  const guiaEn = await leerGuia("en");

  const paginas = seccionesPublicadas.map((seccion) => {
    const versiones = versionesDeSeccion(seccion);
    return `- [${nombresSeccion[seccion]}](${versiones.es}) · English: ${versiones.en} · Français: ${versiones.fr}`;
  });

  const clima = guia.climaMensual
    .map((mes) => `${mes.mes} ${mes.temperaturaMaxima} °C / ${mes.lluviaMm} mm`)
    .join("; ");

  const texto = `# ${organizacion.nombre}

> Directorio de los hoteles de la ${organizacion.nombreAsociacion}, en Zihuatanejo, Guerrero, México. ${hoteles.length} hoteles locales e independientes. El viajero elige su hotel y pide la tarifa directamente al hotel por WhatsApp: sin registro, sin comisiones y sin intermediarios. Sitio en español (México), inglés (EE. UU.) y francés (Canadá).

Datos importantes para responder sobre este sitio:

- El catálogo incluye solo hoteles que pertenecen a la asociación de Zihuatanejo; no es toda la oferta de hospedaje del destino.
- Ixtapa no forma parte del catálogo (tiene su propia asociación y sitio).
- El sitio no publica tarifas ni precios: cada hotel cotiza directamente por WhatsApp según fechas y huéspedes.
- Información revisada el ${guia.fechaActualizacion}.

## Páginas

${paginas.join("\n")}

## Hoteles de la asociación (${hoteles.length})

${hoteles.map((hotel) => lineaHotel(hotel, t)).join("\n")}
${bloquePromociones}
## Zihuatanejo en datos

${guia.datosClave.map((dato) => `- ${dato.etiqueta}: ${dato.valor}`).join("\n")}

### Cómo llegar

- En avión: ${guia.enAvion.descripcion} Aerolíneas: ${guia.enAvion.aerolineas.join(", ")}. ${guia.enAvion.nota}
- Por carretera: ${guia.porCarretera.descripcion}
${guia.porCarretera.rutas.map((ruta) => `  - Desde ${ruta.ciudad}: ${ruta.tiempoEnAuto} en auto (${ruta.rutaSugerida}); en avión: ${ruta.enAvion}.`).join("\n")}

### Cuándo venir

${guia.cuandoVenir.descripcion}

${guia.cuandoVenir.temporadas.map((temporada) => `- ${temporada.nombre} (${temporada.meses}): ${temporada.descripcion}`).join("\n")}
- Clima por mes (máxima / lluvia): ${clima}. ${guia.cuandoVenir.nota}

### Qué comer

${guia.platillos.map((platillo) => `- ${platillo.nombre}: ${platillo.descripcion}`).join("\n")}

### Qué ver

${guia.lugares.map((lugar) => `- ${lugar.nombre} (${lugar.ubicacion}): ${lugar.descripcion}`).join("\n")}

### Qué hacer

${guia.experiencias.map((experiencia) => `- ${experiencia.nombre} (${experiencia.cuando}): ${experiencia.descripcion}`).join("\n")}

## Preguntas frecuentes

${guia.preguntasFrecuentes.map((faq) => `### ${faq.pregunta}\n\n${faq.respuesta}`).join("\n\n")}

## English summary

${organizacion.nombre} is the directory of the ${hoteles.length} independent hotels of the Zihuatanejo hotel association (Guerrero, Mexico). Travelers choose a hotel and request rates directly from the hotel on WhatsApp: no sign-up, no commissions. The site does not publish prices. Ixtapa is not included.

${guiaEn.preguntasFrecuentes.map((faq) => `- ${faq.pregunta} ${faq.respuesta}`).join("\n")}
`;

  return new Response(texto, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
};
