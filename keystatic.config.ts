/**
 * Configuración de Keystatic (CMS)
 * -----------------------------------------------------------------------------
 * Modo GitHub: el panel /keystatic guarda cada cambio como commit en el
 * repositorio claudiomonzoni/hotelesconencanto. No se usa el modo local.
 *
 * Contenido multilingüe: los datos que no cambian con el idioma (ubicación,
 * contacto, servicios, fotos) se capturan una sola vez; los textos se capturan
 * por idioma en los grupos "Español", "English" y "Français".
 *
 * Estructura en disco de cada hotel:
 *   src/content/hoteles/<slug>/index.yaml          datos compartidos y resúmenes
 *   src/content/hoteles/<slug>/es/descripcion.mdx  descripción larga en español
 *   src/content/hoteles/<slug>/en/descripcion.mdx  … en inglés
 *   src/content/hoteles/<slug>/fr/descripcion.mdx  … en francés
 *
 * Los datos iniciales vienen del padrón de la AMHMZ (Excel, marzo de 2026).
 *
 * Singleton "Guía Conoce Zihuatanejo" (src/content/guia/index.yaml): datos que
 * cambian con el tiempo (aerolíneas, rutas, temporadas, clima, preguntas
 * frecuentes) y los textos de cada capítulo, con cada texto en es/en/fr lado
 * a lado. La página los lee con src/datos/guia.ts.
 */
import { collection, config, fields, singleton } from "@keystatic/core";
import {
  mesesDelAnio,
  opcionesCercaniaPlaya,
  opcionesIconosGuia,
  opcionesServicios,
  opcionesTonoTemporada,
  opcionesZonas,
} from "./src/datos/catalogos";

// -----------------------------------------------------------------------------
// Ayudantes de la guía "Conoce Zihuatanejo"
// -----------------------------------------------------------------------------

/**
 * Un mismo texto en los tres idiomas, uno junto al otro en el panel.
 * Se guarda como { es, en, fr }.
 */
function textoTrilingue(etiqueta: string, opciones: { largo?: boolean; descripcion?: string; obligatorio?: boolean } = {}) {
  const { largo = false, descripcion, obligatorio = true } = opciones;
  const campo = (idioma: string) =>
    fields.text({
      label: idioma,
      multiline: largo,
      validation: obligatorio ? { length: { min: 1 } } : undefined,
    });
  return fields.object(
    { es: campo("Español"), en: campo("English"), fr: campo("Français") },
    { label: etiqueta, description: descripcion, layout: largo ? [12, 12, 12] : [4, 4, 4] },
  );
}

/** Selector del icono que acompaña a un dato, lugar o experiencia. */
function iconoGuia() {
  return fields.select({ label: "Icono", options: opcionesIconosGuia, defaultValue: "olas" });
}

/** Encabezado de un capítulo de la guía: etiqueta corta, título y párrafo de entrada. */
function encabezadoCapitulo(nombreCapitulo: string) {
  return fields.object(
    {
      etiqueta: textoTrilingue("Etiqueta", { descripcion: "Nombre corto del capítulo (también en la navegación)." }),
      titulo: textoTrilingue("Título"),
      entrada: textoTrilingue("Entrada", { largo: true }),
    },
    { label: nombreCapitulo },
  );
}

/** Temperatura máxima y lluvia de un mes. */
function climaDelMes(mes: string) {
  return fields.object(
    {
      temperaturaMaxima: fields.integer({ label: "Máx. °C", validation: { isRequired: true, min: 0, max: 50 } }),
      lluviaMm: fields.integer({ label: "Lluvia (mm)", validation: { isRequired: true, min: 0, max: 1000 } }),
    },
    { label: mes.charAt(0).toUpperCase() + mes.slice(1), layout: [6, 6] },
  );
}

/**
 * Textos de un hotel en un idioma. Se repite para es, en y fr.
 * @param nombreIdioma Nombre visible del grupo en el panel.
 */
function textosHotel(nombreIdioma: string) {
  return fields.object(
    {
      resumen: fields.text({
        label: "Resumen",
        description: "Una o dos frases para la tarjeta del hotel en listados y mapas.",
        multiline: true,
        validation: { length: { max: 180 } },
      }),
      descripcion: fields.mdx({
        label: "Descripción",
        description: "Texto largo de la ficha del hotel.",
        extension: "mdx",
      }),
    },
    { label: nombreIdioma },
  );
}

