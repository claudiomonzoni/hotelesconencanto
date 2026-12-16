/**
 * Eventos del destino
 * -----------------------------------------------------------------------------
 * Se toman del calendario oficial de Ixtapa Zihuatanejo
 * (https://www.ixtapazihuatanejo.travel/calendar). Esa página muestra un
 * widget de Elfsight; aquí se leen sus datos en compilación (un widget por
 * idioma), así que el sitio se actualiza solo en cada publicación sin capturar
 * nada a mano.
 *
 * Se entregan los próximos eventos (los que no han terminado), del más cercano
 * al más lejano. Si el calendario francés no tiene próximos, se usa el
 * inglés. Si el servicio no responde, la sección muestra su aviso de "sin
 * eventos" y la compilación sigue.
 */
import type { Idioma } from "../i18n/idiomas";

/** Calendario oficial por idioma: página pública e id del widget de Elfsight. */
export const calendariosOficiales: Record<Idioma, { pagina: string; widget: string }> = {
  es: { pagina: "https://www.ixtapazihuatanejo.travel/calendar", widget: "1a0e01ab-f159-4ae9-92a0-5269f733bb23" },
  en: { pagina: "https://www.ixtapazihuatanejo.travel/eng/calendar", widget: "761172d1-5a29-413d-9f39-bc42af215a62" },
  fr: { pagina: "https://www.ixtapazihuatanejo.travel/fr/calendar", widget: "449bdbca-1095-457b-b510-dfc8767b5093" },
};

export interface EventoDestino {
  id: string;
  /** Fecha de inicio (AAAA-MM-DD). */
  fecha: string;
  /** Fecha de término (AAAA-MM-DD) o null si es de un día. */
  fechaFin: string | null;
  titulo: string;
  /** Primeras frases de la descripción, en texto plano. */
  descripcion: string;
  /** "" si el calendario no indica lugar. */
  lugar: string;
  /** URL de la imagen en el CDN de Elfsight, o null. */
  imagen: string | null;
}

/** Forma (parcial) de un evento en los datos del widget. */
interface EventoElfsight {
  id: string;
  name: string;
  start: { date: string };
  end?: { date?: string } | null;
  description?: string;
  location?: string[];
  images?: { url: string }[];
  coverImage?: { url: string } | null;
}

interface AjustesElfsight {
  events: EventoElfsight[];
  locations?: { id: string; name: string }[];
}

/** Hoy en Zihuatanejo (AAAA-MM-DD), para no depender de la zona del servidor. */
function hoyEnZihuatanejo(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City" }).format(new Date());
}

/** Convierte el HTML de la descripción en texto y lo recorta a ~`maximo` caracteres. */
function resumenDe(html = "", maximo = 140): string {
  const texto = html
    .replace(/<br\s*\/?>|<\/(div|p|li)>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
  if (texto.length <= maximo) return texto;
  const corte = texto.slice(0, maximo);
  return `${corte.slice(0, corte.lastIndexOf(" ")).replace(/[,.;:]$/, "")}…`;
}

/** Descarga los ajustes del widget (una vez por compilación y por idioma). */
const cache = new Map<Idioma, Promise<AjustesElfsight | null>>();
function ajustesDe(idioma: Idioma): Promise<AjustesElfsight | null> {
  if (!cache.has(idioma)) {
    const { widget, pagina } = calendariosOficiales[idioma];
    cache.set(
      idioma,
      fetch(`https://core.service.elfsight.com/p/boot/?w=${widget}`, {
        headers: { Referer: pagina },
        signal: AbortSignal.timeout(15000),
      })
        .then((respuesta) => (respuesta.ok ? respuesta.json() : Promise.reject(new Error(`HTTP ${respuesta.status}`))))
        .then((datos) => {
          const ajustes = (Object.values(datos?.data?.widgets ?? {})[0] as { data?: { settings?: AjustesElfsight } })?.data
            ?.settings;
          return ajustes?.events ? ajustes : null;
        })
        .catch((error) => {
          console.warn(`[eventos] No se pudo leer el calendario oficial (${idioma}): ${error}`);
          return null;
        }),
    );
  }
  return cache.get(idioma)!;
}

/** Próximos eventos de un calendario, ya convertidos. */
async function proximosDe(idioma: Idioma, limite: number): Promise<EventoDestino[]> {
  const ajustes = await ajustesDe(idioma);
  if (!ajustes) return [];
  const hoy = hoyEnZihuatanejo();
  const lugares = new Map((ajustes.locations ?? []).map((lugar) => [lugar.id, lugar.name]));

  return ajustes.events
    .map((evento) => {
      const fechaFin = evento.end?.date && evento.end.date !== evento.start.date ? evento.end.date : null;
      return {
        id: evento.id,
        fecha: evento.start.date,
        fechaFin,
        titulo: evento.name.trim(),
        descripcion: resumenDe(evento.description),
        lugar: (evento.location ?? []).map((id) => lugares.get(id)).filter(Boolean).join(" · "),
        imagen: evento.coverImage?.url ?? evento.images?.[0]?.url ?? null,
      };
    })
    .filter((evento) => evento.fecha && (evento.fechaFin ?? evento.fecha) >= hoy)
    .sort((a, b) => a.fecha.localeCompare(b.fecha) || a.titulo.localeCompare(b.titulo))
    .slice(0, limite);
}

/** Próximos eventos en el idioma pedido (hasta `limite`, 5 por omisión). */
export async function leerEventos(idioma: Idioma, limite = 5): Promise<EventoDestino[]> {
  const eventos = await proximosDe(idioma, limite);
  // El calendario francés se actualiza menos: si no tiene próximos, el inglés.
  if (eventos.length === 0 && idioma === "fr") return proximosDe("en", limite);
  return eventos;
}
