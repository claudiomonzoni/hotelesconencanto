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
} as const;

/** Todas las claves de texto disponibles. */
export type ClaveTexto = keyof typeof textosEs;

/** Forma que debe tener el archivo de textos de cada idioma. */
export type TextosIdioma = Record<ClaveTexto, string>;