/** Número entero opcional mayor o igual a cero (cantidad de habitaciones, etc.). */
function cantidad(etiqueta: string) {
  return fields.integer({ label: etiqueta, validation: { min: 0 } });
}

export default config({
  storage: {
    kind: "github",
    repo: { owner: "claudiomonzoni", name: "hotelesconencanto" },
  },

  ui: {
    brand: { name: "Hoteles con Encanto" },
  },

  collections: {
    hoteles: collection({
      label: "Hoteles",
      slugField: "nombre",
      path: "src/content/hoteles/*/",
      format: { data: "yaml" },
      columns: ["nombre", "zona"],
      schema: {
        // ---------------------------------------------------------------------
        // Identidad
        // ---------------------------------------------------------------------
        nombre: fields.slug({
          name: { label: "Nombre del hotel", validation: { isRequired: true } },
          slug: {
            label: "Identificador en la URL",
            description: "Se usa en /hoteles/<identificador>, /en/hotels/<identificador> y /fr/hotels/<identificador>.",
          },
        }),
        destacado: fields.checkbox({
          label: "Destacar en el inicio",
          description:
            "Aparece siempre en \"Hoteles de Zihuatanejo\" de la portada (caben 4). Los lugares libres se reparten al azar en cada visita entre los demás hoteles con fotos.",
          defaultValue: false,
        }),
        categoria: fields.select({
          label: "Categoría (estrellas)",
          options: [
            { label: "1 estrella", value: "1" },
            { label: "2 estrellas", value: "2" },
            { label: "3 estrellas", value: "3" },
            { label: "4 estrellas", value: "4" },
            { label: "5 estrellas", value: "5" },
          ],
          defaultValue: "1",
        }),

        // ---------------------------------------------------------------------
        // Ubicación
        // ---------------------------------------------------------------------
        zona: fields.select({
          label: "Zona",
          options: opcionesZonas,
          defaultValue: "centro",
        }),
        cercaniaPlaya: fields.select({
          label: "Cercanía a la playa",
          options: opcionesCercaniaPlaya,
          defaultValue: "no-indicado",
        }),
        distanciaPlaya: fields.integer({
          label: "Minutos a pie de la playa",
          description: "Opcional. Déjalo vacío si el hotel está frente a la playa o no se sabe.",
          validation: { min: 0 },
        }),
        direccion: fields.text({
          label: "Dirección",
          description: "Calle, número y colonia.",
          multiline: true,
        }),
        codigoPostal: fields.text({
          label: "Código postal",
          validation: { length: { max: 5 } },
        }),
        ubicacion: fields.object(
          {
            latitud: fields.number({
              label: "Latitud",
              description: "Ej.: 17.6305. En openstreetmap.org: clic derecho sobre el hotel › Mostrar dirección.",
              step: 0.000001,
              validation: { min: -90, max: 90 },
            }),
            longitud: fields.number({
              label: "Longitud",
              description: "Ej.: -101.5465. Sin coordenadas, el hotel no aparece en los mapas.",
              step: 0.000001,
              validation: { min: -180, max: 180 },
            }),
          },
          { label: "Ubicación en el mapa", layout: [6, 6] },
        ),

        // ---------------------------------------------------------------------
        // Contacto
        // ---------------------------------------------------------------------
        contacto: fields.object(
          {
            whatsapp: fields.text({
              label: "WhatsApp",
              description: "Con lada de país, solo dígitos. Ej.: 527551234567. Es el botón principal de consulta.",
              validation: {
                length: { max: 15 },
                pattern: { regex: /^(\d{12,13})?$/, message: "Usa 12 o 13 dígitos, empezando por 52, sin espacios ni signos." },
              },
            }),
            telefonos: fields.array(fields.text({ label: "Teléfono" }), {
              label: "Teléfonos",
              itemLabel: (telefono) => telefono.value || "Teléfono",
            }),
            correo: fields.text({ label: "Correo electrónico" }),
            sitioWeb: fields.url({ label: "Sitio web" }),
            redes: fields.text({
              label: "Redes sociales",
              description: "Texto libre o enlaces a Facebook, Instagram, etc.",
              multiline: true,
            }),
          },
          { label: "Contacto" },
        ),

        // ---------------------------------------------------------------------
        // Alojamiento y servicios
        // ---------------------------------------------------------------------
        unidades: fields.object(
          {
            habitaciones: cantidad("Habitaciones"),
            suites: cantidad("Suites"),
            bungalows: cantidad("Bungalows"),
            villas: cantidad("Villas"),
          },
          { label: "Número de unidades", layout: [3, 3, 3, 3] },
        ),
        servicios: fields.multiselect({
          label: "Servicios",
          options: opcionesServicios,
        }),
        fotos: fields.array(
          fields.object({
            imagen: fields.image({
              label: "Imagen",
              directory: "src/assets/hoteles",
              publicPath: "../../../assets/hoteles/",
              validation: { isRequired: true },
            }),
            textoAlternativo: fields.text({
              label: "Texto alternativo",
              description: "Describe la foto para personas que no la ven.",
            }),
          }),
          {
            label: "Fotos",
            description: "La primera foto es la portada del hotel.",
            itemLabel: (foto) => foto.fields.textoAlternativo.value || "Foto",
          },
        ),

        // ---------------------------------------------------------------------
        // Textos por idioma
        // ---------------------------------------------------------------------
        es: textosHotel("Español (México)"),
        en: textosHotel("English (US)"),
        fr: textosHotel("Français (Canada)"),
      },
    }),

    /**
     * Ofertas de temporada (/ofertas, /en/offers, /fr/offres y carrusel del
     * inicio). Cada oferta es un archivo src/content/ofertas/<slug>.yaml y se
     * liga a uno, varios o todos los hoteles:
     *   - "Participan todos los hoteles": aplica a todos, incluidos los que se
     *     agreguen después.
     *   - Si no, se eligen hoteles de la lista. La lista sale de la colección
     *     "Hoteles": un hotel nuevo aparece solo y uno borrado deja de poder
     *     elegirse (si quedó ligado, el sitio lo ignora).
     * Las ofertas vencidas se ocultan solas al publicar de nuevo.
     */
    ofertas: collection({
      label: "Ofertas",
      slugField: "nombre",
      path: "src/content/ofertas/*",
      format: { data: "yaml" },
      columns: ["nombre", "hasta"],
      schema: {
        nombre: fields.slug({
          name: { label: "Nombre interno", description: "Solo para identificarla en el panel.", validation: { isRequired: true } },
          slug: {
            label: "Identificador en la URL",
            description: "Se usa en /ofertas/<identificador>, /en/offers/<identificador> y /fr/offres/<identificador>.",
          },
        }),
        desde: fields.date({ label: "Vigente desde", validation: { isRequired: true } }),
        hasta: fields.date({
          label: "Vigente hasta",
          description: "Al pasar esta fecha la oferta deja de mostrarse.",
          validation: { isRequired: true },
        }),
        todosLosHoteles: fields.checkbox({
          label: "Participan todos los hoteles",
          description: "Márcalo si aplica en todos los hoteles de la asociación. Así se ignora la lista de abajo.",
          defaultValue: false,
        }),
        hoteles: fields.array(
          fields.relationship({
            label: "Hotel",
            collection: "hoteles",
            validation: { isRequired: true },
          }),
          {
            label: "Hoteles que participan",
            description: "Elige uno o varios. Solo se usa si no está marcado \"Participan todos los hoteles\".",
            itemLabel: (hotel) => hotel.value ?? "Elige un hotel",
          },
        ),
        titulo: textoTrilingue("Título", { descripcion: "Corto y claro. Ej.: 3×2 en temporada baja." }),
        resumen: textoTrilingue("Resumen", {
          largo: true,
          descripcion: "Una o dos frases para la tarjeta de la oferta.",
        }),
        descripcion: textoTrilingue("Sobre la promoción", {
          largo: true,
          descripcion: "Texto de la página de la oferta. Separa párrafos con una línea en blanco.",
        }),
        condiciones: fields.array(textoTrilingue("Condición"), {
          label: "Condiciones",
          description: "Una condición por elemento. Ej.: Mínimo 3 noches.",
          itemLabel: (condicion) => condicion.fields.es.value || "Condición",
        }),
        imagenes: fields.array(
          fields.object({
            imagen: fields.image({
              label: "Imagen",
              directory: "src/assets/ofertas",
              publicPath: "../../assets/ofertas/",
              validation: { isRequired: true },
            }),
            textoAlternativo: fields.text({
              label: "Texto alternativo",
              description: "Describe la foto para personas que no la ven.",
            }),
          }),
          {
            label: "Imágenes",
            description: "La primera es la portada. Si no hay, se usa la foto de un hotel participante.",
            itemLabel: (foto) => foto.fields.textoAlternativo.value || "Imagen",
          },
        ),
      },
    }),
  },

  singletons: {
    /**
     * Guía del destino (/conoce-zihuatanejo, /en/discover-zihuatanejo,
     * /fr/decouvrir-zihuatanejo). Reúne los datos que cambian con el tiempo
     * (aerolíneas, rutas, temporadas, clima, preguntas frecuentes) para
     * poder actualizarlos sin tocar código. Se guarda en src/content/guia/index.yaml.
     */
    guia: singleton({
      label: "Guía Conoce Zihuatanejo",
      path: "src/content/guia/",
      format: { data: "yaml" },
      schema: {
        // Señal de frescura para buscadores y motores de IA: se muestra en la
        // página y se publica como dateModified. Actualízala al revisar datos.
        fechaActualizacion: fields.date({
          label: "Última revisión de la guía",
          description: "Cambia esta fecha cada vez que revises o actualices los datos (temporadas, vuelos, clima…).",
          validation: { isRequired: true },
        }),

        // ---------------------------------------------------------------------
        // Portada y datos clave
        // ---------------------------------------------------------------------
        portada: fields.object(
          {
            antetitulo: textoTrilingue("Antetítulo"),
            titulo: textoTrilingue("Título"),
            tituloDestacado: textoTrilingue("Título destacado", { descripcion: "Se muestra en color menta después del título." }),
            entrada: textoTrilingue("Entrada", { largo: true }),
          },
          { label: "Portada" },
        ),
        datosClave: fields.array(
          fields.object({
            icono: iconoGuia(),
            valor: textoTrilingue("Valor", { descripcion: "Dato corto y llamativo. Ej.: 26–32 °C" }),
            etiqueta: textoTrilingue("Etiqueta"),
          }),
          {
            label: "Datos clave",
            description: "Tarjetas bajo la portada. Se ven mejor en grupos de 4.",
            itemLabel: (dato) => `${dato.fields.valor.fields.es.value} · ${dato.fields.etiqueta.fields.es.value}`,
            validation: { length: { max: 8 } },
          },
        ),

        // ---------------------------------------------------------------------
        // 01 · Cómo llegar
        // ---------------------------------------------------------------------
        capituloLlegar: encabezadoCapitulo("01 · Cómo llegar"),
        enAvion: fields.object(
          {
            descripcion: textoTrilingue("Descripción", { largo: true }),
            aerolineas: fields.array(fields.text({ label: "Aerolínea", validation: { length: { min: 1 } } }), {
              label: "Aerolíneas",
              description: "Aerolíneas que vuelan a ZIH. Agrega, quita o reordena según la temporada.",
              itemLabel: (aerolinea) => aerolinea.value || "Aerolínea",
            }),
            nota: textoTrilingue("Nota", { largo: true, obligatorio: false }),
          },
          { label: "En avión" },
        ),
        porCarretera: fields.object(
          {
            descripcion: textoTrilingue("Descripción", { largo: true }),
            rutas: fields.array(
              fields.object({
                ciudad: fields.text({ label: "Ciudad de origen", validation: { length: { min: 1 } } }),
                tiempoEnAuto: fields.text({ label: "Tiempo en auto", description: "Ej.: 7–8 h" }),
                rutaSugerida: textoTrilingue("Ruta sugerida"),
                enAvion: textoTrilingue("En avión", { descripcion: "Ej.: Directo ≈ 1 h, Con escala, Vía CDMX." }),
              }),
              {
                label: "Rutas",
                itemLabel: (ruta) => `${ruta.fields.ciudad.value} · ${ruta.fields.tiempoEnAuto.value}`,
              },
            ),
            nota: textoTrilingue("Nota", { largo: true, obligatorio: false }),
          },
          { label: "Por carretera" },
        ),

        // ---------------------------------------------------------------------
        // Cuándo venir: temporadas y clima
        // ---------------------------------------------------------------------
        cuandoVenir: fields.object(
          {
            descripcion: textoTrilingue("Descripción", { largo: true }),
            temporadas: fields.array(
              fields.object({
                tono: fields.select({ label: "Color", options: opcionesTonoTemporada, defaultValue: "alta" }),
                nombre: textoTrilingue("Nombre"),
                meses: textoTrilingue("Meses", { descripcion: "Ej.: Dic–Abr · Semana Santa · Jul–Ago" }),
                descripcion: textoTrilingue("Descripción"),
              }),
              {
                label: "Temporadas",
                itemLabel: (temporada) =>
                  `${temporada.fields.nombre.fields.es.value} · ${temporada.fields.meses.fields.es.value}`,
              },
            ),
            clima: fields.object(
              Object.fromEntries(mesesDelAnio.map((mes) => [mes, climaDelMes(mes)])) as Record<
                (typeof mesesDelAnio)[number],
                ReturnType<typeof climaDelMes>
              >,
              {
                label: "Clima por mes",
                description: "Promedios. Los meses con 100 mm de lluvia o más se marcan como lluviosos en la gráfica.",
              },
            ),
            nota: textoTrilingue("Nota del clima", { largo: true, obligatorio: false }),
          },
          { label: "Cuándo venir" },
        ),

        // ---------------------------------------------------------------------
        // 02 · Qué comer
        // ---------------------------------------------------------------------
        capituloComer: encabezadoCapitulo("02 · Qué comer"),
        platillos: fields.array(
          fields.object({
            nombre: textoTrilingue("Platillo"),
            descripcion: textoTrilingue("Descripción", { largo: true }),
            distintivo: textoTrilingue("Distintivo", {
              obligatorio: false,
              descripcion: "Opcional. Ej.: Imperdible, Los jueves.",
            }),
          }),
          { label: "Platillos", itemLabel: (platillo) => platillo.fields.nombre.fields.es.value || "Platillo" },
        ),

        // ---------------------------------------------------------------------
        // 03 · Qué ver
        // ---------------------------------------------------------------------
        capituloVer: encabezadoCapitulo("03 · Qué ver"),
        lugares: fields.array(
          fields.object({
            icono: iconoGuia(),
            nombre: textoTrilingue("Lugar"),
            descripcion: textoTrilingue("Descripción", { largo: true }),
            ubicacion: textoTrilingue("Ubicación o distancia", { descripcion: "Ej.: En la bahía, 10 min en lancha." }),
          }),
          { label: "Lugares", itemLabel: (lugar) => lugar.fields.nombre.fields.es.value || "Lugar" },
        ),

        // ---------------------------------------------------------------------
        // 04 · Qué vivir
        // ---------------------------------------------------------------------
        capituloVivir: encabezadoCapitulo("04 · Qué vivir"),
        experiencias: fields.array(
          fields.object({
            icono: iconoGuia(),
            nombre: textoTrilingue("Experiencia"),
            descripcion: textoTrilingue("Descripción", { largo: true }),
            cuando: textoTrilingue("Cuándo", { descripcion: "Ej.: Dic–Mar, Todo el año." }),
          }),
          { label: "Experiencias", itemLabel: (experiencia) => experiencia.fields.nombre.fields.es.value || "Experiencia" },
        ),

        // ---------------------------------------------------------------------
        // Preguntas frecuentes
        // ---------------------------------------------------------------------
        preguntasFrecuentes: fields.array(
          fields.object({
            pregunta: textoTrilingue("Pregunta"),
            respuesta: textoTrilingue("Respuesta", { largo: true }),
          }),
          {
            label: "Preguntas frecuentes",
            description: "También se publican como datos estructurados (FAQPage) para buscadores.",
            itemLabel: (faq) => faq.fields.pregunta.fields.es.value || "Pregunta",
          },
        ),
      },
    }),
  },
});
