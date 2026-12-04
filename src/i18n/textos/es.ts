/**
 * Textos de interfaz en español de México (idioma principal).
 *
 * Este objeto define las claves de todos los idiomas: en.ts y fr.ts deben tener
 * exactamente las mismas claves (TypeScript lo comprueba).
 * Solo contiene textos fijos de la interfaz; el contenido editable (hoteles,
 * ofertas, guía) vive en Keystatic.
 */
export const textosEs = {
  // Sitio
  "sitio.nombre": "Hoteles con Encanto",
  "sitio.descripcion":
    "Hoteles locales de la asociación de Zihuatanejo. Elige el tuyo y pide tu tarifa directo al hotel por WhatsApp.",

  // Accesibilidad
  "accesibilidad.saltarAlContenido": "Saltar al contenido",
  "accesibilidad.inicio": "Hoteles con Encanto, ir al inicio",

  // Navegación
  "navegacion.principal": "Principal",
  "navegacion.inicio": "Inicio",
  "navegacion.hoteles": "Hoteles",
  "navegacion.conoceZihuatanejo": "Conoce Zihuatanejo",
  "navegacion.ofertas": "Ofertas",
  "navegacion.eventos": "Eventos",
  "navegacion.encuentraHospedaje": "Encuentra tu hospedaje",
  "navegacion.abrirMenu": "Abrir menú",
  "navegacion.cerrarMenu": "Cerrar menú",
  "navegacion.idioma": "Idioma",

  // Pie de página
  "pie.descripcion":
    "Hoteles integrantes de la asociación de hoteles y moteles de Zihuatanejo. Elige tu hospedaje y consulta directamente con el hotel.",
  "pie.explora": "Explora",
  "pie.ayuda": "Ayuda",
  "pie.comoFunciona": "Cómo funciona la consulta",
  "pie.preguntasFrecuentes": "Preguntas frecuentes",
  "pie.contacto": "Contacto de la asociación",
  "pie.zihuatanejoHoy": "Zihuatanejo hoy",
  "pie.clima": "Clima en vivo: próximamente.",
  "pie.derechos": "© 2027 Hoteles con Encanto",
  "pie.privacidad": "Aviso de privacidad",
  "pie.terminos": "Términos de uso",
  "pie.logoAsociacion": "AMHMZ · Asociación Mexicana de Hoteles y Moteles de Zihuatanejo",

  // Páginas provisionales
  "provisional.enConstruccion": "Esta sección está en construcción.",
  "provisional.volverInicio": "Volver al inicio",

  // Inicio
  "inicio.tituloDestacado": "Encuentra",
  "inicio.tituloResto": "tu hotel en Zihuatanejo",
  "inicio.entrada":
    "Hoteles locales de la asociación. Elige el tuyo y pide tu tarifa directo al hotel por WhatsApp.",
  "inicio.altPortada": "Vista aérea de la bahía de Zihuatanejo al atardecer",
  // SEO del inicio. {cantidad} se sustituye por el número de hoteles.
  "inicio.tituloSeo": "Hoteles en Zihuatanejo con tarifa directa",
  "inicio.descripcionSeo":
    "Elige entre {cantidad} hoteles locales de la asociación de Zihuatanejo, Guerrero. Sin registro ni comisiones: pide tu tarifa directo al hotel por WhatsApp.",

  // Garantías y aliados
  "garantias.titulo": "Por qué consultar aquí",
  "garantias.sinRegistro": "Sin registro",
  "garantias.sinComisiones": "Sin comisiones",
  "garantias.tarifaDirecta": "Tarifa directa del hotel",
  "aliados.titulo": "Aliados",

  // Buscador de hoteles
  "buscador.etiqueta": "Buscar hoteles",
  "buscador.zona": "Zona",
  "buscador.cualquierZona": "Cualquier zona",
  "buscador.playa": "Playa",
  "buscador.playaIndistinta": "Me da igual",
  "buscador.noPuedeFaltar": "No puede faltar",
  "buscador.nadaEnEspecial": "Nada en especial",
  "buscador.verHoteles": "Ver hoteles",

  // Zonas (claves de opcionesZonas en keystatic.config.ts)
  "zona.centro": "Centro",
  "zona.playa-la-madera": "Playa La Madera",
  "zona.playa-la-ropa": "Playa La Ropa",
  "zona.playa-las-gatas": "Playa Las Gatas",
  "zona.otras-zonas": "Otras zonas",

  // Cercanía a la playa
  "playa.frente": "Frente a la playa",
  "playa.cerca": "Cerca de la playa",

  // Servicios que se pueden filtrar en el buscador
  "servicio.alberca": "Alberca",
  "servicio.aire-acondicionado": "Aire acondicionado",
  "servicio.cocineta": "Cocineta",
  "servicio.estacionamiento": "Estacionamiento",
  "servicio.admite-mascotas": "Admite mascotas",
  "servicio.restaurante": "Restaurante",

  // Guía "Conoce Zihuatanejo" (textos fijos; el contenido editable está en Keystatic)
  "guia.descripcionPagina":
    "Guía de Zihuatanejo: cómo llegar en avión o carretera, cuándo venir, qué comer, qué ver y qué vivir en la bahía.",
  "guia.capitulos": "Capítulos de la guía",
  "guia.inicio": "Inicio",
  "guia.desliza": "Desliza para descubrir",
  "guia.datosClave": "Zihuatanejo en datos",
  "guia.enAvion": "En avión",
  "guia.porCarretera": "Por carretera",
  "guia.aerolineas": "Aerolíneas",
  "guia.columnaDesde": "Desde",
  "guia.columnaAuto": "En auto",
  "guia.columnaRuta": "Ruta sugerida",
  "guia.columnaAvion": "En avión",
  "guia.cuandoVenir": "¿Cuándo venir?",
  "guia.tituloClima": "Temperatura máxima y lluvia por mes",
  "guia.mesesLluvia": "Meses de lluvia",
  "guia.mesesSecos": "Meses secos",
  "guia.deLluvia": "de lluvia",
  "guia.antesDeViajar": "Antes de viajar",
  "guia.preguntasFrecuentes": "Preguntas frecuentes",
  "guia.cierreTitulo": "¿Listo para elegir dónde quedarte?",
  "guia.cierreTexto": "Hoteles locales de la asociación, con consulta directa por WhatsApp.",
  "guia.verOfertas": "Ver ofertas",
  "guia.altPortada": "Velero en la bahía de Zihuatanejo con la Playa La Ropa y la sierra al fondo",
  "guia.altLlegar": "Avión en la plataforma del Aeropuerto Internacional de Ixtapa-Zihuatanejo",
  "guia.altComer": "Pescado a la talla asado a la leña, con arroz y ensalada",
  "guia.altComerDetalle": "Plato de ceviche con aguacate, sandía y naranja",
  "guia.altVer": "Atardecer en la bahía de Zihuatanejo con lanchas fondeadas y una palmera",
  "guia.altVerDetalle": "Playa La Ropa vista desde lo alto, entre palmeras y hoteles",
  "guia.altVivir": "Plaza de Zihuatanejo al anochecer con una estatua de pescador y tiendas de artesanías",
  "guia.altVivirDetalle": "Tres ballenas jorobadas nadando, vistas desde el aire",
  "guia.tituloSeo": "Guía de Zihuatanejo: cómo llegar, clima, qué comer y qué hacer",
  "guia.revisada": "Información revisada el",
} as const;

/** Todas las claves de texto disponibles. */
export type ClaveTexto = keyof typeof textosEs;

/** Forma que debe tener el archivo de textos de cada idioma. */
export type TextosIdioma = Record<ClaveTexto, string>;
