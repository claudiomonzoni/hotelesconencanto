/**
 * Catálogos compartidos entre el CMS y el sitio.
 *
 * Keystatic (keystatic.config.ts) los usa para las opciones del panel y el
 * sitio para filtros, etiquetas y validaciones. Las etiquetas aquí están en
 * español para el panel; los textos públicos traducidos viven en src/i18n/textos
 * con las claves "zona.<valor>", "playa.<valor>" y "servicio.<valor>".
 */

/**
 * Tipos de promoción. Los textos públicos traducidos viven en src/i18n/textos
 * con las claves "promociones.tipo.<valor>".
 */
export const opcionesTipoPromocion = [
  { label: "Oferta de hotel", value: "hotel" },
  { label: "Vuelos y conectividad", value: "vuelos" },
  { label: "Evento o activación", value: "evento" },
  { label: "Promoción del destino", value: "destino" },
] as const;

export type TipoPromocion = (typeof opcionesTipoPromocion)[number]["value"];

/** Zonas de Zihuatanejo para agrupar y filtrar hoteles. */
export const opcionesZonas = [
  { label: "Centro", value: "centro" },
  { label: "Playa La Madera", value: "playa-la-madera" },
  { label: "Playa La Ropa", value: "playa-la-ropa" },
  { label: "Playa Las Gatas", value: "playa-las-gatas" },
  { label: "Otras zonas", value: "otras-zonas" },
] as const;

export type Zona = (typeof opcionesZonas)[number]["value"];

/** Qué tan cerca está el hotel de la playa (columnas "UBICACIÓN" del padrón). */
export const opcionesCercaniaPlaya = [
  { label: "Frente a la playa", value: "frente" },
  { label: "Cerca de la playa", value: "cerca" },
  { label: "No indicado", value: "no-indicado" },
] as const;

export type CercaniaPlaya = (typeof opcionesCercaniaPlaya)[number]["value"];

/** Servicios que puede ofrecer un hotel (columnas "SERVICIOS" del padrón de la AMHMZ). */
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
  { label: "Amenidades de baño (shampoo, jabones)", value: "amenidades" },
  { label: "Botellas de agua de cortesía", value: "agua-cortesia" },
  { label: "Cocineta comunitaria", value: "cocineta-comunitaria" },
  { label: "Refrigeración de medicinas", value: "refrigeracion-medicinas" },
  { label: "Elevador", value: "elevador" },
] as const;

export type Servicio = (typeof opcionesServicios)[number]["value"];

/**
 * Servicios que se ofrecen como filtro en el buscador ("No puede faltar").
 * Son los que más pesan al elegir hotel; el resto se muestra en la ficha.
 */
export const serviciosFiltrables = [
  "alberca",
  "aire-acondicionado",
  "cocineta",
  "estacionamiento",
  "admite-mascotas",
  "restaurante",
] as const satisfies readonly Servicio[];

export type ServicioFiltrable = (typeof serviciosFiltrables)[number];

// -----------------------------------------------------------------------------
// Guía "Conoce Zihuatanejo"
// -----------------------------------------------------------------------------

/**
 * Iconos que el equipo puede elegir en la guía (datos clave, lugares y
 * experiencias). Cada valor debe existir en src/components/ui/Icono.astro.
 */
export const opcionesIconosGuia = [
  { label: "Sol", value: "sol" },
  { label: "Avión", value: "avion" },
  { label: "Auto", value: "auto" },
  { label: "Ubicación", value: "ubicacion" },
  { label: "Ballena", value: "ballena" },
  { label: "Olas / playa", value: "olas" },
  { label: "Pirámide / arqueología", value: "piramide" },
  { label: "Brújula / museo / naturaleza", value: "brujula" },
  { label: "Pez / pesca", value: "pez" },
  { label: "Calendario", value: "calendario" },
] as const;

export type IconoGuia = (typeof opcionesIconosGuia)[number]["value"];

/** Tono de color de cada temporada en la guía. */
export const opcionesTonoTemporada = [
  { label: "Naranja (temporada alta)", value: "alta" },
  { label: "Menta (temporada baja)", value: "baja" },
] as const;

export type TonoTemporada = (typeof opcionesTonoTemporada)[number]["value"];

/** Meses del año, en orden, como claves del clima mensual. */
export const mesesDelAnio = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
] as const;

export type Mes = (typeof mesesDelAnio)[number];

// -----------------------------------------------------------------------------
// Iconos y orden de los servicios (tarjetas y ficha de hotel)
// -----------------------------------------------------------------------------

/**
 * Icono de cada servicio (nombre de un icono de src/components/ui/Icono.astro).
 * Los que no tienen un dibujo propio usan una palomita.
 */
export const iconoServicio: Record<Servicio, string> = {
  "aire-acondicionado": "servicio-aire",
  ventilador: "servicio-ventilador",
  "tv-habitacion": "servicio-tv",
  "tv-cable": "servicio-tv",
  "tv-lobby": "servicio-tv",
  "telefono-habitacion": "telefono",
  "telefono-lobby": "telefono",
  "caja-seguridad-habitacion": "servicio-caja-fuerte",
  "caja-seguridad-recepcion": "servicio-caja-fuerte",
  cocineta: "servicio-cocineta",
  frigobar: "servicio-frigobar",
  jacuzzi: "servicio-jacuzzi",
  "agua-caliente": "servicio-agua",
  "wifi-habitaciones": "servicio-wifi",
  "wifi-areas-comunes": "servicio-wifi",
  restaurante: "servicio-restaurante",
  "snack-bar": "servicio-restaurante",
  bar: "servicio-bar",
  "servicio-cuartos": "servicio-restaurante",
  alberca: "servicio-alberca",
  estacionamiento: "servicio-estacionamiento",
  computadora: "servicio-general",
  "admite-mascotas": "servicio-mascotas",
  tours: "brujula",
  lavanderia: "servicio-general",
  "servicio-medico": "servicio-general",
  boutiques: "servicio-general",
  amenidades: "servicio-general",
  "agua-cortesia": "servicio-agua",
  "cocineta-comunitaria": "servicio-cocineta",
  "refrigeracion-medicinas": "servicio-frigobar",
  elevador: "servicio-general",
};

/**
 * Orden en que se muestran los servicios: primero los que más pesan al elegir
 * hotel. Las tarjetas muestran los tres primeros que tenga cada hotel.
 */
export const ordenServicios: Servicio[] = [
  "aire-acondicionado",
  "alberca",
  "wifi-habitaciones",
  "cocineta",
  "estacionamiento",
  "restaurante",
  "admite-mascotas",
  "wifi-areas-comunes",
  "jacuzzi",
  "bar",
  "snack-bar",
  "servicio-cuartos",
  "frigobar",
  "amenidades",
  "agua-cortesia",
  "cocineta-comunitaria",
  "tv-habitacion",
  "tv-cable",
  "caja-seguridad-habitacion",
  "agua-caliente",
  "ventilador",
  "telefono-habitacion",
  "caja-seguridad-recepcion",
  "tv-lobby",
  "telefono-lobby",
  "tours",
  "lavanderia",
  "elevador",
  "computadora",
  "servicio-medico",
  "refrigeracion-medicinas",
  "boutiques",
];
