/**
 * Configuración de Keystatic (CMS)
 * -----------------------------------------------------------------------------
 * Modo GitHub: el panel /keystatic guarda cada cambio como commit en el
 * repositorio claudiomonzoni/hotelesconencanto. No se usa el modo local.
 *
 * Contenido multilingüe: los datos que no cambian con el idioma (ubicación,
 * servicios, fotos, WhatsApp) se capturan una sola vez; los textos se capturan
 * por idioma en los grupos "Español", "English" y "Français".
 *
 * Estructura en disco de cada hotel:
 *   src/content/hoteles/<slug>/index.yaml          datos compartidos y resúmenes
 *   src/content/hoteles/<slug>/es/descripcion.mdx  descripción larga en español
 *   src/content/hoteles/<slug>/en/descripcion.mdx  … en inglés
 *   src/content/hoteles/<slug>/fr/descripcion.mdx  … en francés
 */
import { collection, config, fields } from "@keystatic/core";

/** Servicios que puede marcar cada hotel. El valor es la clave interna. */
const opcionesServicios = [
  { label: "Alberca", value: "alberca" },
  { label: "Aire acondicionado", value: "aire-acondicionado" },
  { label: "Estacionamiento", value: "estacionamiento" },
  { label: "Wi-Fi", value: "wifi" },
  { label: "Desayuno incluido", value: "desayuno-incluido" },
  { label: "Admite mascotas", value: "admite-mascotas" },
  { label: "Frente a la playa", value: "frente-a-la-playa" },
  { label: "Restaurante", value: "restaurante" },
];

/** Zonas de Zihuatanejo para filtrar hoteles. */
const opcionesZonas = [
  { label: "Playa La Ropa", value: "playa-la-ropa" },
  { label: "Playa La Madera", value: "playa-la-madera" },
  { label: "Playa Principal / Centro", value: "centro" },
  { label: "Playa Las Gatas", value: "playa-las-gatas" },
];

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
        // Datos compartidos por todos los idiomas
        // ---------------------------------------------------------------------
        nombre: fields.slug({
          name: { label: "Nombre del hotel", validation: { isRequired: true } },
          slug: {
            label: "Identificador en la URL",
            description: "Se usa en /hoteles/<identificador>, /en/hotels/<identificador> y /fr/hotels/<identificador>.",
          },
        }),
        zona: fields.select({
          label: "Zona",
          options: opcionesZonas,
          defaultValue: "playa-la-ropa",
        }),
        distanciaPlaya: fields.integer({
          label: "Minutos a pie de la playa",
          description: "Déjalo vacío si el hotel está frente a la playa.",
        }),
        ubicacion: fields.object(
          {
            latitud: fields.number({
              label: "Latitud",
              description: "Ej.: 17.6305. Cópiala de openstreetmap.org (clic derecho › Mostrar dirección).",
              step: 0.000001,
              validation: { isRequired: true, min: -90, max: 90 },
            }),
            longitud: fields.number({
              label: "Longitud",
              description: "Ej.: -101.5465",
              step: 0.000001,
              validation: { isRequired: true, min: -180, max: 180 },
            }),
          },
          { label: "Ubicación en el mapa", layout: [6, 6] },
        ),
        whatsapp: fields.text({
          label: "WhatsApp",
          description: "Número con lada internacional, solo dígitos. Ej.: 527551234567",
          validation: { length: { max: 15 }, pattern: { regex: /^\d*$/, message: "Solo dígitos, sin espacios ni signos." } },
        }),
        servicios: fields.multiselect({
          label: "Servicios",
          options: opcionesServicios,
        }),
        fotos: fields.array(
          fields.object({
            imagen: fields.image({
              label: "Imagen",
              directory: "src/assets/imagenes/hoteles",
              publicPath: "../../../assets/imagenes/hoteles/",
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
  },
});
