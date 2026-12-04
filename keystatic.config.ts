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
 */
import { collection, config, fields } from "@keystatic/core";

/**
 * Servicios que puede ofrecer un hotel (columnas "SERVICIOS" del padrón).
 * El valor es la clave interna; las traducciones para el sitio viven en
 * src/i18n/textos.
 */
export const opcionesServicios = [
  { label: "Aire acondicionado", value: "aire-acondicionado" },
  { label: "Ventilador", value: "ventilador" },
  { label: "TV en la habitación", value: "tv-habitacion" },
  { label: "TV por cable", value: "tv-cable" },
  { label: "TV en el lobby", value: "tv-lobby" },
  { label: "Teléfono en la habitación", value: "telefono-habitacion" },
  { label: "Teléfono en el lobby", value: "telefono-lobby" },
  { label: "Caja de seguridad en la habitación", value: "caja-seguridad-habitacion" },
  { label: "Caja de seguridad en recepción", value: "caja-seguridad-recepcion" },
  { label: "Cocineta", value: "cocineta" },
  { label: "Minibar / frigobar", value: "frigobar" },
  { label: "Jacuzzi", value: "jacuzzi" },
  { label: "Agua caliente", value: "agua-caliente" },
  { label: "Wi-Fi en habitaciones", value: "wifi-habitaciones" },
  { label: "Wi-Fi en áreas comunes", value: "wifi-areas-comunes" },
  { label: "Restaurante", value: "restaurante" },
  { label: "Snack bar", value: "snack-bar" },
  { label: "Bar", value: "bar" },
  { label: "Servicio a cuartos", value: "servicio-cuartos" },
  { label: "Alberca", value: "alberca" },
  { label: "Estacionamiento", value: "estacionamiento" },
  { label: "Renta o préstamo de computadora", value: "computadora" },
  { label: "Admite mascotas", value: "admite-mascotas" },
  { label: "Agencia de viajes / tours", value: "tours" },
  { label: "Lavandería", value: "lavanderia" },
  { label: "Servicio médico", value: "servicio-medico" },
  { label: "Boutiques", value: "boutiques" },
] as const;

/** Zonas de Zihuatanejo para filtrar hoteles. */
export const opcionesZonas = [
  { label: "Centro", value: "centro" },
  { label: "Playa La Madera", value: "playa-la-madera" },
  { label: "Playa La Ropa", value: "playa-la-ropa" },
  { label: "Playa Las Gatas", value: "playa-las-gatas" },
  { label: "Otras zonas", value: "otras-zonas" },
] as const;

/** Qué tan cerca está el hotel de la playa (columnas "UBICACIÓN" del padrón). */
export const opcionesCercaniaPlaya = [
  { label: "Frente a la playa", value: "frente" },
  { label: "Cerca de la playa", value: "cerca" },
  { label: "No indicado", value: "no-indicado" },
] as const;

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
